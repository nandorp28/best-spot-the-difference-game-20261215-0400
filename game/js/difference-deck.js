// Builds one stall's props and its twelve named differences, deterministically.
// Both panels are painted from this same deck; the right panel applies each
// difference as a mutation, so the pictures are truly near-identical.

import { SCENES, DIFFS_PER_SCENE, scenePropScale } from './scene-catalogue.js';

export const PANEL_W = 486;
export const PANEL_H = 492;
export const ARCH_X = [66, 178, 308, 420];      // arched window centres
export const SHELF_BASELINES = [176, 262, 348]; // where shelf props stand
export const COUNTER_TOP = 436;
export const KEEPER_X = 243;

const PROP_HEIGHT = { clothBolt: 58, spiceCone: 46, fruitPile: 40, coconut: 34,
  pot: 48, jar: 44, bottle: 50, basket: 36, kite: 62, fan: 44, flower: 46,
  teapot: 42, mask: 54, drum: 40 };
const PROP_LABEL = { clothBolt: 'cloth bolt', spiceCone: 'spice cone',
  fruitPile: 'fruit pile', coconut: 'coconut stack', pot: 'glazed pot',
  jar: 'striped jar', bottle: 'tall bottle', basket: 'woven basket',
  kite: 'diamond kite', fan: 'folding fan', flower: 'flower bunch',
  teapot: 'brass teapot', mask: 'painted mask', drum: 'hand drum' };
const ROW_WORD = ['top-shelf', 'middle-shelf', 'low-shelf', 'counter', 'hanging'];
const MUTATION_PHRASE = { gone: 'has vanished', recolor: 'changed colour',
  shrink: 'shrank', shift: 'slid sideways', flip: 'faces the other way',
  stripe: 'lost a stripe', count: 'lost two from the pile',
  extra: 'gained a sparrow' };
const COUNTABLE = new Set(['fruitPile', 'flower', 'spiceCone', 'basket', 'coconut']);
const STRIPED = new Set(['clothBolt', 'kite', 'fan', 'jar', 'mask', 'drum']);
const FLIPPABLE = new Set(['kite', 'mask', 'fan', 'teapot', 'clothBolt']);

// Small seeded RNG so a scene is identical on every load and in tests.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeProp(rng, scene, type, x, y, row, scale) {
  const pal = scene.palette;
  const c1 = pal[Math.floor(rng() * pal.length)];
  let c2 = pal[Math.floor(rng() * pal.length)];
  if (c2 === c1) c2 = pal[(pal.indexOf(c1) + 2) % pal.length];
  return { id: 0, type, x, y, row, s: scale * (0.9 + rng() * 0.22),
    c1, c2, pat: Math.floor(rng() * 3), count: 5 + Math.floor(rng() * 3),
    flip: rng() < 0.3, label: PROP_LABEL[type], h: PROP_HEIGHT[type] };
}

export function buildSceneProps(sceneIndex, grade) {
  const scene = SCENES[sceneIndex];
  const rng = mulberry32(0xba71c + sceneIndex * 7919);
  const scale = scenePropScale(sceneIndex);
  const props = [];
  const pickType = () => scene.types[Math.floor(rng() * scene.types.length)];

  SHELF_BASELINES.forEach((baseY, row) => {
    for (let i = 0; i < 9; i++) {
      if (row === 2 && i === 4) continue; // the keeper stands here
      props.push(makeProp(rng, scene, pickType(), 34 + i * 52 + rng() * 6, baseY, row, scale));
    }
  });
  [36, 104, 172, 314, 382, 450].forEach((x) =>
    props.push(makeProp(rng, scene, pickType(), x + rng() * 5, COUNTER_TOP, 3, scale)));
  for (let i = 0; i < 5; i++) {
    const type = sceneIndex === 4 ? 'kite' : (i % 2 ? 'flower' : 'fan');
    props.push(makeProp(rng, scene, type, 58 + i * 93, 138, 4, scale * 0.82));
  }
  props.push(makeProp(rng, scene, 'basket', 52, 488, 3, scale * 0.9));
  props.push(makeProp(rng, scene, 'basket', 434, 488, 3, scale * 0.9));
  props.forEach((p, i) => { p.id = i; });

  // Decoy clutter for the harder grades: identical in both panels, pure noise.
  const decoys = [];
  const drng = mulberry32(0xdec0 + sceneIndex * 131);
  const decoyTypes = ['jar', 'bottle', 'flower', 'basket'];
  for (let i = 0; i < grade.decoys; i++) {
    const row = Math.floor(drng() * 3);
    const d = makeProp(drng, scene, decoyTypes[i % decoyTypes.length],
      26 + drng() * 434, SHELF_BASELINES[row], row, scale * 0.55);
    d.id = 1000 + i; decoys.push(d);
  }
  return { props, decoys };
}

function mutationKindsFor(prop) {
  const kinds = ['gone', 'recolor', 'shrink', 'shift'];
  if (COUNTABLE.has(prop.type)) kinds.push('count', 'count');
  if (STRIPED.has(prop.type)) kinds.push('stripe');
  if (FLIPPABLE.has(prop.type)) kinds.push('flip');
  if (prop.row === 4) kinds.push('extra');
  return kinds;
}

export function buildDifferences(sceneIndex, props) {
  const scene = SCENES[sceneIndex];
  const rng = mulberry32(0xd1ff + sceneIndex * 104729);
  const candidates = props.filter((p) => p.y < 480)
    .map((p) => ({ p, key: rng() })).sort((a, b) => a.key - b.key).map((o) => o.p);
  const chosen = [];
  for (const p of candidates) {
    if (chosen.length >= 8) break;
    const cx = p.x, cy = p.y - p.h * p.s * 0.5;
    if (chosen.some((q) => Math.hypot(q.x - cx, q.y - cy) < 78)) continue;
    const kinds = mutationKindsFor(p);
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const side = cx < 170 ? 'left' : cx > 316 ? 'right' : 'centre';
    let name = `${ROW_WORD[p.row]} ${side} ${p.label} ${MUTATION_PHRASE[kind]}`;
    if (chosen.some((q) => q.name === name)) name = `${name} (the other one)`;
    chosen.push({ id: chosen.length, kind, propId: p.id, x: cx, y: cy, name });
  }
  // Four stall-wide differences every scene carries, hidden in the dressing.
  const specials = [
    { kind: 'sign', propId: null, x: KEEPER_X, y: 30,
      name: `sign letter swapped on “${scene.sign}”` },
    { kind: 'window', propId: null, x: ARCH_X[1], y: 122,
      name: 'second arch window went dark' },
    { kind: 'hat', propId: null, x: KEEPER_X, y: 336,
      name: `${scene.keeper}'s hat changed colour` },
    { kind: 'garland', propId: null, x: 368, y: 100,
      name: 'garland flower missing by the awning' },
  ];
  specials.forEach((s, i) => chosen.push({ id: 8 + i, ...s }));
  return chosen.slice(0, DIFFS_PER_SCENE);
}

export function buildScene(sceneIndex, grade) {
  const { props, decoys } = buildSceneProps(sceneIndex, grade);
  const diffs = buildDifferences(sceneIndex, props);
  return { scene: SCENES[sceneIndex], props, decoys, diffs };
}

// The mutated copy of a prop as the right-hand panel paints it.
export function mutatedProp(prop, diff) {
  if (!diff) return prop;
  const p = { ...prop };
  if (diff.kind === 'recolor') { p.c1 = prop.c2; p.c2 = prop.c1; }
  if (diff.kind === 'shrink') p.s = prop.s * 0.6;
  if (diff.kind === 'shift') p.x = prop.x + 17;
  if (diff.kind === 'flip') p.flip = !prop.flip;
  if (diff.kind === 'stripe') p.pat = (prop.pat + 1) % 3;
  if (diff.kind === 'count') p.count = Math.max(2, prop.count - 2);
  return p;
}
