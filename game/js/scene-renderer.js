// Paints one stall panel. variant 0 = the original, variant 1 = the twin with
// the twelve differences applied. Everything else is pixel-identical.

import { PANEL_W, PANEL_H, ARCH_X, SHELF_BASELINES, COUNTER_TOP, KEEPER_X, mutatedProp }
  from './difference-deck.js';
import { paintProp, paintSparrow } from './prop-painters.js';

const INK = '#2a1a12';

function swappedSign(sign) {
  const i = 2;
  return sign.slice(0, i) + sign[i + 1] + sign[i] + sign.slice(i + 2);
}

function paintWall(ctx, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, scene.wall[0]); g.addColorStop(1, scene.wall[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // faint batik motif: offset diamond grid, same in both panels
  ctx.fillStyle = 'rgba(255,233,196,0.10)';
  for (let y = 24; y < PANEL_H; y += 34)
    for (let x = ((y / 34) % 2) * 17 + 8; x < PANEL_W; x += 34) {
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.fill();
    }
}

function paintArches(ctx, scene, darkIndex) {
  ARCH_X.forEach((cx, i) => {
    const dark = i === darkIndex;
    ctx.beginPath();
    ctx.moveTo(cx - 32, 162); ctx.lineTo(cx - 32, 112);
    ctx.arc(cx, 112, 32, Math.PI, 0); ctx.lineTo(cx + 32, 162); ctx.closePath();
    ctx.fillStyle = dark ? '#191233' : scene.glow; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(42,26,18,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx, 82); ctx.lineTo(cx, 162);
    ctx.moveTo(cx - 32, 126); ctx.lineTo(cx + 32, 126); ctx.stroke();
    if (!dark) { // a tiny plant silhouetted on each lit sill
      ctx.fillStyle = '#2f7d32';
      ctx.beginPath(); ctx.ellipse(cx - 14, 152, 9, 5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 14, 152, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function paintAwningAndSign(ctx, scene, variant) {
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = scene.awning[i % 2];
    ctx.fillRect(i * (PANEL_W / 12), 50, PANEL_W / 12 + 1, 30);
    ctx.beginPath();
    ctx.arc(i * (PANEL_W / 12) + PANEL_W / 24, 80, PANEL_W / 24, 0, Math.PI);
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath(); ctx.roundRect(KEEPER_X - 122, 6, 244, 40, 9); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#7a2d12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${scene.sign.length > 10 ? 20 : 25}px Georgia, serif`;
  ctx.fillText(variant ? swappedSign(scene.sign) : scene.sign, KEEPER_X, 27);
  ctx.fillStyle = scene.awning[0];
  [-104, 104].forEach((dx) => {
    ctx.beginPath(); ctx.arc(KEEPER_X + dx, 26, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  });
}

function paintGarland(ctx, scene, variant) {
  const swags = [[16, 243], [243, 470]];
  swags.forEach(([x0, x1], s) => {
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x0, 92);
    ctx.quadraticCurveTo((x0 + x1) / 2, 126, x1, 92); ctx.stroke();
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const y = (1 - t) * (1 - t) * 92 + 2 * (1 - t) * t * 126 + t * t * 92;
      if (variant && s === 1 && i === 6) continue; // the missing garland flower
      ctx.fillStyle = i % 2 ? scene.garland : '#fff6e0';
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f2b134';
      ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function paintShelves(ctx) {
  SHELF_BASELINES.forEach((baseY) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(14, baseY + 8, PANEL_W - 28, 7);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(12, baseY, PANEL_W - 24, 9);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(12, baseY, PANEL_W - 24, 9);
    [40, 243, 446].forEach((x) => {
      ctx.fillStyle = '#5c3a17';
      ctx.beginPath(); ctx.moveTo(x - 9, baseY + 9); ctx.lineTo(x + 9, baseY + 9);
      ctx.lineTo(x, baseY + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  });
}

function paintKeeper(ctx, scene, variant) {
  const x = KEEPER_X;
  ctx.fillStyle = scene.shirt; // torso behind the counter
  ctx.beginPath(); ctx.roundRect(x - 37, 386, 74, 56, 16); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#ffd166'; // necklace of coins
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x - 16 + i * 8, 398 + Math.abs(i - 2) * -2 + 4, 3.4, 0, Math.PI * 2);
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.strokeStyle = '#a0663a'; ctx.lineWidth = 11; ctx.lineCap = 'round'; // arms to counter
  ctx.beginPath(); ctx.moveTo(x - 34, 402); ctx.quadraticCurveTo(x - 52, 424, x - 44, 436); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 34, 402); ctx.quadraticCurveTo(x + 52, 424, x + 44, 436); ctx.stroke();
  ctx.fillStyle = '#c68642'; // head
  ctx.beginPath(); ctx.arc(x, 362, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - 8, 360, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8, 360, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, 366, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(230,120,110,0.65)';
  ctx.beginPath(); ctx.arc(x - 15, 369, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 15, 369, 5, 0, Math.PI * 2); ctx.fill();
  // woven hat — its colour is one of the twelve differences
  ctx.fillStyle = variant ? '#2a9d8f' : scene.hat;
  ctx.beginPath(); ctx.ellipse(x, 342, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 17, 342); ctx.quadraticCurveTo(x, 312, x + 17, 342);
  ctx.closePath(); ctx.fillStyle = variant ? '#2a9d8f' : scene.hat; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.fillRect(x - 17, 336, 34, 5);
}

function paintCounter(ctx, scene) {
  ctx.fillStyle = scene.counter; ctx.fillRect(0, COUNTER_TOP + 8, PANEL_W, PANEL_H - COUNTER_TOP - 8);
  ctx.fillStyle = 'rgba(255,233,196,0.20)';
  for (let x = 24; x < PANEL_W; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x + 11, 468); ctx.lineTo(x, 484);
    ctx.lineTo(x - 11, 468); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#a06a33'; ctx.fillRect(0, COUNTER_TOP, PANEL_W, 10);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-2, COUNTER_TOP, PANEL_W + 4, 10);
  // little price tags along the counter edge
  ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
  [292, 362, 432].forEach((x, i) => {
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(x - 17, COUNTER_TOP + 14, 34, 15);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.strokeRect(x - 17, COUNTER_TOP + 14, 34, 15);
    ctx.fillStyle = '#7a2d12'; ctx.fillText(`${(i + 2) * 5}k`, x, COUNTER_TOP + 25);
  });
}

export function paintPanel(ctx, ox, oy, built, variant) {
  const { scene, props, decoys, diffs } = built;
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, PANEL_W, PANEL_H); ctx.clip();
  ctx.translate(ox, oy);
  paintWall(ctx, scene);
  paintArches(ctx, scene, variant ? 1 : -1);
  paintShelves(ctx);
  const diffByProp = new Map(diffs.filter((d) => d.propId !== null).map((d) => [d.propId, d]));
  // hanging strings first, then props row by row
  props.filter((p) => p.row === 4).forEach((p) => {
    ctx.strokeStyle = 'rgba(255,246,224,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(p.x, 84); ctx.lineTo(p.x, p.y - p.h * p.s + 6); ctx.stroke();
  });
  decoys.forEach((d) => paintProp(ctx, d));
  props.forEach((p) => {
    if (p.row === 3 && p.y === COUNTER_TOP) return; // painted after the counter
    const diff = variant ? diffByProp.get(p.id) : null;
    if (diff && diff.kind === 'gone') return;
    paintProp(ctx, mutatedProp(p, diff));
    if (diff && diff.kind === 'extra') paintSparrow(ctx, p.x + 30, p.y - p.h * p.s - 2);
  });
  paintKeeper(ctx, scene, variant);
  paintCounter(ctx, scene);
  // counter props stand on the counter, in front of the keeper's arms
  props.filter((p) => p.row === 3 && p.y === COUNTER_TOP).forEach((p) => {
    const diff = variant ? diffByProp.get(p.id) : null;
    if (diff && diff.kind === 'gone') return;
    paintProp(ctx, mutatedProp(p, diff));
  });
  paintAwningAndSign(ctx, scene, variant);
  paintGarland(ctx, scene, variant);
  ctx.restore();
}
