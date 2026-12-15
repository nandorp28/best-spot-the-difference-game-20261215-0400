// Title, scene atlas, pause and end-of-stall overlays. They sit translucently
// over the twin stalls so the game underneath is never fully hidden.

import { SCENES, GRADES } from './scene-catalogue.js';

const CREAM = '#fff6e0', GOLD = '#ffd166';
export const ATLAS_CARD = { x: 90, y: 190, w: 252, h: 150, gapX: 18, gapY: 18, cols: 4 };
export const GRADE_BUTTON = { x: 330, y: 470, w: 190, h: 64, gap: 24 };

function shade(ctx) {
  ctx.fillStyle = 'rgba(13,10,36,0.72)'; ctx.fillRect(0, 100, 1280, 508);
}
function text(ctx, str, x, y, font, colour, align = 'center') {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function card(ctx, x, y, w, h, fill, stroke = '#c98a2d') {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke();
}

export function paintTitle(ctx, grade, progress) {
  shade(ctx);
  text(ctx, 'BATIK NIGHT MARKET', 640, 168, 'bold 58px Georgia, serif', GOLD);
  text(ctx, 'spot the difference among the stalls', 640, 212, 'italic 27px Georgia, serif', CREAM);
  text(ctx, '8 scenes · 96 differences · 3 grades · hints, combos & a ticking clock',
    640, 252, 'bold 21px Georgia, serif', '#8ac926');
  text(ctx, 'Each stall is painted twice — but the right-hand twin hides twelve sneaky changes:',
    640, 296, '18px Georgia, serif', CREAM);
  text(ctx, 'a jar vanished, a sign letter swapped, a sparrow that was never there. Click either picture.',
    640, 324, '18px Georgia, serif', CREAM);
  text(ctx, 'Finds ring green and log their names · misclicks cost 4s · hints pulse one hiding place for 8s',
    640, 362, '16px Georgia, serif', '#cbb8ff');
  GRADES.forEach((g, i) => {
    const x = GRADE_BUTTON.x + i * (GRADE_BUTTON.w + GRADE_BUTTON.gap);
    card(ctx, x, GRADE_BUTTON.y, GRADE_BUTTON.w, GRADE_BUTTON.h,
      g.id === grade.id ? '#7b2d8b' : '#241a4a', g.id === grade.id ? GOLD : '#c98a2d');
    text(ctx, `${i + 1} · ${g.name.toUpperCase()}`, x + GRADE_BUTTON.w / 2, GRADE_BUTTON.y + 22,
      'bold 20px Georgia, serif', '#fff');
    text(ctx, `${g.seconds}s · ${g.hints} hints · ring ${g.hitRadius}px`,
      x + GRADE_BUTTON.w / 2, GRADE_BUTTON.y + 46, '13.5px Georgia, serif', CREAM);
  });
  const cleared = progress.cleared.size;
  text(ctx, cleared ? `Press Enter to hunt · ${cleared}/8 stalls cleared · A for the atlas`
    : 'Pick a grade (1/2/3), then press Enter — or click a grade to start',
    640, 572, 'bold 18px Georgia, serif', GOLD);
}

export function atlasCardAt(x, y) {
  const { x: ox, y: oy, w, h, gapX, gapY, cols } = ATLAS_CARD;
  for (let i = 0; i < SCENES.length; i++) {
    const cx = ox + (i % cols) * (w + gapX), cy = oy + Math.floor(i / cols) * (h + gapY);
    if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) return i;
  }
  return -1;
}

export function paintAtlas(ctx, hunt, progress) {
  shade(ctx);
  text(ctx, 'SCENE ATLAS — eight stalls, ninety-six differences', 640, 140,
    'bold 34px Georgia, serif', GOLD);
  text(ctx, `grade ${hunt.grade.name} · click a stall to hunt there · Esc returns`,
    640, 172, '17px Georgia, serif', CREAM);
  const { x: ox, y: oy, w, h, gapX, gapY, cols } = ATLAS_CARD;
  SCENES.forEach((scene, i) => {
    const x = ox + (i % cols) * (w + gapX), y = oy + Math.floor(i / cols) * (h + gapY);
    card(ctx, x, y, w, h, i === hunt.sceneIndex ? '#3d2a6e' : '#1d1742',
      i === hunt.sceneIndex ? GOLD : '#c98a2d');
    ctx.fillStyle = scene.awning[0]; ctx.fillRect(x + 12, y + 12, w - 24, 16);
    ctx.fillStyle = scene.awning[1];
    for (let sIdx = 0; sIdx < 6; sIdx += 2) ctx.fillRect(x + 12 + sIdx * (w - 24) / 6, y + 12, (w - 24) / 6, 16);
    text(ctx, `${i + 1}. ${scene.name}`, x + w / 2, y + 52, 'bold 19px Georgia, serif', CREAM);
    text(ctx, scene.blurb, x + w / 2, y + 78, 'italic 13px Georgia, serif', '#cbb8ff');
    const stars = progress.stars[i] || 0;
    text(ctx, progress.cleared.has(i)
      ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} cleared · 12/12`
      : '12 differences hiding', x + w / 2, y + 108, 'bold 15px Georgia, serif',
      progress.cleared.has(i) ? '#8ac926' : GOLD);
    text(ctx, `kept by ${scene.keeper}`, x + w / 2, y + 130, '13px Georgia, serif', '#cbb8ff');
  });
}

export function paintPause(ctx) {
  shade(ctx);
  text(ctx, 'PAUSED', 640, 320, 'bold 54px Georgia, serif', GOLD);
  text(ctx, 'the market holds its breath — P or Enter to keep hunting', 640, 372,
    '19px Georgia, serif', CREAM);
}

export function paintEndCard(ctx, hunt, progress) {
  shade(ctx);
  const won = hunt.phase === 'won';
  text(ctx, won ? 'STALL CLEARED!' : 'THE LAMPS DIM…', 640, 250, 'bold 52px Georgia, serif',
    won ? '#8ac926' : '#ff8c42');
  text(ctx, won
    ? `All 12 differences found at ${SCENES[hunt.sceneIndex].name} · score ${hunt.score.toLocaleString('en-US')}`
    : `${hunt.found.size} of 12 found at ${SCENES[hunt.sceneIndex].name} — ${12 - hunt.found.size} still hiding`,
    640, 306, '20px Georgia, serif', CREAM);
  text(ctx, `best streak ${hunt.bestStreak} · misclicks ${hunt.misclicks} · hints left ${hunt.hintsLeft} · stalls cleared ${progress.cleared.size}/8`,
    640, 342, '17px Georgia, serif', '#cbb8ff');
  if (!won) {
    const missing = hunt.built.diffs.filter((d) => !hunt.found.has(d.id)).slice(0, 3);
    text(ctx, `still hiding: ${missing.map((d) => d.name).join(' · ')}`, 640, 382,
      'italic 15px Georgia, serif', GOLD);
  }
  text(ctx, won && hunt.sceneIndex < 7 ? 'Enter — next stall · A — atlas · R — replay this stall'
    : won ? 'Enter — back to the atlas · R — replay this stall'
    : 'R — try this stall again · A — atlas', 640, 440, 'bold 19px Georgia, serif', GOLD);
}
