// Source data for the village. Units are metres; +x right, +z towards the entrance (Marina Bay Sands side).
// Supertree plan positions were read off the top-down photo at about 0.42 m per pixel, with the drone's
// perspective lean taken out. Only the 50 m centre tree and the two 42 m Skyway trees have sourced heights;
// the rest are estimates inside the published 25-50 m range.

export const BOUNDS = { x0: -110, x1: 110, z0: -75, z1: 132 };

export const TREES = [
  { x: 0, z: 0, h: 50 }, { x: -48, z: -3, h: 42 }, { x: 43, z: 1, h: 42 },
  { x: -50, z: -36, h: 30 }, { x: -84, z: -18, h: 28 }, { x: -25, z: -33, h: 30 },
  { x: -6, z: -57, h: 30 }, { x: 21, z: -33, h: 37 }, { x: 85, z: -3, h: 30 },
  { x: -49, z: 36, h: 30 }, { x: -14, z: 55, h: 37 }, { x: 24, z: 51, h: 30 },
  // Silver and Golden Gardens, moved closer than in life so they stay in view
  { x: -128, z: 84, h: 28 }, { x: -145, z: 104, h: 33 }, { x: -117, z: 110, h: 26 },
  { x: -52, z: -128, h: 30 }, { x: -30, z: -140, h: 35 }, { x: -44, z: -156, h: 27 },
];
export const planter = h => h * 0.1 + 1.2;

// OCBC Skyway: published as 128 m long and 22 m up, between the two 42 m trees.
export const SKYWAY = { y: 22, pts: [[-48, -3], [-48, 8], [-38, 20], [-22, 29], [-3, 33], [15, 31.5], [31, 24], [42, 13], [43, 1]] };

const L = Math.PI / 2, stall = (name, item, x, z, ry, c1, c2, kind) => ({ name, item, x, z, ry, c1, c2, kind });
export const STALLS = [
  stall('Kopi & Cocoa', 'a hot cocoa', -5.5, 42, L, '#d8232f', '#fff4e0', 'cup'),
  stall('Kaya Toast', 'kaya toast', -5.5, 49, L, '#1f9d57', '#fff4e0', 'bag'),
  stall('Toy Workshop', 'a wooden train', -5.5, 56, L, '#2577d8', '#ffd23f', 'gift'),
  stall('Log Cakes', 'a log cake', -5.5, 63, L, '#8b3fc9', '#ffd9ec', 'gift'),
  stall('Candy Canes', 'a giant candy cane', -5.5, 70, L, '#e8303c', '#ffffff', 'cane'),
  stall('Balloons', 'a balloon', 15.5, 42, -L, '#ff5fa2', '#ffffff', 'balloon'),
  stall('Baubles', 'a glass bauble', 15.5, 49, -L, '#0f9aa8', '#ffe9a8', 'gift'),
  stall('Satay', 'ten sticks of satay', 15.5, 56, -L, '#e06a12', '#fff0cf', 'bag'),
  stall('Gingerbread', 'a gingerbread man', 15.5, 63, -L, '#a4552a', '#ffe7c4', 'bag'),
  stall('Santa Hats', 'a Santa hat', 15.5, 70, -L, '#d8232f', '#ffffff', 'hat'),
  stall('Churros', 'churros', -19, 34, 2.5, '#f2b01e', '#d8232f', 'bag'),
  stall('Snow Ice', 'a snow ice', 45, -22, -0.5, '#39a9e8', '#ffffff', 'cup'),
  stall('Gift Wrap', 'a wrapped present', 51, 26, -1.9, '#1f9d57', '#d8232f', 'gift'),
  { ...stall('Ice Cream Uncle', 'an ice cream sandwich', -8.5, 100, L, '#ff8fb8', '#ffffff', 'cone'), cart: true, hw: 1.5, hd: 1 },
  stall('Gelato', 'a gelato', -40, 14, 1.6, '#ff8fb8', '#c9f2e6', 'cup'),
];

export const XMAS_TREE = { x: 5, z: 27, r: 5.2, h: 18 };
export const SPALLIERA = { x: 5, z: 80, h: 20 };
export const CAROUSEL = { x: -27, z: 16, r: 7 };
export const RINK = { x: 28, z: 22, rx: 11, rz: 8.5 };
export const FERRIS = { x: 64, z: -46, ry: 0.55, r: 12, cy: 14.6, n: 14 };
export const TRAIN = { x: 0, z: 0, r: 13.6, stop: 1.25 };       // stop = angle of the station
export const STAGE = { x: 29, z: -13, ry: -0.75 };
export const HOUSE = { x: -28, z: -10, ry: 0.9 };
export const SNOW = { x: -2, z: -33, r: 9 };
export const GLOBE = { x: 67, z: 22, r: 5 };
export const TUNNEL = { x0: -92, x1: -66, z: 14, r: 3.6 };
export const BALLOON = { x: 92, z: -34 };
export const MISSION = { x: 45.3, z: 71, ry: -2.236 };                // the sleigh photo set, after the family's own picture
export const MERLION = { x: -34, z: 121, ry: 0, r: 3 };
export const DRUM = { x: -21.5, z: -1, ry: Math.PI / 2 };             // lion-dance band
export const LION = { r: 18.9, speed: 1.5 };                          // dances round the tallest Supertree
export const OTTERS = [[1, 134], [3, 118], [6, 100], [5, 84], [6, 66], [11.6, 57.2]];   // lake shore to the satay stall
export const RINK_SNOWMAN = [28, 22];
export const LAMPS = [...[36.6, 45.5, 52.5, 59.5, 66.5, 75].flatMap(z => [[-3.2, z], [13.2, z]]), [-17, 6], [17, 12], [16, -12], [-15, -14], [-36, 4], [-9, 19], [38, -8], [-13, -26], [10, -26], [57, 17], [-10, 91], [20, 92], [-6, 108], [16, 106], [52, -25], [38, 60], [50, 64], [-42, 112], [-26, 112]];
export const CANES = [[-1.5, 101], [11.5, 101], [-9, 84.5], [19, 84.5], [22, 32.5], [-19.5, 24]];

// ---- ground: painted on the texture and read by the walkers, so both always agree
export const PLAZA = [
  [0, 0, 27], [5, 27, 15], [-27, 16, 14], [-28, -10, 12], [28, 22, 17], [29, -10, 14], [5, 97, 17], [-19, 34, 8],
  [45, -22, 8], [51, 26, 8], [-40, 14, 8], [67, 22, 10], [42, 68, 8.5], [-34, 112, 9.5], ...TREES.slice(1, 12).map(t => [t.x, t.z, planter(t.h) + 4.5]),
];
export const AVENUE = { x0: -4, x1: 14, z0: 26, z1: 98 };
export const LAWN = [64, -44, 21];
export const PATHS = [
  [[5, 97], [-22, 88], [-52, 62], [-49, 36], [-40, 14], [-27, 16]], [[-49, 36], [-62, 22], [-64, 14], [-94, 14], [-99, 0], [-84, -18]],
  [[-84, -18], [-66, -30], [-50, -36], [-36, -30], [-28, -10]], [[-84, -18], [-62, -8], [-48, -3], [-28, -10]], [[-50, -36], [-28, -52], [-6, -57], [10, -46], [21, -33]],
  [[-25, -33], [-2, -33], [21, -33]], [[-2, -33], [0, -20]], [[21, -33], [29, -10]], [[21, -33], [45, -22], [58, -34]], [[45, -22], [43, 1], [51, 26], [67, 22]],
  [[67, 22], [85, -3], [80, -28]], [[67, 22], [50, 52], [28, 80], [5, 97]], [[24, 51], [28, 22]], [[24, 51], [36, 66]], [[-14, 55], [-26, 72]], [[-19, 34], [-49, 36]], [[-22, 88], [-34, 112]], [[-34, 112], [-6, 102]], [[43, 1], [28, 22]],
];
const PATH_HALF = 3;

function segDist(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
}
/** 'plaza' | 'path' | 'lawn' | 'snow' | 'green' */
export function surface(x, z) {
  if (Math.hypot(x - SNOW.x, z - SNOW.z) < SNOW.r + 1.5) return 'snow';
  if (x > AVENUE.x0 - 3 && x < AVENUE.x1 + 3 && z > AVENUE.z0 && z < AVENUE.z1) return 'plaza';
  for (const [cx, cz, r] of PLAZA) if (Math.hypot(x - cx, z - cz) < r) return 'plaza';
  for (const p of PATHS) for (let i = 1; i < p.length; i++) if (segDist(x, z, p[i - 1], p[i]) < PATH_HALF) return 'path';
  if (Math.hypot(x - LAWN[0], z - LAWN[1]) < LAWN[2]) return 'lawn';
  return 'green';
}

/** Turn a point from an object's local frame into the world. */
export const place = (o, lx, lz) => { const s = Math.sin(o.ry || 0), c = Math.cos(o.ry || 0); return [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };

// ---- solids nobody may walk through
export const CIRCLES = [
  ...TREES.slice(1, 12).map(t => [t.x, t.z, planter(t.h)]), [0, 0, 16.2], [XMAS_TREE.x, XMAS_TREE.z, XMAS_TREE.r + 0.8],
  [CAROUSEL.x, CAROUSEL.z, CAROUSEL.r + 0.8], [GLOBE.x, GLOBE.z, GLOBE.r + 0.6], [BALLOON.x, BALLOON.z, 2.5], [MERLION.x, MERLION.z, MERLION.r], [DRUM.x, DRUM.z, 1.9],
];
export const BOXES = [                                          // {x,z,ry,hw,hd}
  ...STALLS.map(s => ({ hw: 2.7, hd: 1.7, ...s })), { ...MISSION, hw: 4, hd: 2.7 }, { ...STAGE, hw: 6.4, hd: 3.6 }, { ...HOUSE, hw: 4.6, hd: 3.9 }, { ...FERRIS, hw: 7.5, hd: 2.4 },
  { x: SPALLIERA.x - 12.8, z: SPALLIERA.z, ry: 0, hw: 8.6, hd: 1.8 }, { x: SPALLIERA.x + 12.8, z: SPALLIERA.z, ry: 0, hw: 8.6, hd: 1.8 },
  { x: -79, z: 14 - TUNNEL.r - .4, ry: 0, hw: 13, hd: .6 }, { x: -79, z: 14 + TUNNEL.r + .4, ry: 0, hw: 13, hd: .6 },
];
export function blocked(x, z, pad = 0) {
  for (const [cx, cz, r] of CIRCLES) if (Math.hypot(x - cx, z - cz) < r + pad) return true;
  if (((x - RINK.x) / (RINK.rx + .9 + pad)) ** 2 + ((z - RINK.z) / (RINK.rz + .9 + pad)) ** 2 < 1) return true;
  for (const b of BOXES) {
    const s = Math.sin(b.ry), c = Math.cos(b.ry), dx = x - b.x, dz = z - b.z;
    if (Math.abs(dx * c - dz * s) < b.hw + pad && Math.abs(dx * s + dz * c) < b.hd + pad) return true;
  }
  return false;
}

export const VIEWS = {
  overview: { label: 'Whole village', pos: [62, 52, 138], at: [2, 8, 8] },
  entrance: { label: 'Light cathedral', pos: [5, 5, 116], at: [5, 11, 70], info: 'Modelled on the Italian-made Spalliera that stands about 20 m tall at the real Christmas Wonderland.' },
  market: { label: 'Mistletoe market', pos: [5, 4.2, 75], at: [5, 4.5, 40], dest: 'stall', info: 'Fourteen stalls. Watch visitors queue, pay and walk off with what they bought.' },
  tree: { label: 'Christmas tree', pos: [22, 10, 50], at: [5, 9, 27], dest: 'tree', info: 'An 18 m tree with a turning star, set under the 50 m Supertree.' },
  rink: { label: 'Ice rink', pos: [46, 11, 38], at: [28, 1, 21], dest: 'rink', info: 'Skaters go round until they are tired, then rejoin the crowd.' },
  carousel: { label: 'Carousel', pos: [-42, 8, 34], at: [-27, 3.5, 16], dest: 'carousel', info: 'Visitors climb on at the rim and ride until their turn is up.' },
  train: { label: 'Toy train', pos: [15, 7, 24], at: [0, 2, 8], dest: 'train', info: 'It loops the tallest Supertree and stops to swap passengers.' },
  snow: { label: 'Snowball yard', pos: [8, 6, -19], at: [-3, 1.5, -34], dest: 'snow', info: 'Snowmen, snowdrifts and a snowball fight that never ends.' },
  stage: { label: 'Carol stage', pos: [10, 6.5, 3], at: [28, 3, -13], dest: 'stage', info: 'Carollers sing and the audience bounces along.' },
  ferris: { label: 'Ferris wheel', pos: [38, 13, -14], at: [64, 13, -46], dest: 'ferris', info: 'On the lawn. Guests wait for a cabin to reach the bottom.' },
  mission: { label: 'Santa’s sleigh', pos: [38.6, 3.6, 63], at: [45.2, 2.5, 71], dest: 'mission', info: 'A photo set with a white sleigh and a snowy window. The family stops here for pictures.' },
  merlion: { label: 'Snow Merlion', pos: [-17, 6.5, 137], at: [-34, 4.4, 119], dest: 'merlion', info: 'Our own cartoon Merlion in a Santa hat, blowing snow over the lake instead of water.' },
  lion: { label: 'Lion dance', pos: [-33, 8, 4], at: [-17.5, 1, -2], dest: 'lion', info: 'A lion in a Santa hat dances round the tallest Supertree to drum and cymbals.' },
  uncle: { label: 'Ice cream uncle', pos: [-2.6, 2.9, 104.6], at: [-8.4, 1.7, 100], dest: 'uncle', info: 'Ice cream in rainbow bread or wafers, from a pushcart with a big umbrella.' },
  tunnel: { label: 'Red light tunnel', pos: [-61, 3, 14], at: [-90, 3, 14], dest: 'tunnel', info: 'A walk-through tunnel of red lights, like Merry Lane at the 2026 event.' },
  skyway: { label: 'From the Skyway', pos: [-3, 25, 47], at: [8, 4, 0], info: 'The OCBC Skyway: 128 m long, 22 m above the ground.' },
  above: { label: 'From above', pos: [0, 175, 6], at: [0, 0, 2], info: 'The same angle as your bird’s-eye photo.' },
};
