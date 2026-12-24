// The crowd's minds: where each visitor goes, queues, buys, rides and plays. No rendering here, so tests can run it.
import * as cfg from './config.js';
import { rng, pick } from './rand.js';
import { field, downhill, walkable, nearestWalkable, cell } from './nav.js';
import * as rides from './rides.js';
const TAU = Math.PI * 2, { place } = cfg;
const NAMES = 'Wei Ling,Arjun,Siti,Marcus,Priya,Jun Hao,Aisyah,Daniel,Mei,Ravi,Hui Min,Farid,Grace,Kumar,Xin Yi,Hafiz,Chloe,Rajesh,Nurul,Ethan,Li Ting,Deepa,Zhi Wei,Amira,Lucas,Kavitha,Jia En,Imran,Sophie,Vikram,Yu Xuan,Haziq,Emma,Suresh,Shu Fen,Irfan,Olivia,Anand,Kai,Zara'.split(',');
export const COATS = ['#ff4b4b', '#ffd23f', '#2fc46a', '#3b9bff', '#ff7ad9', '#a066ff', '#ff8a2a', '#18c7c7', '#ffffff', '#e8303c', '#1f9d57'];
const SKIN = ['#f6d3b3', '#eebf95', '#d9a066', '#b57a48', '#8a5a34', '#f9dcc4'], HAIR = ['#1c1620', '#2a1c18', '#3b2618', '#14121a', '#6a4326'], LEGS = ['#27335e', '#3a2a4a', '#5a4632', '#2a4a4a', '#7a2a3a', '#e6dccb'];

// people waiting for a ride look at the ride
const look = o => a => Math.atan2(o.x - a.x, o.z - a.z), WAIT = { carousel: look(cfg.CAROUSEL), ferris: look(cfg.FERRIS), train: look(cfg.TRAIN), rink: look(cfg.RINK) };

export class Crowd {
  constructor(count, seed = 7) {
    this.r = rng(seed); this.t = 0; this.bought = 0; this.people = []; this.throws = []; this.events = []; this.fields = {}; this.places = this.makePlaces(); this.hash = new Map(); this.resize(count, true); this.family = this.makeFamily(); }
  get all() { return [...this.people, ...this.family]; }
  // ---- things to do. slots: standing spots; ride: a seat system with a gate
  makePlaces() {
    const P = [], face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), add = p => { p.taken = new Array((p.slots || p.seats).length || p.seats).fill(null); P.push(p); };
    cfg.STALLS.forEach((s, i) => add({ id: s.cart ? 'uncle' : 'stall' + i, group: 'stall', label: s.name, kind: s.kind, item: s.item, w: 1.05, act: 'buy', dur: [12, 24], slots: [[-1.5, 2.7], [0, 2.7], [1.5, 2.7], [-.8, 4], [.8, 4]].map(([x, z]) => [...place(s, x, z), s.ry + Math.PI]) }));
    const ring = (o, n, r, a0 = 0, a1 = TAU) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; return [x, z, face(x, z, o.x, o.z)]; }).filter(([x, z]) => walkable(x, z));
    add({ id: 'tree', label: 'the Christmas tree', w: 2, act: 'photo', dur: [12, 26], slots: ring(cfg.XMAS_TREE, 18, 7.6) });
    add({ id: 'light', label: 'the light cathedral', w: 2.4, act: 'photo', dur: [12, 26], slots: Array.from({ length: 16 }, (_, i) => [-4 + (i % 8) * 2.6, 88 + ((i / 8) | 0) * 4 + (i % 2), Math.PI]) });
    const st = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const [x, z] = place(cfg.STAGE, -5.4 + i * 1.5 + (j % 2) * .6, 6 + j * 1.6); if (walkable(x, z)) st.push([x, z, cfg.STAGE.ry + Math.PI]); }
    add({ id: 'stage', label: 'the carol stage', w: 4, act: 'cheer', dur: [30, 70], slots: st });
    add({ id: 'globe', label: 'the giant snow globe', w: 1.2, act: 'photo', dur: [7, 14], slots: ring(cfg.GLOBE, 12, 7) });
    add({ id: 'house', label: 'the gingerbread house', w: 1.2, act: 'photo', dur: [6, 12], slots: [-3, -1.2, 1.2, 3].map(x => [...place(cfg.HOUSE, x, 6.4), cfg.HOUSE.ry + Math.PI]) });
    add({ id: 'dance', label: 'the light show', w: 2.2, act: 'dance', dur: [18, 40], slots: [...ring({ x: 5, z: 101 }, 10, 5), ...ring({ x: -20, z: 27 }, 5, 2)] });
    add({ id: 'tunnel', label: 'the red light tunnel', w: 1.6, act: 'photo', dur: [4, 8], slots: [[-95, 13, Math.PI / 2], [-95, 15, Math.PI / 2], [-79, 13, .6], [-79, 15, 2.4], [-64, 14, -Math.PI / 2], [-86, 14, Math.PI / 2], [-72, 14, 1]] });
    add({ id: 'snow', label: 'the snowball yard', w: 7, act: 'snowball', dur: [35, 80], slots: Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, x = cfg.SNOW.x + s * (3 + (i % 4)), z = cfg.SNOW.z - 3.5 + ((i / 2) | 0) * .95; return [x, z, s > 0 ? -Math.PI / 2 : Math.PI / 2]; }) });
    add({ id: 'lion', label: 'the lion dance', w: 2.6, act: 'cheer', dur: [20, 40], slots: ring(cfg.DRUM, 14, 3.7) });
    add({ id: 'merlion', label: 'the snow Merlion', w: 1.8, act: 'photo', dur: [12, 24], slots: ring(cfg.MERLION, 16, 5.2) });
    add({ id: 'sleighpics', label: 'Santa’s sleigh', w: 1.2, act: 'photo', dur: [10, 20], slots: [[-3, 6.4], [-1.6, 7.4], [1.7, 7.4], [3, 6.4]].map(([x, z]) => [...place(cfg.MISSION, x, z), cfg.MISSION.ry + Math.PI]) });
    add({ id: 'mission', label: 'Santa’s sleigh', w: 0, family: 9, ride: rides.mission, seats: 4, gate: place(cfg.MISSION, 0, 4.4), dur: [24, 30] });
    const C = cfg.CAROUSEL, F = cfg.FERRIS, T = cfg.TRAIN, R = cfg.RINK, ta = T.stop - .5;
    add({ id: 'carousel', label: 'the carousel', w: 7, ride: rides.carousel, seats: rides.carousel.seats, gate: [C.x + 1, C.z + 8.8], dur: [40, 80] });
    add({ id: 'ferris', label: 'the Ferris wheel', w: 7, ride: rides.ferris, seats: rides.ferris.seats, gate: place(F, 0, 4), dur: [36, 40], canBoard: i => rides.ferris.atBottom(i), canLeave: i => rides.ferris.atBottom(i) });
    add({ id: 'train', label: 'the toy train', w: 5, ride: rides.train, seats: rides.train.seats, gate: [Math.cos(ta) * 17.4, Math.sin(ta) * 17.4], dur: [14, 16], canBoard: () => rides.train.stopped, canLeave: () => rides.train.stopped });
    add({ id: 'rink', label: 'the ice rink', w: 5, ride: rides.rink, seats: rides.rink.seats, gate: [R.x - 1, R.z + R.rz + 2.4], dur: [45, 90] });
    return P;
  }
  field(p) { return this.fields[p.id] ??= field(p.gate ? [p.gate] : p.slots); }

  spawn(i, busy) {
    const r = this.r, kid = i % 4 === 3, lead = kid ? this.people[i - 1] : null;
    const a = { id: i, name: NAMES[(i * 7 + (i / 40 | 0)) % NAMES.length], kid, lead, s: kid ? .62 + r() * .14 : .92 + r() * .16, coat: pick(r, COATS), skin: lead ? lead.skin : pick(r, SKIN), hair: pick(r, HAIR), legs: pick(r, LEGS), hat: r() < .36 ? 'santa' : r() < .22 ? 'antlers' : null, long: r() < .45, speed: 1.25 + r() * .5, x: 0, y: 0, z: 0, yaw: r() * TAU, ph: r() * TAU, state: 'walk', pose: 'stand', v: 0, items: [], carry: null, until: 0, place: null, slot: -1, stuck: 0, blend: 1, visits: 0 };
    this.people.push(a);
    for (let q = 0; q < 200; q++) { const x = -60 + r() * 130, z = -50 + r() * 155; if (walkable(x, z) && this.field(this.places[0])[cell(x, z)] < Infinity) { a.x = x; a.z = z; break; } }
    if (lead) { [a.x, a.z] = nearestWalkable(lead.x + 1, lead.z); a.state = 'follow'; return; }
    this.choose(a);
    if (busy && r() < .72 && a.place) { const p = a.place; if (p.ride) { a.seat = a.slot; this.board(a, true); a.until = this.t + r() * p.dur[1]; } else { const s = p.slots[a.slot]; [a.x, a.z, a.yaw] = s; this.start(a); a.until = this.t + r() * p.dur[1]; } }
  }
  // ---- the family: four people who always go, wait, play and leave together
  makeFamily() {
    const [cx, cz] = nearestWalkable(38.6, 63.5), f = [['dad', 'Dad', 1.10], ['mum', 'Mum', 1], ['girl', 'Big sister', .86], ['boy', 'Little brother', .66]].map(([fam, name, s], i) => ({ id: 1000 + i, fam, name, s, kid: i > 1, speed: 1.85, x: cx + (i - 1.5) * .9, y: 0, z: cz, yaw: 0, ph: i, state: 'done', pose: 'stand', v: 0, items: [], carry: null, until: 0, place: null, slot: -1, stuck: 0, blend: 1, visits: 0, hat: null }));
    this.party = { last: [], since: 0, go: this.places.find(p => p.id === 'mission') }; return f;
  }
  partyChoose(to) {
    const F = this.family, r = this.r, free = p => p.taken.flatMap((v, i) => v ? [] : [i]); F.forEach(a => this.release(a)); let p = to;
    if (!p) { const opts = this.places.filter(q => free(q).length >= 4 && !this.party.last.includes(q.id) && q.id !== 'sleighpics' && q.id !== 'house' && (q.group !== 'stall' || r() < .35)).map(q => [q, (q.family || q.w) / (1 + this.field(q)[cell(F[0].x, F[0].z)] / 80)]); let k = r() * opts.reduce((s, o) => s + o[1], 0); p = opts[0][0]; for (const [q, w] of opts) { p = q; if ((k -= w) <= 0) break; } }
    let slots = free(p); if (p.slots) { const a = p.slots[pick(r, slots)]; slots.sort((i, j) => Math.hypot(p.slots[i][0] - a[0], p.slots[i][1] - a[1]) - Math.hypot(p.slots[j][0] - a[0], p.slots[j][1] - a[1])); }
    F.forEach((a, i) => { a.place = p; a.slot = slots[i]; p.taken[a.slot] = a; a.state = 'walk'; a.stuck = 0; a.pose = 'stand'; }); this.party.last = [p.id, ...this.party.last].slice(0, 4); this.party.since = this.t;
  }
  partyUpdate() {
    const F = this.family, all = s => F.every(a => a.state === s); if (all('done')) { this.partyChoose(this.party.go); this.party.go = null; return; }
    if (this.t - this.party.since > 100) for (const a of F) if (a.state === 'walk') a.state = 'gather';            // nobody gets left behind for long
    if (F.every(a => a.state === 'gather' || a.state === 'done')) { const p = F[0].place, d = p.dur[0] + this.r() * (p.dur[1] - p.dur[0]) * .5; for (const a of F) if (a.state === 'gather') { if (p.gate) { a.state = 'wait'; a.until = this.t + 70; a.stay = d; } else { this.start(a); a.until = this.t + d; } } }
  }
  /** Send the family somewhere, by place id. */
  sendFamily(id) { const p = this.places.find(q => q.id === id); if (!p) return; this.party.go = p; for (const a of this.family) if (a.state !== 'ride') a.state = 'done'; else a.until = this.t; }
  resize(n, busy = false) {
    n = Math.max(8, Math.round(n / 4) * 4); while (this.people.length > n) { const a = this.people.pop(); this.release(a); } while (this.people.length < n) this.spawn(this.people.length, busy);
  }
  release(a) { if (a.place && a.slot >= 0 && a.place.taken[a.slot] === a) a.place.taken[a.slot] = null; a.place = null; a.slot = -1; }
  choose(a) {
    const last = a.place; this.release(a); const r = this.r, opts = []; let sum = 0;
    for (const p of this.places) { if (p === last || !p.taken.includes(null)) continue; if (p.group === 'stall' && a.items.length > 3) continue; const f = this.field(p)[cell(a.x, a.z)]; if (!(f < Infinity)) continue; const w = p.w / (1 + Math.pow(f / 38, 1.6)); sum += w; opts.push([p, w]); }
    if (!opts.length) { a.state = 'pause'; a.until = this.t + 2; return; }
    let q = r() * sum, p = opts[0][0]; for (const [o, w] of opts) { p = o; if ((q -= w) <= 0) break; }
    const free = p.taken.flatMap((v, i) => v ? [] : [i]); a.slot = pick(r, free); p.taken[a.slot] = a; a.place = p; a.state = 'walk'; a.stuck = 0; a.pose = 'stand';
  }
  start(a) { const p = a.place; a.state = p.act; a.until = this.t + p.dur[0] + this.r() * (p.dur[1] - p.dur[0]); a.v = 0; a.act = this.t + this.r() * 2; }
  board(a, now) { const p = a.place; a.state = 'ride'; a.blend = now ? 1 : 0; a.from = [a.x, a.y, a.z]; a.until = this.t + (a.stay || p.dur[0] + this.r() * (p.dur[1] - p.dur[0])); a.v = 0; }
  finish(a) {
    if (a.place) a.visits++;
    if (a.state === 'buy') { this.bought++; a.items.push(a.place.item); if (a.items.length > 5) a.items.shift(); if (a.place.kind === 'hat') a.hat = a.fam ? null : 'santa'; else a.carry = { kind: a.place.kind, color: pick(this.r, COATS) }; this.events.push({ type: 'buy', x: a.x, z: a.z }); }
    if (a.state === 'ride') { const g = nearestWalkable(a.place.gate[0] + (this.r() - .5) * 3, a.place.gate[1] + (this.r() - .5) * 2); [a.x, a.z] = g; a.y = 0; a.blend = 1; }
    if (a.fam) { a.state = 'done'; a.pose = 'stand'; a.v = 0; } else this.choose(a);
  }
  /** One line of plain English about what someone is doing right now. */
  describe(a) {
    const p = a.place, q = p && p.label; if (p && p.id === 'mission' && a.state === 'ride') return 'is posing in Santa’s sleigh'; if (a.lead) return `is tagging along with ${a.lead.name}`;
    return { walk: `is walking to ${p && p.group === 'stall' ? 'the ' + q + ' stall' : q}`, wait: `is waiting for ${q}`, buy: `is buying ${p && p.item}`, photo: `is taking photos at ${q}`, cheer: 'is singing along at the carol stage', dance: 'is dancing', snowball: 'is in a snowball fight', ride: p && p.id === 'rink' ? 'is skating' : `is riding ${q}`, pause: 'is deciding where to go next', gather: 'is waiting for the family', done: 'is deciding where to go next' }[a.state] || '';
  }

  update(dt) {
    this.t += dt; for (const k of ['carousel', 'ferris', 'train', 'rink', 'lion', 'otters']) rides[k].update(dt); this.partyUpdate(); const all = this.all;
    this.hash.clear(); const key = (x, z) => ((x / 2) | 0) * 1000 + ((z / 2) | 0);
    for (const a of all) if (a.state !== 'ride') { const k = key(a.x + 200, a.z + 200), l = this.hash.get(k); if (l) l.push(a); else this.hash.set(k, [a]); }
    for (const a of all) this.step(a, dt, key);
  }
  step(a, dt, key) {
    const p = a.place; let tx, tz, want = a.speed, target = null;
    if (a.lead) {
      const L = a.lead, side = a.id % 8 < 4 ? 1.05 : -1.05, away = L.state === 'ride';
      if (away) { a.state = 'cheer'; const g = L.place.gate; tx = g[0] + side; tz = g[1]; } else { a.state = 'follow'; tx = L.x + Math.cos(L.yaw) * side - Math.sin(L.yaw) * .5; tz = L.z - Math.sin(L.yaw) * side - Math.cos(L.yaw) * .5; }
      const d = Math.hypot(tx - a.x, tz - a.z); want = d < .35 ? 0 : Math.min(3.4, d * 1.6); target = d < .35 ? null : [tx, tz];
      if (d < .35) { a.yaw = turn(a.yaw, L.state === 'ride' ? Math.atan2(L.x - a.x, L.z - a.z) : L.yaw, dt * 5); if (L.state !== 'walk' && !away) a.state = ['cheer', 'dance', 'snowball', 'photo'].includes(L.state) ? L.state : 'cheer'; }
      else if (d > 6 && L.place) { const w = downhill(this.field(L.place), a.x, a.z); if (w && L.state === 'walk') { target = w; want = 2.6; } }
    } else if (a.state === 'walk') {
      const goal = p.gate || p.slots[a.slot], d = Math.hypot(goal[0] - a.x, goal[1] - a.z);
      if (d < (p.gate ? (a.fam ? 2.2 : 1.5) : a.fam ? .45 : .3)) { if (a.fam) { a.state = 'gather'; a.v = 0; if (!p.gate) a.yaw = turn(a.yaw, goal[2], 1); } else if (p.gate) { a.state = 'wait'; a.until = this.t + 60; } else { a.yaw = turn(a.yaw, goal[2], 1); this.start(a); } }
      else { const f = this.field(p), v = f[cell(a.x, a.z)]; target = d < 2.6 || v < 1.5 ? goal : downhill(f, a.x, a.z) || goal; if (d < 1.5) want *= .7; if (a.fam) { let far = v; for (const o of this.family) if (o.state === 'walk') { const q = f[cell(o.x, o.z)]; if (q < Infinity && q > far) far = q; } if (far - v > 3) want *= far - v > 8 ? .15 : .5; else if (far - v < .5) want *= 1.2; } }     // keep pace with each other
    } else if (a.state === 'gather' || a.state === 'done') { want = 0;
    } else if (a.state === 'wait') {
      a.yaw = turn(a.yaw, WAIT[p.id]?.(a) ?? a.yaw, dt * 4); want = 0; if (!p.canBoard || p.canBoard(a.slot)) this.board(a); else if (this.t > a.until) this.finish(a);
    } else if (a.state === 'ride') {
      const s = p.ride.seat(a.slot); a.blend = Math.min(1, a.blend + dt * 1.4); const k = a.blend * a.blend * (3 - 2 * a.blend), f = a.from || [s.x, s.y, s.z]; a.x = f[0] + (s.x - f[0]) * k; a.y = f[1] + (s.y - f[1]) * k + Math.sin(k * Math.PI) * .8; a.z = f[2] + (s.z - f[2]) * k; a.yaw = turn(a.yaw, s.yaw, dt * 8); a.pose = a.blend > .5 ? s.pose : 'stand'; a.v = 0;
      if (this.t > a.until && (!p.canLeave || p.canLeave(a.slot))) this.finish(a); return;
    } else {
      want = 0; a.yaw = p && p.slots ? turn(a.yaw, p.slots[a.slot][2], dt * 4) : a.yaw;
      if (a.state === 'snowball' && this.t > a.act) { a.act = this.t + 1.6 + this.r() * 2.6; a.throwAt = this.t; const foes = this.all.filter(o => o !== a && o.state === 'snowball' && (o.x - cfg.SNOW.x) * (a.x - cfg.SNOW.x) < 0); if (foes.length) { const o = pick(this.r, foes); a.yaw = Math.atan2(o.x - a.x, o.z - a.z); this.throws.push({ x: a.x, z: a.z, tx: o.x + (this.r() - .5) * 1.4, tz: o.z + (this.r() - .5) * 1.4, y: 1.7 * a.s, t: 0, d: .75 + this.r() * .3 }); } }
      if (this.t > a.until) this.finish(a);
    }
    // steering with a little personal space
    let vx = 0, vz = 0; if (target && want) { const dx = target[0] - a.x, dz = target[1] - a.z, d = Math.hypot(dx, dz) || 1; vx = dx / d * want; vz = dz / d * want; }
    const moving = !!target; if (moving && !(a.fam && p && Math.hypot((p.gate || p.slots[a.slot])[0] - a.x, (p.gate || p.slots[a.slot])[1] - a.z) < 1.8)) { const k = a.x + 200, q = a.z + 200; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = this.hash.get(key(k + i * 2, q + j * 2)); if (l) for (const o of l) if (o !== a) { const dx = a.x - o.x, dz = a.z - o.z, d2 = dx * dx + dz * dz; if (d2 < 1 && d2 > 1e-5) { const d = Math.sqrt(d2), f = (1 - d) * 1.5; vx += (dx / d + dz / d * .7) * f; vz += (dz / d - dx / d * .7) * f; } } } }
    for (let i = 0; i < 3 && a.state !== 'gather'; i++) { const lx = rides.lion.x - Math.sin(rides.lion.yaw) * i * 1.3, lz = rides.lion.z - Math.cos(rides.lion.yaw) * i * 1.3, dx = a.x - lx, dz = a.z - lz, d = Math.hypot(dx, dz) || 1; if (d < 1.7) { vx += dx / d * (1.7 - d) * 3; vz += dz / d * (1.7 - d) * 3; } }     // make way for the lion
    const nx = a.x + vx * dt, nz = a.z + vz * dt, ox = a.x, oz = a.z;
    if (walkable(nx, nz) || !walkable(a.x, a.z)) { a.x = nx; a.z = nz; } else if (walkable(nx, a.z)) a.x = nx; else if (walkable(a.x, nz)) a.z = nz;
    const moved = Math.hypot(a.x - ox, a.z - oz); a.v += ((dt ? moved / dt : 0) - a.v) * Math.min(1, dt * 8); a.ph += moved * 4.4 / a.s;
    if (moving && moved > 1e-4) a.yaw = turn(a.yaw, Math.atan2(vx, vz), dt * 7);
    if (a.state === 'walk') { a.stuck = moved < want * dt * .25 ? a.stuck + dt : Math.max(0, a.stuck - dt); if (a.stuck > 3) { if (a.fam) { a.state = 'gather'; a.v = 0; } else this.choose(a); } }
    if (a.lead && Math.hypot(a.x - a.lead.x, a.z - a.lead.z) > 22 && a.lead.state !== 'ride') { const n = nearestWalkable(a.lead.x - Math.sin(a.lead.yaw) * 1.5, a.lead.z - Math.cos(a.lead.yaw) * 1.5); if (n) [a.x, a.z] = n; }
  }
  countAt(id) { let n = 0; for (const a of this.all) if (a.place && !['walk', 'pause', 'gather', 'done'].includes(a.state) && (a.place.id === id || a.place.group === id)) n++; return n; }
}
function turn(a, b, k) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * Math.min(1, k); }
