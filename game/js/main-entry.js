// Batik Night Market — boot, game loop and screen flow.
// Twin stalls, twelve differences each, eight scenes, three grades.

import { GRADES, SCENES } from './scene-catalogue.js';
import { createHunt, markPoint, useHint, advanceClock, starsFor } from './game-state.js';
import { paintPanel } from './scene-renderer.js';
import { paintHud, PANEL_A, PANEL_B } from './hud-painter.js';
import { paintTitle, paintAtlas, paintPause, paintEndCard, atlasCardAt, GRADE_BUTTON }
  from './atlas-overlay.js';
import { attachInput, panelPointAt } from './input-controls.js';
import { readStageParams, stagedHunt } from './stage-params.js';
import * as sfx from './audio-synth.js';

const canvas = document.getElementById('market-canvas');
const ctx = canvas.getContext('2d');
const stage = readStageParams(window.location.search);

const progress = { cleared: new Set(), stars: {} };
let grade = stage.grade;
let hunt = stagedHunt(stage);
let screen = stage.screen || (stage.hasStage ? 'play' : 'title');
if (hunt.found.size >= 12) { hunt.phase = 'won'; screen = stage.screen || 'play'; }
let shakeUntil = 0, shakePanel = 0;
const ui = {
  screen, now: 0, progress,
  crosshair: { panel: 1, x: 243, y: 240, visible: false },
  missMark: null,
};

function startScene(sceneIndex, carryScore = false) {
  hunt = createHunt(sceneIndex, grade,
    carryScore ? { score: hunt.score, bestStreak: hunt.bestStreak } : {});
  ui.missMark = null; ui.crosshair.visible = false;
  screen = 'play';
}

function recordClear() {
  progress.cleared.add(hunt.sceneIndex);
  progress.stars[hunt.sceneIndex] = Math.max(progress.stars[hunt.sceneIndex] || 0, starsFor(hunt));
}

function tryMark(panel, x, y) {
  if (screen !== 'play' || hunt.phase !== 'playing') return;
  const outcome = markPoint(hunt, x, y);
  if (outcome.result === 'found') sfx.playFindChime(hunt.streak);
  else if (outcome.result === 'won') { sfx.playFindChime(hunt.streak); sfx.playWinFanfare(); recordClear(); }
  else if (outcome.result === 'miss') {
    sfx.playMissThud();
    ui.missMark = { panel, x, y, at: ui.now };
    shakePanel = panel; shakeUntil = ui.now + 0.32;
    if (hunt.phase === 'lost') sfx.playLoseDim();
  }
}

function tryHint() {
  if (screen !== 'play') return;
  const outcome = useHint(hunt);
  if (outcome.result === 'hint') sfx.playHintShimmer();
  else sfx.playUiTap();
}

function onTap(x, y) {
  if (screen === 'title') {
    for (let i = 0; i < GRADES.length; i++) {
      const gx = GRADE_BUTTON.x + i * (GRADE_BUTTON.w + GRADE_BUTTON.gap);
      if (x >= gx && x <= gx + GRADE_BUTTON.w && y >= GRADE_BUTTON.y && y <= GRADE_BUTTON.y + GRADE_BUTTON.h) {
        grade = GRADES[i]; sfx.playUiTap(); startScene(hunt.sceneIndex); return;
      }
    }
    startScene(hunt.sceneIndex); return;
  }
  if (screen === 'atlas') {
    const idx = atlasCardAt(x, y);
    if (idx >= 0) { sfx.playUiTap(); startScene(idx); }
    return;
  }
  if (screen === 'pause') { screen = 'play'; return; }
  if (hunt.phase === 'won') { // tap the end card to walk to the next stall
    if (hunt.sceneIndex < SCENES.length - 1) startScene(hunt.sceneIndex + 1, true);
    else screen = 'atlas';
    return;
  }
  if (hunt.phase === 'lost') { startScene(hunt.sceneIndex); return; }
  const hit = panelPointAt(x, y);
  if (hit) { ui.crosshair = { ...hit, visible: false }; tryMark(hit.panel, hit.x, hit.y); }
}

function onHover(x, y) {
  if (screen !== 'play') return;
  const hit = panelPointAt(x, y);
  if (hit) ui.crosshair = { ...hit, visible: ui.crosshair.visible };
}

function onIntent(intent, step) {
  const c = ui.crosshair;
  if (intent.startsWith('grade-')) {
    grade = GRADES[Number(intent.slice(6))];
    if (screen === 'title') startScene(hunt.sceneIndex);
    else startScene(hunt.sceneIndex);
    return;
  }
  switch (intent) {
    case 'left': c.x = Math.max(8, c.x - step); c.visible = true; break;
    case 'right': c.x = Math.min(478, c.x + step); c.visible = true; break;
    case 'up': c.y = Math.max(8, c.y - step); c.visible = true; break;
    case 'down': c.y = Math.min(484, c.y + step); c.visible = true; break;
    case 'switch-panel': c.panel = 1 - c.panel; c.visible = true; break;
    case 'mark':
      if (screen === 'title') startScene(hunt.sceneIndex);
      else if (screen === 'pause') screen = 'play';
      else if (hunt.phase === 'won')
        hunt.sceneIndex < SCENES.length - 1 ? startScene(hunt.sceneIndex + 1, true) : (screen = 'atlas');
      else if (screen === 'play') tryMark(c.panel, c.x, c.y);
      break;
    case 'next':
      if (hunt.phase === 'won' && hunt.sceneIndex < SCENES.length - 1)
        startScene(hunt.sceneIndex + 1, true);
      break;
    case 'hint': tryHint(); break;
    case 'pause':
      if (screen === 'play') screen = 'pause';
      else if (screen === 'pause') screen = 'play';
      break;
    case 'atlas': screen = screen === 'atlas' ? 'play' : 'atlas'; break;
    case 'back': screen = screen === 'atlas' || screen === 'pause' ? 'play' : screen; break;
    case 'retry': startScene(hunt.sceneIndex); break;
    case 'mute': sfx.setMuted(!sfx.isMuted()); hunt.message = sfx.isMuted() ? 'Sound off' : 'Sound on'; break;
  }
}

attachInput(canvas, { onTap, onHover, onIntent });
canvas.focus();

function paint(now) {
  ui.now = now; ui.screen = screen;
  ctx.fillStyle = '#171233'; ctx.fillRect(0, 0, 1280, 720);
  const shaking = now < shakeUntil;
  const dx = shaking ? Math.sin(now * 90) * 5 : 0;
  paintPanel(ctx, PANEL_A.x + (shaking && shakePanel === 0 ? dx : 0), PANEL_A.y, hunt.built, 0);
  paintPanel(ctx, PANEL_B.x + (shaking && shakePanel === 1 ? dx : 0), PANEL_B.y, hunt.built, 1);
  paintHud(ctx, hunt, ui);
  if (screen === 'title') paintTitle(ctx, grade, progress);
  else if (screen === 'atlas') paintAtlas(ctx, hunt, progress);
  else if (screen === 'pause') paintPause(ctx);
  else if (hunt.phase === 'won' || hunt.phase === 'lost') paintEndCard(ctx, hunt, progress);
}

let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (!stage.frozen && screen === 'play' && hunt.phase === 'playing') {
    const event = advanceClock(hunt, dt);
    if (event === 'tick') sfx.playClockTick();
    if (event === 'lost') sfx.playLoseDim();
  }
  paint(stage.frozen ? 1.25 : t / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
