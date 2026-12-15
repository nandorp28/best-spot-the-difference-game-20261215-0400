// Pure hunt logic: marking, hints, combo, clock and scoring. No canvas, no DOM,
// so a node harness can play-test whole scenes headlessly.

import { SCENES, DIFFS_PER_SCENE, sceneClockSeconds } from './scene-catalogue.js';
import { buildScene } from './difference-deck.js';

export const MISCLICK_SECONDS = 4;
export const HINT_SECONDS = 8;
export const HINT_POINTS = 150;
export const FIND_TIME_BONUS = 3;
export const HINT_COOLDOWN = 6;

export function createHunt(sceneIndex, grade, carry = {}) {
  const built = buildScene(sceneIndex, grade);
  const clock = sceneClockSeconds(sceneIndex, grade);
  return {
    sceneIndex, grade, built,
    found: new Set(), foundOrder: [],
    secondsLeft: clock, clockTotal: clock,
    score: carry.score || 0, streak: 0, bestStreak: carry.bestStreak || 0,
    hintsLeft: grade.hints, hintCooldown: 0, hintDiffId: null, hintUntil: 0,
    misclicks: 0, phase: 'playing', elapsed: 0, lastTickSecond: clock,
    message: `Find ${DIFFS_PER_SCENE} differences at ${SCENES[sceneIndex].name}`,
  };
}

export const remainCount = (hunt) => DIFFS_PER_SCENE - hunt.found.size;
export const comboMultiplier = (streak) => Math.min(4, 1 + Math.max(0, streak - 1) * 0.5);

// Mark a point (panel-local coordinates). Returns what happened for sound/HUD.
export function markPoint(hunt, x, y) {
  if (hunt.phase !== 'playing') return { result: 'ignored' };
  const r = hunt.grade.hitRadius;
  let best = null, bestDist = Infinity;
  for (const diff of hunt.built.diffs) {
    if (hunt.found.has(diff.id)) continue;
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d < bestDist) { bestDist = d; best = diff; }
  }
  if (best && bestDist <= r) {
    hunt.found.add(best.id); hunt.foundOrder.push(best.id);
    hunt.streak += 1; hunt.bestStreak = Math.max(hunt.bestStreak, hunt.streak);
    const points = Math.round(100 * comboMultiplier(hunt.streak));
    hunt.score += points;
    hunt.secondsLeft = Math.min(hunt.clockTotal, hunt.secondsLeft + FIND_TIME_BONUS);
    if (hunt.hintDiffId === best.id) hunt.hintDiffId = null;
    hunt.message = `Found: ${best.name}  (+${points}, +${FIND_TIME_BONUS}s)`;
    if (hunt.found.size >= DIFFS_PER_SCENE) {
      hunt.phase = 'won';
      const bonus = Math.round(hunt.secondsLeft) * 10;
      hunt.score += bonus;
      hunt.message = `Stall cleared! Time bonus +${bonus}`;
      return { result: 'won', diff: best, points, bonus };
    }
    return { result: 'found', diff: best, points };
  }
  hunt.misclicks += 1; hunt.streak = 0;
  hunt.secondsLeft = Math.max(0, hunt.secondsLeft - MISCLICK_SECONDS);
  hunt.message = `Not a difference — the clock loses ${MISCLICK_SECONDS}s`;
  if (hunt.secondsLeft <= 0) hunt.phase = 'lost';
  return { result: 'miss', x, y };
}

// A hint pulses one unfound difference; it costs time and points, then cools down.
export function useHint(hunt) {
  if (hunt.phase !== 'playing') return { result: 'ignored' };
  if (hunt.hintsLeft <= 0) { hunt.message = 'No hints left — trust your eyes'; return { result: 'empty' }; }
  if (hunt.hintCooldown > 0) {
    hunt.message = `Hint recharging… ${Math.ceil(hunt.hintCooldown)}s`;
    return { result: 'cooling' };
  }
  const unfound = hunt.built.diffs.filter((d) => !hunt.found.has(d.id));
  if (!unfound.length) return { result: 'ignored' };
  const ringable = unfound.filter((d) => d.x > 56 && d.x < 430 && d.y > 56);
  const pool = ringable.length ? ringable : unfound;
  const diff = pool[Math.floor(Math.random() * pool.length)];
  hunt.hintsLeft -= 1; hunt.hintCooldown = HINT_COOLDOWN;
  hunt.hintDiffId = diff.id; hunt.hintUntil = hunt.elapsed + 2.6;
  hunt.secondsLeft = Math.max(0, hunt.secondsLeft - HINT_SECONDS);
  hunt.score = Math.max(0, hunt.score - HINT_POINTS);
  hunt.message = `Hint: watch the pulsing ring (−${HINT_SECONDS}s, −${HINT_POINTS} pts)`;
  if (hunt.secondsLeft <= 0) hunt.phase = 'lost';
  return { result: 'hint', diff };
}

// Advance the clock; returns 'tick' in the last ten seconds, 'lost' at zero.
export function advanceClock(hunt, dt) {
  if (hunt.phase !== 'playing') return null;
  hunt.elapsed += dt;
  hunt.hintCooldown = Math.max(0, hunt.hintCooldown - dt);
  if (hunt.hintDiffId !== null && hunt.elapsed > hunt.hintUntil) hunt.hintDiffId = null;
  hunt.secondsLeft -= dt;
  if (hunt.secondsLeft <= 0) {
    hunt.secondsLeft = 0; hunt.phase = 'lost';
    hunt.message = 'The market lamps dim — time is up';
    return 'lost';
  }
  const whole = Math.ceil(hunt.secondsLeft);
  if (whole <= 10 && whole !== hunt.lastTickSecond) {
    hunt.lastTickSecond = whole; return 'tick';
  }
  hunt.lastTickSecond = whole;
  return null;
}

export function starsFor(hunt) {
  if (hunt.phase !== 'won') return 0;
  if (hunt.misclicks === 0 && hunt.hintsLeft === hunt.grade.hints) return 3;
  if (hunt.misclicks <= 3) return 2;
  return 1;
}
