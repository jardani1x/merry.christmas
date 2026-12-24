// Puts it together: renderer, camera, clock, interface.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VIEWS, CAROUSEL, RINK, STAGE, XMAS_TREE, MISSION, MERLION, TREES, place } from './config.js';
import { bulbTime, bulbScale, bulbShow } from './kit.js';
import { loadModels, surroundings } from './models.js';
import { makeSky, buildWorld, light } from './world.js';
import { buildVillage } from './village.js';
import { Crowd } from './crowd.js';
import { PeopleView } from './people.js';
import { Santa } from './santa.js';
import { Guests } from './guests.js';
import { Snow, Bursts, Gifts, SnowJet } from './fx.js';
import { Sound, LINES } from './audio.js';
import { Song } from './song.js';
import { lion, otters } from './rides.js';
import * as cards from './card.js';
import * as clock from './countdown.js';

const $ = id => document.getElementById(id), phone = matchMedia('(pointer:coarse)').matches || innerWidth < 700, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fail = m => { $('fail').hidden = false; $('fail').textContent = m; };
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;

// ---------- saved settings ----------
const KEY = 'gardens-christmas-v1', DEFAULTS = { crowd: phone ? 120 : 192, snow: 50, night: 45, glow: true, dad: '', mum: '', girl: '', boy: '' };
const set = { ...DEFAULTS }; try { const s = JSON.parse(localStorage.getItem(KEY)); for (const k in DEFAULTS) if (s && typeof s[k] === typeof DEFAULTS[k]) set[k] = s[k]; } catch { /* storage may be blocked */ }
set.crowd = clamp(set.crowd, 40, 240); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* fine without */ } };

// ---------- renderer ----------
let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !phone, powerPreference: 'high-performance' }); } catch { fail('This village needs WebGL, which this browser has turned off or does not support.'); throw new Error('no WebGL'); }
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
let ratio = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.75);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .3, 2000), ctl = new OrbitControls(cam, gl.domElement); scene.fog = new THREE.FogExp2('#3a3f8a', .0012);
ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.minDistance = 3; ctl.maxDistance = 300; ctl.maxPolarAngle = 1.8; ctl.zoomToCursor = !phone; ctl.autoRotateSpeed = -.35;
const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: phone ? 0 : 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .26, .5, .95); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());

const hemi = new THREE.HemisphereLight('#a9b4ff', '#7a5a6a', 1.6), moon = new THREE.DirectionalLight('#c9d2ff', 1.1); moon.position.set(-60, 90, 70); scene.add(hemi, moon); surroundings(gl, scene);
for (const [x, y, z, c, i, d] of [[XMAS_TREE.x, 8, XMAS_TREE.z + 10, '#ffb45c', 230, 46], [CAROUSEL.x, 5, CAROUSEL.z + 9, '#ff9ac8', 150, 30], [RINK.x, 6, RINK.z, '#9adcff', 110, 28], [STAGE.x - 4, 6, STAGE.z + 6, '#ff8ad8', 120, 26], [5, 5, 56, '#ffb06a', 190, 42], [MISSION.x - 4, 5, MISSION.z - 4, '#ffe6cc', 42, 22], [MERLION.x + 2, 3, MERLION.z + 7, '#a8e8ff', 110, 26]]) { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); }

// ---------- build ----------
const picture = src => new Promise(ok => new THREE.TextureLoader().load(src, t => { t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
let G, baked; const fonts = Promise.race([Promise.resolve(document.fonts?.load('700 40px "Sansita Swashed"')).catch(() => 0), new Promise(r => setTimeout(r, 1800))]);
try { [G, baked] = await Promise.all([loadModels(k => { $('enter').textContent = `Lighting the lights… ${Math.round(k * 100)}%`; }), Promise.all([picture('models/ground_sky.jpg'), picture('models/ground_lamps.jpg')]).then(([sky, lamps]) => sky && lamps && { sky, lamps }), fonts]); } catch (e) { fail('The village models did not load. Please check the connection and reload the page.'); throw e; }
const sky = makeSky(scene), trees = buildWorld(scene, { low: phone, maxTex: gl.capabilities.maxTextureSize, G, baked }), animate = buildVillage(scene, G);
const crowd = new Crowd(set.crowd), people = new PeopleView(scene, crowd, G), santa = new Santa(scene, G), guests = new Guests(scene, G), snow = new Snow(scene, phone ? 2600 : 5200), jet = new SnowJet(scene), bursts = new Bursts(scene, 3600), gifts = new Gifts(scene, G), sound = new Sound('audio/'), song = new Song(TREES); song.load('audio/carols.json');

const LAMPS = 1.9, DUSK = ['#2b4bb4', '#7a78dc', '#ff9f86'], DARK = ['#070a2c', '#141a58', '#4a3a92'], tmp = new THREE.Color();
function applyScene() {
  const n = set.night / 100; sky.night.value = n; ['top', 'mid', 'low'].forEach((k, i) => sky[k].value.set(DUSK[i]).lerp(tmp.set(DARK[i]), n)); scene.fog.color.copy(sky.low.value).lerp(sky.mid.value, .75); hemi.intensity = lerp(2.1, .95, n); moon.intensity = lerp(1.5, .7, n); scene.environmentIntensity = lerp(.7, .4, n); light.sky.value.set('#c3bdf2').lerp(tmp.set('#454e9c'), n); snow.u.amt.value = set.snow / 100;
  for (const a of crowd.family) { a.name = set[a.fam] || { dad: 'Dad', mum: 'Mum', girl: 'Big sister', boy: 'Little brother' }[a.fam]; $('n-' + a.fam).value = set[a.fam]; }
  $('crowd').value = set.crowd; $('snow').value = set.snow; $('night').value = set.night; $('glow').checked = set.glow; $('crowd-out').textContent = set.crowd; $('snow-out').textContent = set.snow ? (set.snow > 70 ? 'blizzard' : set.snow > 30 ? 'steady' : 'light') : 'off'; $('night-out').textContent = n < .3 ? 'dusk' : n < .7 ? 'blue hour' : 'night';
}
applyScene();

let now = 0;
// ---------- camera: one mode at a time ----------
const view = { mode: 'free', fly: null, who: null, tour: 0, next: 0, prev: new THREE.Vector3() }, V = new THREE.Vector3(), W = new THREE.Vector3();
const spot = k => { const v = VIEWS[k], p = new THREE.Vector3(...v.pos), a = new THREE.Vector3(...v.at), f = Math.max(1, (k === 'market' || k === 'tunnel' ? 1.05 : 1.45) * Math.min(1, 1 / cam.aspect)); if (cam.aspect < 1) p.sub(a).multiplyScalar(f).add(a); if (cam.aspect < 1 && k === 'overview') { p.set(70, 72, 158); a.set(2, 0, 20); } if (k === 'market' || k === 'tunnel') p.copy(new THREE.Vector3(...v.pos)); return [p, a]; };
function flyTo(p, a, secs = 2.4) { if (still) { cam.position.copy(p); ctl.target.copy(a); view.fly = null; return; } view.fly = { p0: cam.position.clone(), a0: ctl.target.clone(), p, a, t: 0, d: secs, lift: Math.min(24, cam.position.distanceTo(p) * .16) }; }
function mode(m, who = null) { view.mode = m; view.who = who; view.fly = null; $('b-santa').setAttribute('aria-pressed', m === 'santa'); $('b-tour').setAttribute('aria-pressed', m === 'tour'); ctl.autoRotate = false; }
const go = (k, secs) => { mode('free'); flyTo(...spot(k), secs); };
gl.domElement.addEventListener('pointerdown', () => { view.fly = null; if (view.mode === 'tour') mode('free'); ctl.autoRotate = false; });
gl.domElement.addEventListener('wheel', () => { view.fly = null; if (view.mode === 'tour') mode('free'); }, { passive: true });
const TOUR = ['entrance', 'market', 'tree', 'mission', 'carousel', 'rink', 'stage', 'train', 'lion', 'snow', 'ferris', 'merlion', 'uncle', 'tunnel', 'skyway', 'overview'];

function moveCamera(dt, t) {
  if (view.mode === 'tour' && t > view.next) { const k = TOUR[view.tour++ % TOUR.length]; flyTo(...spot(k), 3.6); view.next = t + 10; openPlace(k, true); }
  if (view.mode === 'santa') { // ride along behind and above, looking over the team
    const s = santa.pos, d = santa.dir; W.copy(s).addScaledVector(d, cam.aspect < 1 ? 12 : 7); if (view.fresh) { const tall = cam.aspect < 1, side = (s.x * d.z - s.z * d.x > 0 ? 1 : -1) * (tall ? 17 : 21); V.copy(s).addScaledVector(d, tall ? 50 : 1); V.y += tall ? 11 : 7; V.x += d.z * side; V.z -= d.x * side; cam.position.copy(V); ctl.target.copy(W); view.fresh = false; } else { const h = Math.atan2(d.x, d.z); let e = h - view.h; e = Math.atan2(Math.sin(e), Math.cos(e)); V.copy(cam.position).sub(ctl.target).applyAxisAngle(cam.up, e); ctl.target.copy(W); cam.position.copy(W).add(V); } view.h = Math.atan2(d.x, d.z);
  } else if (view.mode === 'family') { const F = crowd.family, seated = F.every(a => a.state === 'ride' && a.place.id === 'mission'); if (seated !== view.seated) { view.seated = seated; view.fresh = true; } W.set(0, 0, 0); for (const a of F) W.add(V.set(a.x, a.y + 1.2, a.z)); W.multiplyScalar(.25); if (seated) { const [x, z] = place(MISSION, -.2, -.1); W.set(x, 2.05, z); } if (view.fresh) { view.fresh = false; const a = F[0], back = seated ? MISSION.ry : a.yaw, d = cam.aspect < 1 ? 9.5 : 7; flyTo(new THREE.Vector3(W.x + Math.sin(back) * d, W.y + (seated ? .35 : 1.6), W.z + Math.cos(back) * d), W.clone(), 1.8); } else if (view.fly) view.fly.a.copy(W); else { V.copy(W).sub(ctl.target).multiplyScalar(Math.min(1, dt * 3)); ctl.target.add(V); cam.position.add(V); }
  } else if (view.mode === 'person') { const a = view.who; if (!crowd.all.includes(a)) mode('free'); else { W.set(a.x, a.y + 1.5, a.z); if (view.fresh) { view.fresh = false; flyTo(new THREE.Vector3(a.x + Math.sin(a.yaw) * 6 + 2, a.y + 3.4, a.z + Math.cos(a.yaw) * 6), W.clone(), 1.3); } else if (!view.fly) { V.copy(W).sub(ctl.target).multiplyScalar(Math.min(1, dt * 5)); ctl.target.add(V); cam.position.add(V); } } }
  if (view.fly) { const f = view.fly; f.t = Math.min(1, f.t + dt / f.d); const k = f.t < .5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2; cam.position.lerpVectors(f.p0, f.p, k); cam.position.y += Math.sin(k * Math.PI) * f.lift; ctl.target.lerpVectors(f.a0, f.a, k); if (f.t === 1) view.fly = null; }
  if (view.mode !== 'santa') { const T = ctl.target; W.copy(T); T.set(clamp(T.x, -120, 120), clamp(T.y, 0, 60), clamp(T.z, -90, 120)); cam.position.add(T).sub(W); }
  ctl.update(dt); if (cam.position.y < .9) cam.position.y = .9;
}

// ---------- Santa's calls ----------
let line = 0, nextCall = 3, bubbleEnd = 0, said = '', card = null;
function call(t, i = line++) { const [file, words] = Array.isArray(i) ? i : LINES[i % LINES.length], text = card?.to && file === 'merry' ? `Ho ho ho! Merry Christmas, ${card.to}!` : words, d = sound.speak(file) || 3.2; said = text; bubbleEnd = t + Math.max(d, 2.6); santa.cheer = d; nextCall = t + d + 11; $('bubble').textContent = text; $('bubble').hidden = false; if (i % 2 === 0) gifts.drop(santa.pos); }
function placeBubble(t) {
  const b = $('bubble'); if (t > bubbleEnd) { b.hidden = true; return; } V.copy(santa.pos); V.y += 7; V.project(cam); const behind = V.z > 1; let x = (V.x * .5 + .5) * innerWidth, y = (-V.y * .5 + .5) * innerHeight; if (behind) { x = innerWidth - x; y = 90; }
  const w = b.offsetWidth, h = b.offsetHeight; x = clamp(x - w / 2, 10, innerWidth - w - 10); y = clamp(y - h, 78, innerHeight - h - 110); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}

// ---------- interface ----------
let selected = null, shownPlace = null;
const sheets = ['places', 'settings', 'sendcard'], toggle = (id, on = $(id).hidden) => { sheets.forEach(s => { $(s).hidden = !(s === id && on); }); if (on) $('card').hidden = true; };
function openPlace(k, quiet) { const v = VIEWS[k]; selected = null; shownPlace = k; if (!v.info) { $('card').hidden = true; return; } $('card-title').textContent = v.label; $('card-text').textContent = v.info; $('card-go').hidden = true; $('card').hidden = false; if (!quiet) toggle('places', false); refreshCard(); }
function openPerson(a) { selected = a; shownPlace = null; sheets.forEach(s => { $(s).hidden = true; }); $('card-title').textContent = a.name; $('card-go').hidden = false; $('card-go').textContent = `Follow ${a.name}`; $('card').hidden = false; refreshCard(); }
function openSanta() { selected = santa; shownPlace = null; sheets.forEach(s => { $(s).hidden = true; }); $('card-title').textContent = 'Santa Claus'; $('card-text').textContent = 'Nine reindeer, one sleigh, and a present dropped with every other call.'; $('card-more').textContent = ''; $('card-go').hidden = false; $('card-go').textContent = 'Fly with Santa'; $('card').hidden = false; }
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0];
function refreshCard() {
  if ($('card').hidden) return; if (selected === 'family') { const F = crowd.family, d = crowd.describe(F[0]).replace(/^is /, ''); $('card-text').textContent = `${listOf(F.map(a => a.name))}: ${d}.`; const got = [...new Set(F.flatMap(a => a.items))]; $('card-more').textContent = got.length ? `Bought ${listOf(got.slice(-4))}.` : ''; return; }
  if (selected && selected !== santa) { if (!crowd.all.includes(selected)) { $('card').hidden = true; return; } const d = crowd.describe(selected); $('card-text').textContent = `${selected.name} ${d}.`; $('card-more').textContent = selected.items.length ? `Bought ${listOf([...new Set(selected.items)])}.` : ''; }
  if (shownPlace) { const d = VIEWS[shownPlace].dest; $('card-more').textContent = d ? (n => n ? `${n} ${n === 1 ? 'visitor' : 'visitors'} here now` : 'Quiet for a moment')(crowd.countAt(d)) : ''; }
}
$('place-list').innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button data-k="${k}">${v.label}<small></small></button>`).join('');
$('place-list').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { go(k); openPlace(k); } };
$('b-places').onclick = () => toggle('places'); $('b-settings').onclick = () => toggle('settings'); $('b-card').onclick = () => { toggle('sendcard'); showLink(); };
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => { $(b.dataset.close).hidden = true; if (b.dataset.close === 'card') { selected = shownPlace = null; if (view.mode === 'person' || view.mode === 'family') mode('free'); } }; });
const flySanta = () => { if (view.mode === 'santa') { go('overview'); $('card').hidden = true; } else { mode('santa'); view.fresh = true; toggle('', false); $('card').hidden = true; call(now); } };
$('b-santa').onclick = flySanta; $('b-tour').onclick = () => { if (view.mode === 'tour') { mode('free'); $('card').hidden = true; } else { mode('tour'); view.tour = 0; view.next = 0; toggle('', false); } };
$('card-go').onclick = () => { if (selected === 'family') { crowd.sendFamily('mission'); toast('Off to Santa’s sleigh', null, 3); } else if (selected === santa) flySanta(); else if (selected) { mode('person', selected); view.fresh = true; } };
let showEnd = 0; $('b-show').onclick = () => { if (bursts.queue.length < 20) bursts.show(now, 11); showEnd = now + 16; if (cam.position.y < 12 && view.mode === 'free') go('overview', 2); };
// the family
const findFamily = () => { mode('family'); view.fresh = true; openPerson(crowd.family[0]); $('card-title').textContent = 'There you are'; $('card-go').textContent = 'Take a sleigh photo'; selected = 'family'; refreshCard(); };
$('b-family').onclick = () => { sheets.forEach(s => { $(s).hidden = true; }); findFamily(); };
for (const f of ['dad', 'mum', 'girl', 'boy']) $('n-' + f).oninput = e => { set[f] = e.target.value.trim().slice(0, 16); crowd.family.find(a => a.fam === f).name = set[f] || e.target.placeholder; tagText(); save(); };
const tags = crowd.family.map(() => $('tags').appendChild(document.createElement('span'))), tagText = () => crowd.family.forEach((a, i) => { tags[i].textContent = a.name; }); tagText();
function placeTags() { crowd.family.forEach((a, i) => { V.set(a.x, a.y + 2.55 * a.s + (a.pose === 'pose' || a.pose === 'sit' ? -.62 * a.s : 0), a.z); const d = V.distanceTo(cam.position), far = d > (view.mode === 'family' ? 60 : 34); V.project(cam); const x = (V.x * .5 + .5) * innerWidth, y = (-V.y * .5 + .5) * innerHeight, off = far || V.z > 1 || x < 0 || x > innerWidth || y < 60 || y > innerHeight - 90; tags[i].hidden = off; if (!off) tags[i].style.transform = `translate(${(x - tags[i].offsetWidth * (i === 3 && a.pose === 'pose' ? .1 : .5)).toFixed(1)}px,${(y - 24).toFixed(1)}px)`; }); }
// short notices, with an optional place to look
let toastEnd = 0; function toast(text, act, secs = 6) { const [s, b] = $('toast').children; s.textContent = text; b.hidden = !act; b.onclick = () => { $('toast').hidden = true; act(); }; $('toast').hidden = false; toastEnd = now + secs; }
// greeting cards
const readCard = () => ({ to: $('c-to').value, from: $('c-from').value, msg: $('c-msg').value }), showLink = () => { $('c-link').textContent = cards.link(readCard()); $('c-note').textContent = cards.onSite() ? 'The names travel inside the link itself. Nothing is stored online.' : 'This is a preview. The link opens once the village is live on GitHub Pages.'; }; for (const k of ['c-to', 'c-from', 'c-msg']) $(k).oninput = showLink;
$('c-copy').onclick = async () => { showLink(); try { await navigator.clipboard.writeText($('c-link').textContent); $('c-copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('c-link')); $('c-copy').textContent = 'Select and copy'; } setTimeout(() => { $('c-copy').textContent = 'Copy link'; }, 2200); };
function openCard(c) { card = c; $('hello').textContent = c?.to ? `Merry Christmas, ${c.to}` : 'Merry Christmas'; $('hello-text').textContent = c?.msg || 'from the Supertrees at Gardens by the Bay, Singapore'; $('hello-from').hidden = !c?.from; $('hello-from').textContent = c?.from ? `With love from ${c.from}` : ''; }
$('c-try').onclick = () => { openCard(cards.decode(cards.encode(readCard()))); toggle('', false); document.body.classList.add('intro'); }; openCard(cards.decode(location.hash)); addEventListener('hashchange', () => { const c = cards.decode(location.hash); if (c) { openCard(c); document.body.classList.add('intro'); } });
// countdown
let target = clock.next(), finale = 0; function celebrate(text, year) { $('banner').textContent = text; $('banner').hidden = false; finale = now + 45; showEnd = now + 50; for (let i = 0; i < 6; i++) bursts.show(now + i * 6.5, 14); call(now, year ? ['newyear', `Ho ho ho! ${text}`] : ['merry', 'Ho ho ho! Merry Christmas!']); if (cam.position.y < 12 || view.mode !== 'free') go('overview', 2.4); }
function countdown() { const left = target.when - Date.now(); if (left <= 0) { if (left > -9e4) celebrate(target.cheer, target.newYear); target = clock.next(); return; } $('count-to').textContent = target.newYear ? `To ${target.name} in Singapore` : `To ${target.name}`; $('count-time').textContent = clock.words(left); }
$('count').onclick = () => $('b-show').click(); $('s-year').onclick = () => { toggle('', false); const y = new Date(Date.now() + 288e5).getUTCFullYear() + 1; celebrate(`Happy New Year ${y}!`, true); };
$('s-check').onclick = async () => { $('s-result').textContent = 'Listening…'; const m = await sound.check(); $('s-result').textContent = m; $('b-sound').setAttribute('aria-pressed', sound.on); };
for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => sound.wake(), { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) sound.wake(); });
const setSound = async on => { $('b-sound').setAttribute('aria-pressed', on); await sound.set(on); }; $('b-sound').onclick = () => setSound(!sound.on);
for (const k of ['crowd', 'snow', 'night']) $(k).oninput = e => { set[k] = +e.target.value; applyScene(); if (k === 'crowd') crowd.resize(set.crowd); save(); }; $('glow').onchange = e => { set.glow = e.target.checked; auto = false; save(); };
$('reset').onclick = () => { Object.assign(set, DEFAULTS); crowd.resize(set.crowd); applyScene(); tagText(); save(); };
addEventListener('keydown', e => { if (e.target.matches('input') || e.metaKey || e.ctrlKey || document.body.classList.contains('intro')) return; const f = { s: () => flySanta(), t: () => $('b-tour').click(), f: () => $('b-show').click(), m: () => $('b-sound').click(), p: () => $('b-places').click(), u: () => findFamily(), c: () => $('b-card').click(), r: () => go('overview'), Escape: () => { toggle('', false); $('card').hidden = true; } }[e.key]; if (f) f(); });
// a tap (not a drag) picks the nearest visitor or Santa on screen
let down = null; gl.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
gl.domElement.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || performance.now() - down[2] > 500) return; const hit = (x, y, z) => { V.set(x, y, z).project(cam); return V.z > 1 ? 1e9 : Math.hypot((V.x * .5 + .5) * innerWidth - e.clientX, (-V.y * .5 + .5) * innerHeight - e.clientY); };
  const ds = cam.position.distanceTo(santa.pos); if (hit(santa.pos.x, santa.pos.y + 2.5, santa.pos.z) < clamp(5000 / ds, 34, 130)) { call(now); openSanta(); return; }
  let best = null, bd = 1e9; for (const a of crowd.all) { const far = cam.position.distanceTo(W.set(a.x, a.y + 1.1, a.z)); if (far > 110) continue; const d = hit(a.x, a.y + 1.1, a.z); if (d < clamp(900 / far, 16, 90) && d + far * .4 < bd) { bd = d + far * .4; best = a; } } if (best) openPerson(best); else { $('card').hidden = true; selected = shownPlace = null; toggle('', false); } });

// ---------- loop ----------
const EYE = new THREE.Matrix4(), FR = new THREE.Frustum(); let raided = false, last = performance.now(), slow = 0, auto = true, hud = 0, show = 0, autoShow = 38, frames = 0;
function resize() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.fov = w < h ? 58 : 48; cam.updateProjectionMatrix(); gl.setPixelRatio(ratio); gl.setSize(w, h, false); comp.setPixelRatio(ratio); comp.setSize(w, h); bloom.setSize(w * ratio / 2, h * ratio / 2); bulbScale.value = h * ratio / (2 * Math.tan(cam.fov * Math.PI / 360)); }
addEventListener('resize', resize); resize();
function step(dt) {
  now += dt; const t = now; bulbTime.value = t; sky.t.value = t; crowd.update(dt); animate(t); EYE.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); people.update(t, dt, FR.setFromProjectionMatrix(EYE)); santa.update(t, dt); gifts.update(t, dt, p => { bursts.sparkle(p[0], 1.2, p[1], 34); sound.play('sparkle', 'fx', .4); });
  for (const e of crowd.events) { bursts.sparkle(e.x, 2.4, e.z, 14); const d = cam.position.distanceTo(W.set(e.x, 1, e.z)); if (d < 45) sound.play('ding', 'fx', .5 * (1 - d / 45)); } crowd.events.length = 0;
  if (t > autoShow) { bursts.show(t, 6); showEnd = Math.max(showEnd, t + 11); autoShow = t + 75; } bursts.update(t, dt, () => sound.play('firework', 'fx', .35 + Math.random() * .25, .8 + Math.random() * .4));
  if (finale && t > finale) { finale = 0; $('banner').hidden = true; } if (toastEnd && t > toastEnd) { toastEnd = 0; $('toast').hidden = true; }
  const raid = otters.phase === 'raid' || otters.phase === 'grab'; if (raid && !raided && !document.body.classList.contains('intro')) toast('Otters are after the satay!', () => { mode('free'); $('card').hidden = true; flyTo(new THREE.Vector3(6.2, 2.6, 61.5), new THREE.Vector3(12, 1, 56.4), 1.6); }, 9); raided = raid;
  guests.update(t); jet.update(t); song.update(sound.songTime() ?? t % song.length, dt);
  show += ((t < showEnd ? 1 : 0) - show) * Math.min(1, dt * 1.6); bulbShow.value = show; trees.update(t, show, song.pulse); light.lamps.value.setScalar(LAMPS * (1 + song.beat * .1 + show * song.beat * .25)); if (t > nextCall) call(t);
  moveCamera(dt, t); snow.update(t, cam.position, ctl.target); placeBubble(t); placeTags(); V.copy(santa.pos).project(cam); sound.place(cam.position.distanceTo(santa.pos), V.z > 1 ? 0 : clamp(V.x, -1, 1), clamp(1 - cam.position.y / 60, 0, 1), cam.position.distanceTo(W.set(lion.x, 1, lion.z)));
  if ((hud -= dt) < 0) { hud = .4; $('stats').textContent = `${crowd.all.length} visitors${phone ? '\n' : ', '}${crowd.bought} treats bought`; refreshCard(); countdown(); if (!$('places').hidden) document.querySelectorAll('#place-list button').forEach(b => { const d = VIEWS[b.dataset.k].dest; b.lastChild.textContent = d ? `${crowd.countAt(d)} here now` : ''; }); }
}
const render = () => { if (set.glow) comp.render(); else gl.render(scene, cam); };
function frame(ms) {
  requestAnimationFrame(frame); if (window.__hold) return; const real = (ms - last) / 1000; last = ms; if (document.hidden) return; step(clamp(real, 0, .1)); render(); frames++;
  if (auto && frames > 40 && real < .5) { slow = slow * .97 + (real > .03 ? 1 : 0) * .03; if (slow > .75) { slow = .2; if (ratio > 1.05) { ratio = Math.max(1, ratio - .3); resize(); } else if (set.glow) { set.glow = false; applyScene(); } else auto = false; } }   // steps quality down on slower devices, for this visit only
}
// opening shot: slow orbit until someone comes in
{ const [p, a] = spot('overview'); cam.position.copy(p).multiplyScalar(1.12); ctl.target.copy(a); ctl.autoRotate = !still; }
step(.016); render(); requestAnimationFrame(t => { last = t; frame(t); });
const enter = withSound => { document.body.classList.remove('intro'); if (withSound) setSound(true).then(() => toast(sound.failed.length > 6 ? 'Sound did not load. Try Sound check under Scene.' : 'Sound is on. Hear nothing? Open Scene, then Sound check.', null, 7)); nextCall = now + (withSound ? 2.2 : 1); line = 1; ctl.autoRotate = false; flyTo(...spot('overview'), 3); setTimeout(() => { if (view.mode === 'free' && !view.fly) ctl.autoRotate = !still; }, 3300); };
$('enter').disabled = false; $('enter').textContent = 'Enter the village'; $('quiet').hidden = false; $('enter').onclick = () => enter(true); $('quiet').onclick = () => enter(false);
window.__village = { guests, song, clock, cards, celebrate, countdown, findFamily, otters, lion, set target(v) { target = v; }, scene, cam, ctl, crowd, santa, gl, set, step, render, go, call, sound, view, VIEWS, spot, bursts, resize, get now() { return now; } };
