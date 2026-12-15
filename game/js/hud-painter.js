// The HUD is a second game: remain counter, ticking clock, combo, hints,
// a named found-log and a scene atlas, all readable at a glance.

import { SCENES, DIFFS_PER_SCENE } from './scene-catalogue.js';
import { PANEL_W, PANEL_H } from './difference-deck.js';
import { remainCount, comboMultiplier } from './game-state.js';

export const PANEL_A = { x: 16, y: 108 };
export const PANEL_B = { x: 514, y: 108 };
export const LOG_X = 1012, LOG_W = 252;
const CREAM = '#fff6e0', GOLD = '#ffd166', INK = '#241a4a';

function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,196,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(ctx, str, x, y, font, colour, align = 'left') {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function paintTopBar(ctx, hunt) {
  const scene = SCENES[hunt.sceneIndex];
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1280, 100);
  ctx.fillStyle = '#c98a2d'; ctx.fillRect(0, 98, 1280, 3);
  text(ctx, 'BATIK NIGHT MARKET', 20, 26, 'bold 25px Georgia, serif', GOLD);
  text(ctx, `Scene ${hunt.sceneIndex + 1}/8 · ${scene.name}`,
    20, 56, 'bold 17px Georgia, serif', CREAM);
  text(ctx, `${scene.blurb} · kept by ${scene.keeper}`, 20, 80, 'italic 13.5px Georgia, serif', '#cbb8ff');
  pill(ctx, 392, 14, 150, 34, '#7b2d8b');
  text(ctx, `GRADE · ${hunt.grade.name.toUpperCase()}`, 467, 32, 'bold 16px Georgia, serif', '#fff', 'center');
  text(ctx, hunt.grade.blurb, 467, 66, '12.5px Georgia, serif', '#cbb8ff', 'center');

  const remain = remainCount(hunt);
  pill(ctx, 560, 10, 196, 58, remain <= 3 ? '#b23a1d' : '#0e7c7b');
  text(ctx, `${remain} REMAIN`, 658, 34, 'bold 34px Georgia, serif', '#fff', 'center');
  text(ctx, `${hunt.found.size} of ${DIFFS_PER_SCENE} found`, 658, 84, 'bold 16px Georgia, serif', CREAM, 'center');

  // ticking clock: bar drains, turns red, seconds shout
  const frac = Math.max(0, hunt.secondsLeft / hunt.clockTotal);
  const urgent = hunt.secondsLeft <= 20;
  text(ctx, `${Math.ceil(hunt.secondsLeft)}s`, 812, 30, `bold 32px Georgia, serif`,
    urgent ? '#ff6b5e' : GOLD, 'center');
  ctx.fillStyle = '#120d33'; ctx.beginPath(); ctx.roundRect(772, 52, 210, 18, 9); ctx.fill();
  ctx.fillStyle = urgent ? '#e4572e' : '#8ac926';
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(774, 54, 206 * frac, 14, 7); ctx.fill(); }
  text(ctx, urgent ? 'TIME! find one — +3s each' : 'clock · +3s per find', 877, 86,
    '12.5px Georgia, serif', urgent ? '#ff9d8f' : '#cbb8ff', 'center');

  text(ctx, `SCORE ${hunt.score.toLocaleString('en-US')}`, 1258, 26, 'bold 24px Georgia, serif', GOLD, 'right');
  const mult = comboMultiplier(hunt.streak);
  text(ctx, hunt.streak >= 2 ? `COMBO x${mult.toFixed(1)} · streak ${hunt.streak}` : 'combo warms up after 2 finds',
    1258, 54, 'bold 16px Georgia, serif', hunt.streak >= 2 ? '#ff8c42' : '#cbb8ff', 'right');
  const hintDots = '●'.repeat(hunt.hintsLeft) + '○'.repeat(hunt.grade.hints - hunt.hintsLeft);
  text(ctx, `HINTS ${hintDots}  ·  misclicks ${hunt.misclicks}`, 1258, 80,
    '15px Georgia, serif', CREAM, 'right');
}

function paintPanelFrames(ctx, hunt) {
  [[PANEL_A, 'STALL A — the original'], [PANEL_B, 'STALL B — twelve sneaky changes']].forEach(([p, label]) => {
    ctx.strokeStyle = '#c98a2d'; ctx.lineWidth = 4;
    ctx.strokeRect(p.x - 2, p.y - 2, PANEL_W + 4, PANEL_H + 4);
    pill(ctx, p.x + 10, p.y + PANEL_H - 34, 252, 26, 'rgba(20,14,48,0.88)');
    text(ctx, label, p.x + 22, p.y + PANEL_H - 20, 'bold 14px Georgia, serif', GOLD);
  });
}

function paintFoundMarkers(ctx, hunt, now) {
  const r = Math.max(17, hunt.grade.hitRadius * 0.74);
  hunt.foundOrder.forEach((id, i) => {
    const diff = hunt.built.diffs[id];
    [PANEL_A, PANEL_B].forEach((p) => {
      const x = p.x + diff.x, y = p.y + diff.y;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#1faa59'; ctx.lineWidth = 3.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + r * 0.78, y - r * 0.78, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#1faa59'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
      text(ctx, String(i + 1), x + r * 0.78, y - r * 0.78 + 1, 'bold 13px Georgia, serif', '#fff', 'center');
    });
  });
  if (hunt.hintDiffId !== null) {
    const diff = hunt.built.diffs[hunt.hintDiffId];
    const pulse = 0.5 + 0.5 * Math.sin(now * 6);
    [PANEL_A, PANEL_B].forEach((p) => {
      const x = p.x + diff.x, y = p.y + diff.y;
      ctx.beginPath(); ctx.arc(x, y, 30 + pulse * 16, 0, Math.PI * 2);
      ctx.setLineDash([9, 7]); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(x, y - 44 - pulse * 5, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#e4572e'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
      text(ctx, '?', x, y - 43 - pulse * 5, 'bold 17px Georgia, serif', '#fff', 'center');
    });
  }
}

function wrapName(ctx, name, maxW) {
  const words = name.split(' '); const lines = [''];
  for (const w of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (ctx.measureText(trial).width > maxW && lines.length < 2) lines.push(w);
    else lines[lines.length - 1] = trial;
  }
  return lines;
}

function paintFoundLog(ctx, hunt, progress) {
  ctx.fillStyle = '#1d1742'; ctx.beginPath();
  ctx.roundRect(LOG_X, 108, LOG_W, PANEL_H, 12); ctx.fill();
  ctx.strokeStyle = '#c98a2d'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'FOUND LOG', LOG_X + 16, 132, 'bold 19px Georgia, serif', GOLD);
  text(ctx, `${remainCount(hunt)} still hiding`, LOG_X + LOG_W - 14, 132,
    'bold 14px Georgia, serif', '#ff8c42', 'right');
  ctx.font = '13.5px Georgia, serif';
  let y = 156;
  if (!hunt.foundOrder.length)
    text(ctx, 'Nothing found yet —\ncompare shelf by shelf.', LOG_X + 16, y + 12, '14px Georgia, serif', '#cbb8ff');
  hunt.foundOrder.slice(-7).forEach((id) => {
    const n = hunt.foundOrder.indexOf(id) + 1;
    ctx.fillStyle = '#1faa59'; ctx.beginPath();
    ctx.arc(LOG_X + 24, y + 8, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(n), LOG_X + 24, y + 9, 'bold 12px Georgia, serif', '#fff', 'center');
    ctx.font = '13.5px Georgia, serif';
    wrapName(ctx, hunt.built.diffs[id].name, LOG_W - 56).forEach((line, li) =>
      text(ctx, line, LOG_X + 42, y + 2 + li * 16, '13.5px Georgia, serif', CREAM));
    y += 38;
  });
  // undiscovered rows fill the log: the hunt's remaining depth, at a glance
  const ghostRows = Math.min(remainCount(hunt), Math.max(0, 7 - Math.min(7, hunt.foundOrder.length)));
  for (let i = 0; i < ghostRows; i++) {
    ctx.beginPath(); ctx.arc(LOG_X + 24, y + 8, 10, 0, Math.PI * 2);
    ctx.setLineDash([4, 3]); ctx.strokeStyle = '#8f7fd4'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    text(ctx, '?', LOG_X + 24, y + 9, 'bold 12px Georgia, serif', '#8f7fd4', 'center');
    text(ctx, 'undiscovered difference', LOG_X + 42, y + 9, 'italic 13.5px Georgia, serif', '#8f7fd4');
    y += 38;
  }
  const legendY = 108 + PANEL_H - 118;
  ctx.strokeStyle = 'rgba(201,138,45,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(LOG_X + 14, legendY - 14); ctx.lineTo(LOG_X + LOG_W - 14, legendY - 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(LOG_X + 26, legendY + 4, 10, 0, Math.PI * 2);
  ctx.strokeStyle = '#1faa59'; ctx.lineWidth = 3.4; ctx.stroke();
  text(ctx, '= found', LOG_X + 44, legendY + 5, '14px Georgia, serif', CREAM);
  ctx.beginPath(); ctx.arc(LOG_X + 118, legendY + 4, 10, 0, Math.PI * 2);
  ctx.setLineDash([4, 3]); ctx.strokeStyle = GOLD; ctx.stroke(); ctx.setLineDash([]);
  text(ctx, '? = hint', LOG_X + 136, legendY + 5, '14px Georgia, serif', CREAM);
  text(ctx, `ring reach ${hunt.grade.hitRadius}px · decoys +${hunt.grade.decoys}`,
    LOG_X + 16, legendY + 30, '13px Georgia, serif', '#cbb8ff');
  // scene atlas strip: eight stalls, cleared ones starred
  text(ctx, 'ATLAS', LOG_X + 16, legendY + 56, 'bold 13px Georgia, serif', GOLD);
  SCENES.forEach((s, i) => {
    const x = LOG_X + 66 + i * 23, yy = legendY + 56;
    ctx.beginPath(); ctx.arc(x, yy, 10, 0, Math.PI * 2);
    ctx.fillStyle = i === hunt.sceneIndex ? '#e4572e' : progress.cleared.has(i) ? '#1faa59' : '#3a2f6e';
    ctx.fill(); ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, progress.cleared.has(i) ? '★' : String(i + 1), x, yy + 1,
      'bold 11px Georgia, serif', '#fff', 'center');
  });
  text(ctx, '96 differences in all', LOG_X + 16, legendY + 84, '13px Georgia, serif', '#cbb8ff');
}

function paintBottomBar(ctx, hunt, ui) {
  ctx.fillStyle = INK; ctx.fillRect(0, 608, 1280, 112);
  ctx.fillStyle = '#c98a2d'; ctx.fillRect(0, 608, 1280, 3);
  pill(ctx, 16, 620, 760, 40, '#2b2150');
  text(ctx, hunt.message, 36, 641, 'bold 19px Georgia, serif', CREAM);
  for (let i = 0; i < DIFFS_PER_SCENE; i++) {
    const x = 820 + i * 36;
    ctx.beginPath(); ctx.arc(x, 640, 14, 0, Math.PI * 2);
    ctx.fillStyle = i < hunt.found.size ? '#1faa59' : '#3a2f6e'; ctx.fill();
    ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, i < hunt.found.size ? '✓' : String(i + 1), x, 641, 'bold 13px Georgia, serif', '#fff', 'center');
  }
  text(ctx, 'Click either stall where they differ · arrows + Enter mark · Tab switches stall · H hint (−8s) · P pause · A atlas · M mute',
    20, 686, '16px Georgia, serif', '#d9c9ff');
  text(ctx, ui.screen === 'playing' ? 'misclick −4s · hint pulses one hiding place' : '',
    1258, 686, '14px Georgia, serif', '#ff9d8f', 'right');
}

export function paintHud(ctx, hunt, ui) {
  paintTopBar(ctx, hunt);
  paintPanelFrames(ctx, hunt);
  paintFoundMarkers(ctx, hunt, ui.now);
  paintFoundLog(ctx, hunt, ui.progress);
  paintBottomBar(ctx, hunt, ui);
  if (ui.missMark && ui.now - ui.missMark.at < 0.9) {
    const p = ui.missMark.panel === 0 ? PANEL_A : PANEL_B;
    const x = p.x + ui.missMark.x, y = p.y + ui.missMark.y;
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
    text(ctx, '−4s', x, y - 30, 'bold 17px Georgia, serif', '#ff6b5e', 'center');
  }
  if (ui.crosshair.visible) {
    const p = ui.crosshair.panel === 0 ? PANEL_A : PANEL_B;
    const x = p.x + ui.crosshair.x, y = p.y + ui.crosshair.y;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, hunt.grade.hitRadius * 0.74, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26);
    ctx.stroke();
  }
}
