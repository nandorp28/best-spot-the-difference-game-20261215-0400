// Painters for every market prop. Each draws centred on prop.x, standing on
// prop.y, scaled by prop.s, with a bold ink outline so stalls read when shrunk.

const INK = '#2a1a12';

function outline(ctx) { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(); }
function fillStroke(ctx, colour) { ctx.fillStyle = colour; ctx.fill(); outline(ctx); }
function circle(ctx, x, y, r, colour) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fillStroke(ctx, colour);
}
function box(ctx, x, y, w, h, colour) {
  ctx.beginPath(); ctx.rect(x, y, w, h); fillStroke(ctx, colour);
}
// Pattern band: 0 = three stripes, 1 = dots, 2 = diamonds. The 'stripe'
// difference cycles this, so a missing stripe is fair but easy to walk past.
function patternBand(ctx, p, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = p.c2;
  if (p.pat === 0) for (let i = 0; i < 3; i++) ctx.fillRect(x, y + 2 + i * (h / 3), w, 3.4);
  else if (p.pat === 1) for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(x + 6 + i * (w - 10) / 3, y + h / 2, 3.2, 0, Math.PI * 2); ctx.fill();
  } else for (let i = 0; i < 3; i++) {
    const cx = x + 8 + i * (w - 14) / 2, cy = y + h / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 5); ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5); ctx.lineTo(cx - 5, cy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

const PAINTERS = {
  clothBolt(ctx, p) {
    box(ctx, -15, -56, 30, 56, p.c1);
    patternBand(ctx, p, -15, -52, 30, 44);
    ctx.beginPath(); ctx.ellipse(0, -56, 15, 5, 0, 0, Math.PI * 2); fillStroke(ctx, p.c2);
    box(ctx, -15, -14, 30, 6, p.c2); // folded hem
  },
  spiceCone(ctx, p) {
    ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(0, -46); ctx.lineTo(19, -8);
    ctx.closePath(); fillStroke(ctx, p.c1);
    ctx.fillStyle = p.c2; ctx.beginPath();
    ctx.moveTo(-8, -26); ctx.lineTo(0, -46); ctx.lineTo(8, -26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -6, 21, 6, 0, 0, Math.PI * 2); fillStroke(ctx, '#8a5a2b');
    for (let i = 0; i < p.count; i++) circle(ctx, -14 + i * 7, -3, 2.4, p.c1);
  },
  fruitPile(ctx, p) {
    box(ctx, -21, -12, 42, 12, '#8a5a2b');
    const rows = [4, 3, 2];
    let left = p.count + 4;
    rows.forEach((n, r) => {
      for (let i = 0; i < n && left > 0; i++, left--)
        circle(ctx, -14 + i * 10 + r * 5, -16 - r * 9, 6.4, (i + r) % 2 ? p.c1 : p.c2);
    });
    ctx.fillStyle = '#2f7d32'; ctx.beginPath();
    ctx.ellipse(2, -40, 8, 3.6, -0.5, 0, Math.PI * 2); ctx.fill(); outline(ctx);
  },
  coconut(ctx, p) {
    for (let i = 0; i < Math.min(p.count, 5); i++)
      circle(ctx, -13 + (i % 3) * 13, -10 - Math.floor(i / 3) * 15, 8.4, i % 2 ? p.c1 : '#5c8a3a');
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(4, -42, 10, -40); ctx.stroke();
  },
  pot(ctx, p) {
    ctx.beginPath(); ctx.moveTo(-9, -46); ctx.lineTo(9, -46); ctx.quadraticCurveTo(20, -34, 17, -16);
    ctx.quadraticCurveTo(14, -2, 6, 0); ctx.lineTo(-6, 0); ctx.quadraticCurveTo(-14, -2, -17, -16);
    ctx.quadraticCurveTo(-20, -34, -9, -46); ctx.closePath(); fillStroke(ctx, p.c1);
    patternBand(ctx, p, -17, -30, 34, 14);
    box(ctx, -11, -50, 22, 6, p.c2);
  },
  jar(ctx, p) {
    box(ctx, -13, -42, 26, 42, p.c1);
    patternBand(ctx, p, -13, -36, 26, 26);
    box(ctx, -15, -47, 30, 7, p.c2);
    circle(ctx, 0, -50, 4, p.c2);
  },
  bottle(ctx, p) {
    ctx.beginPath(); ctx.moveTo(-5, -50); ctx.lineTo(5, -50); ctx.lineTo(5, -36);
    ctx.quadraticCurveTo(14, -28, 13, -12); ctx.lineTo(13, 0); ctx.lineTo(-13, 0);
    ctx.lineTo(-13, -12); ctx.quadraticCurveTo(-14, -28, -5, -36); ctx.closePath();
    fillStroke(ctx, p.c1);
    box(ctx, -10, -24, 20, 13, '#fff6e0'); patternBand(ctx, p, -10, -24, 20, 13);
    box(ctx, -6, -54, 12, 6, p.c2);
  },
  basket(ctx, p) {
    ctx.beginPath(); ctx.moveTo(-20, -24); ctx.lineTo(20, -24); ctx.lineTo(15, 0);
    ctx.lineTo(-15, 0); ctx.closePath(); fillStroke(ctx, '#c98a2d');
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-19 + i, -17 + i * 6); ctx.lineTo(19 - i, -17 + i * 6); ctx.stroke(); }
    for (let i = 0; i < Math.min(p.count, 5); i++)
      circle(ctx, -13 + i * 7, -27, 5.6, i % 2 ? p.c1 : p.c2);
  },
  kite(ctx, p) {
    ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(19, -38); ctx.lineTo(0, -14);
    ctx.lineTo(-19, -38); ctx.closePath(); fillStroke(ctx, p.c1);
    ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(19, -38); ctx.lineTo(0, -38);
    ctx.closePath(); ctx.fillStyle = p.c2; ctx.fill();
    if (p.pat !== 1) { circle(ctx, 0, -38, 5, '#fff6e0'); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(6, -6, -2, 0); ctx.stroke();
    circle(ctx, 4, -8, 3, p.c2); circle(ctx, -2, -2, 3, p.c1);
  },
  fan(ctx, p) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, 34, Math.PI * 1.12, Math.PI * 1.88); ctx.closePath(); fillStroke(ctx, p.c1);
    ctx.strokeStyle = p.c2; ctx.lineWidth = 2.4;
    for (let i = 0; i < (p.pat === 0 ? 5 : 4); i++) {
      const a = Math.PI * (1.18 + i * 0.16);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); ctx.stroke();
    }
    circle(ctx, 0, 0, 4.4, p.c2);
  },
  flower(ctx, p) {
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 2.6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 5, -18, i * 8, -34); ctx.stroke();
    }
    box(ctx, -11, -16, 22, 16, '#8a5a2b'); patternBand(ctx, p, -11, -14, 22, 10);
    for (let i = 0; i < Math.min(p.count + 2, 7); i++) {
      const x = -17 + (i % 4) * 11, y = -36 - Math.floor(i / 4) * 11;
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2;
        circle(ctx, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, 3.6, i % 2 ? p.c1 : p.c2);
      }
      circle(ctx, x, y, 2.8, '#ffd166');
    }
  },
  teapot(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, -16, 19, 15, 0, 0, Math.PI * 2); fillStroke(ctx, p.c1);
    ctx.beginPath(); ctx.moveTo(15, -24); ctx.quadraticCurveTo(30, -30, 31, -16);
    ctx.quadraticCurveTo(24, -14, 17, -12); ctx.closePath(); fillStroke(ctx, p.c1);
    ctx.beginPath(); ctx.arc(-19, -18, 8, Math.PI * 0.5, Math.PI * 1.6);
    ctx.strokeStyle = p.c2; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -30, 11, Math.PI, 0); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    circle(ctx, 0, -33, 4, p.c2);
    patternBand(ctx, p, -16, -22, 32, 11);
  },
  mask(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, -27, 17, 27, 0, 0, Math.PI * 2); fillStroke(ctx, p.c1);
    ctx.beginPath(); ctx.ellipse(0, -27, 17, 27, 0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineTo(0, -27); ctx.closePath(); ctx.fillStyle = p.c2; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    circle(ctx, -7, -34, 3.6, '#fff6e0'); circle(ctx, 7, -34, 3.6, '#fff6e0');
    circle(ctx, -7, -34, 1.7, INK); circle(ctx, 7, -34, 1.7, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -16, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (p.pat !== 2) for (let i = -1; i <= 1; i++) circle(ctx, i * 9, -50, 3.4, p.c2);
  },
  drum(ctx, p) {
    box(ctx, -17, -36, 34, 36, p.c1);
    patternBand(ctx, p, -17, -30, 34, 22);
    ctx.beginPath(); ctx.ellipse(0, -36, 17, 5.4, 0, 0, Math.PI * 2); fillStroke(ctx, '#fff6e0');
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-14, -44); ctx.lineTo(-4, -37); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -46); ctx.lineTo(5, -37); ctx.stroke();
  },
};

// The sparrow that only exists in the right-hand panel ('extra' difference).
export function paintSparrow(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, -0.3, 0, Math.PI * 2); fillStroke(ctx, '#4a90d9');
  circle(ctx, 9, -6, 6, '#7ab5e8');
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(21, -4); ctx.lineTo(14, -2);
  ctx.closePath(); fillStroke(ctx, '#f2b134');
  circle(ctx, 10, -7, 1.8, INK);
  ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(-19, 8); ctx.lineTo(-7, 7);
  ctx.closePath(); fillStroke(ctx, '#2a5f9e');
  ctx.restore();
}

export function paintProp(ctx, prop) {
  const painter = PAINTERS[prop.type] || PAINTERS.jar;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale((prop.flip ? -1 : 1) * prop.s, prop.s);
  painter(ctx, prop);
  ctx.restore();
}
