// URL staging for screenshots and debugging: ?scene=6&grade=needle&found=5
// &time=47&combo=4&score=2350&hints=2&miss=1&hint=1&screen=play&stage=1
// Staged frames are still the game's own render code, just dealt a fixed hand.

import { GRADES, gradeById } from './scene-catalogue.js';
import { createHunt } from './game-state.js';

export function readStageParams(search) {
  const q = new URLSearchParams(search || '');
  const num = (key, fallback) => {
    const v = Number(q.get(key));
    return Number.isFinite(v) && q.has(key) ? v : fallback;
  };
  return {
    scene: Math.min(7, Math.max(0, Math.floor(num('scene', 0)))),
    grade: gradeById(q.get('grade') || 'sharp'),
    found: Math.min(12, Math.max(0, Math.floor(num('found', 0)))),
    time: q.has('time') ? num('time', 60) : null,
    score: Math.max(0, Math.floor(num('score', 0))),
    combo: Math.max(0, Math.floor(num('combo', 0))),
    hints: q.has('hints') ? Math.max(0, Math.floor(num('hints', 3))) : null,
    miss: Math.max(0, Math.floor(num('miss', 0))),
    hint: q.get('hint') === '1',
    screen: q.get('screen') || null, // title | atlas | pause | play
    frozen: q.get('stage') === '1',
    hasStage: [...q.keys()].length > 0,
  };
}

// Deal the staged hand into a fresh hunt: first N differences already found
// (spread across the stall so rings read well), clock and combo as asked.
export function applyStage(hunt, stage) {
  const order = hunt.built.diffs.map((d) => d.id)
    .sort((a, b) => (a * 5) % 12 - (b * 5) % 12);
  order.slice(0, stage.found).forEach((id) => {
    hunt.found.add(id); hunt.foundOrder.push(id);
  });
  if (stage.time !== null) hunt.secondsLeft = Math.min(hunt.clockTotal, stage.time);
  hunt.score = stage.score || stage.found * 175;
  hunt.streak = stage.combo; hunt.bestStreak = Math.max(hunt.bestStreak, stage.combo);
  if (stage.hints !== null) hunt.hintsLeft = Math.min(hunt.grade.hints, stage.hints);
  hunt.misclicks = stage.miss;
  if (stage.hint) {
    const unfound = hunt.built.diffs.find((d) =>
      !hunt.found.has(d.id) && d.x > 90 && d.x < 400 && d.y > 90 && d.y < 400)
      || hunt.built.diffs.find((d) => !hunt.found.has(d.id));
    if (unfound) { hunt.hintDiffId = unfound.id; hunt.hintUntil = Infinity; }
  }
  if (stage.found > 0 && stage.found < 12)
    hunt.message = `Found: ${hunt.built.diffs[hunt.foundOrder[hunt.foundOrder.length - 1]].name}`;
  return hunt;
}

export function stagedHunt(stage) {
  return applyStage(createHunt(stage.scene, stage.grade), stage);
}

export { GRADES };
