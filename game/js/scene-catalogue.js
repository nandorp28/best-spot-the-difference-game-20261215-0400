// The eight stalls of the Batik Night Market, and the three difficulty grades.
// Every scene is drawn from this data by scene-renderer.js; nothing here paints.

export const GRADES = [
  { id: 'gentle', name: 'Gentle', seconds: 170, hitRadius: 38, hints: 5, decoys: 0,
    blurb: 'wide rings, five hints, time to browse' },
  { id: 'sharp', name: 'Sharp', seconds: 125, hitRadius: 29, hints: 4, decoys: 8,
    blurb: 'tighter rings, decoy clutter, less clock' },
  { id: 'needle', name: 'Needle', seconds: 92, hitRadius: 21, hints: 3, decoys: 16,
    blurb: 'pinpoint rings, crowded shelves, the clock bites' },
];

export const gradeById = (id) => GRADES.find((g) => g.id === id) || GRADES[1];

// palette: [main, accent, deep] for props; wall/awning/counter dress the stall.
export const SCENES = [
  { name: 'Batik Cloth Row', sign: 'BATIK SARI', keeper: 'Bu Sari',
    wall: ['#3b2a6e', '#2a1e52'], awning: ['#e4572e', '#ffd166'], counter: '#7a3b1e',
    glow: '#ffd98a', garland: '#ff8fab', shirt: '#0e7c7b', hat: '#e4572e',
    types: ['clothBolt', 'clothBolt', 'fan', 'basket', 'jar', 'clothBolt', 'fan', 'bottle'],
    palette: ['#e4572e', '#0e7c7b', '#f2b134', '#7b2d8b', '#2a9d8f', '#d1495b'],
    blurb: 'wax-resist cloth in indigo, rust and marigold' },
  { name: 'Spice Pyramid Stall', sign: 'REMPAH RAYA', keeper: 'Pak Dedi',
    wall: ['#5c2e1a', '#3d1d10'], awning: ['#f2b134', '#b23a1d'], counter: '#6b3410',
    glow: '#ffe3a3', garland: '#f2b134', shirt: '#b23a1d', hat: '#f2b134',
    types: ['spiceCone', 'spiceCone', 'jar', 'basket', 'spiceCone', 'bottle', 'jar', 'spiceCone'],
    palette: ['#e4572e', '#f2b134', '#8ac926', '#d1495b', '#ff8c42', '#6a4c93'],
    blurb: 'turmeric, chilli and clove piled in bright cones' },
  { name: 'Fruit & Coconut Cart', sign: 'BUAH SEGAR', keeper: 'Mbak Rina',
    wall: ['#14532d', '#0c3520'], awning: ['#8ac926', '#fff3b0'], counter: '#5c3a17',
    glow: '#fff3b0', garland: '#ff8fab', shirt: '#e4572e', hat: '#8ac926',
    types: ['fruitPile', 'fruitPile', 'basket', 'coconut', 'fruitPile', 'jar', 'coconut', 'fruitPile'],
    palette: ['#ff8c42', '#8ac926', '#d1495b', '#f2b134', '#2a9d8f', '#e4572e'],
    blurb: 'mangosteens, rambutans and green coconuts' },
  { name: 'Pottery Shelf', sign: 'GERABAH ASRI', keeper: 'Pak Wiryo',
    wall: ['#274156', '#182c3d'], awning: ['#2a9d8f', '#ffd166'], counter: '#4a2f22',
    glow: '#ffe3a3', garland: '#ffd166', shirt: '#274156', hat: '#2a9d8f',
    types: ['pot', 'pot', 'jar', 'pot', 'bottle', 'pot', 'basket', 'jar'],
    palette: ['#c1663e', '#2a9d8f', '#e9c46a', '#7b2d8b', '#457b9d', '#d1495b'],
    blurb: 'glazed pots and teapots in river-clay colours' },
  { name: 'Kite Maker Corner', sign: 'LAYANG LAYANG', keeper: 'Dek Bimo',
    wall: ['#123a5c', '#0b2740'], awning: ['#ffd166', '#e4572e'], counter: '#5c3a17',
    glow: '#fff3b0', garland: '#8ac926', shirt: '#f2b134', hat: '#123a5c',
    types: ['kite', 'kite', 'fan', 'kite', 'basket', 'kite', 'drum', 'fan'],
    palette: ['#e4572e', '#ffd166', '#2a9d8f', '#d1495b', '#457b9d', '#8ac926'],
    blurb: 'diamond kites with ribbon tails, ready for wind' },
  { name: 'Flower Garland Stand', sign: 'BUNGA MELATI', keeper: 'Bu Tini',
    wall: ['#4a1942', '#30102c'], awning: ['#ff8fab', '#fff3b0'], counter: '#5c2e4a',
    glow: '#ffd6e0', garland: '#fff3b0', shirt: '#ff8fab', hat: '#4a1942',
    types: ['flower', 'flower', 'basket', 'flower', 'jar', 'flower', 'fan', 'flower'],
    palette: ['#ff8fab', '#ffd166', '#ffffff', '#d1495b', '#c77dff', '#ff8c42'],
    blurb: 'jasmine strings and marigold garlands for offerings' },
  { name: 'Tea & Brass Pots', sign: 'TEH POCI', keeper: 'Pak Haji',
    wall: ['#3d2c12', '#281d0b'], awning: ['#b8860b', '#5c3a17'], counter: '#4a2f22',
    glow: '#ffe3a3', garland: '#e4572e', shirt: '#7a4a12', hat: '#2a1e52',
    types: ['teapot', 'teapot', 'jar', 'bottle', 'teapot', 'pot', 'jar', 'teapot'],
    palette: ['#d9a441', '#b87333', '#2a9d8f', '#e9c46a', '#8c5a2b', '#457b9d'],
    blurb: 'brass teapots polished until they hold the lamplight' },
  { name: 'Mask & Puppet Wall', sign: 'WAYANG KITA', keeper: 'Ki Sastro',
    wall: ['#33172e', '#200e1e'], awning: ['#7b2d8b', '#f2b134'], counter: '#3d1d33',
    glow: '#ffd98a', garland: '#2a9d8f', shirt: '#7b2d8b', hat: '#f2b134',
    types: ['mask', 'mask', 'fan', 'mask', 'drum', 'mask', 'basket', 'mask'],
    palette: ['#f2b134', '#d1495b', '#2a9d8f', '#e4572e', '#c77dff', '#ffd166'],
    blurb: 'painted masks watching the crowd go by' },
];

export const DIFFS_PER_SCENE = 12;
export const TOTAL_DIFFS = SCENES.length * DIFFS_PER_SCENE; // 96

// Later stalls are denser and give a little less clock: the hunt tightens.
export function sceneClockSeconds(sceneIndex, grade) {
  return Math.round(grade.seconds * (1 - sceneIndex * 0.035));
}
export function scenePropScale(sceneIndex) {
  return 1 - sceneIndex * 0.022; // props shrink a touch as scenes advance
}
