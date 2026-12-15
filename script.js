import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xc9566b, 45, 130);
const sky = document.createElement('canvas');
sky.width = 2; sky.height = 256;
const sg = sky.getContext('2d');
const grad = sg.createLinearGradient(0, 0, 0, 256);
grad.addColorStop(0, '#1b1033'); grad.addColorStop(0.55, '#7a3468'); grad.addColorStop(1, '#ffa45c');
sg.fillStyle = grad; sg.fillRect(0, 0, 2, 256);
scene.background = new THREE.CanvasTexture(sky);
scene.background.colorSpace = THREE.SRGBColorSpace;
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
scene.add(new THREE.HemisphereLight(0xffe0c4, 0x2a1a4a, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(4, 8, 10);
scene.add(sun);

const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.55, ...extra });
const glow = color => new THREE.MeshBasicMaterial({ color });
function part(group, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  group.add(m);
  return m;
}
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
const cyl = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);
const ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const SIDE = Math.PI / 2;

/* ---------- landscape ---------- */
const scenery = [];
function addScenery(count, speed, make) {
  for (let i = 0; i < count; i++) {
    const m = make();
    m.position.x = -55 + i * 110 / count + rnd(-2, 2);
    scene.add(m);
    scenery.push({ m, speed });
  }
}
for (const [z, y, color, speed, h] of [[-45, -17, 0x4a2560, 2, 17], [-22, -16, 0x2d1747, 4.5, 11]]) {
  addScenery(14, speed, () => {
    const height = rnd(h * 0.6, h);
    const m = new THREE.Mesh(cone(rnd(6, 10), height, 5), mat(color));
    m.position.set(0, y + height / 2, z);
    return m;
  });
}
addScenery(12, 7, () => {
  const g = new THREE.Group();
  const c = mat(0xffd6cf, { transparent: true, opacity: 0.45 });
  for (let i = 0; i < 4; i++) part(g, ball(rnd(0.8, 1.6), 1), c, i * 1.3, rnd(-0.3, 0.3)).scale.y = 0.55;
  g.position.set(0, rnd(-6, 10), rnd(-18, -7));
  return g;
});

/* ---------- models ---------- */
function makePlane() {
  const g = new THREE.Group();
  const body = mat(0xf2f4f8), red = mat(0xe8443f);
  part(g, cyl(0.45, 0.28, 2.4), body, 0, 0, 0, 0, 0, -SIDE);
  part(g, cone(0.45, 0.8, 10), red, 1.6, 0, 0, 0, 0, -SIDE);
  part(g, box(0.8, 0.12, 3.4), red, 0.1, -0.05, 0);
  part(g, box(0.45, 0.1, 1.4), red, -1.05, 0.05, 0);
  part(g, box(0.55, 0.8, 0.1), red, -1.05, 0.45, 0);
  part(g, ball(0.33, 1), mat(0x58c7f3, { metalness: 0.4 }), 0.35, 0.38, 0).scale.x = 1.6;
  g.userData.prop = part(g, box(0.06, 1.5, 0.14), mat(0x222233), 2.05, 0, 0);
  return g;
}
function makeDrone() {
  const g = new THREE.Group();
  part(g, ball(0.6), mat(0x6de3a5));
  part(g, ball(0.25, 1), glow(0xff3355), -0.5, 0, 0.2);
  part(g, new THREE.TorusGeometry(0.85, 0.09, 6, 18), mat(0x2d6b55), 0, 0, 0, SIDE * 0.7);
  return g;
}
function makeJet() {
  const g = new THREE.Group();
  const m = mat(0x8b5cf6);
  part(g, cone(0.45, 2.2, 6), m, 0, 0, 0, 0, 0, SIDE);
  part(g, box(0.7, 0.1, 2.4), mat(0x5b32b8), 0.45);
  part(g, box(0.5, 0.75, 0.1), m, 0.8, 0.35);
  part(g, ball(0.2), glow(0xffc14d), 1.2);
  return g;
}
function makeGunship() {
  const g = new THREE.Group();
  part(g, box(2.2, 1.1, 1.2), mat(0x596079));
  part(g, box(1, 0.5, 0.9), mat(0x3d4256), 0.2, 0.75);
  part(g, cyl(0.16, 0.16, 1.1), mat(0x23263a), -1.5, -0.15, 0, 0, 0, SIDE);
  part(g, box(0.9, 0.12, 2.8), mat(0xd9554a), 0.4, -0.2);
  part(g, ball(0.28, 1), glow(0xff3355), -0.85, 0.2, 0.65);
  return g;
}
function makeBoss() {
  const g = new THREE.Group();
  const hull = mat(0x7d2442), dark = mat(0x35182f);
  part(g, ball(2.3, 1), hull).scale.set(1.35, 0.85, 0.8);
  part(g, cone(1.1, 2.6, 6), dark, -3.2, 0, 0, 0, 0, SIDE);
  part(g, box(2, 0.4, 5), dark, 0.6, 0, 0);
  for (const y of [-1.8, 1.8]) {
    part(g, box(2.4, 0.7, 1), dark, -0.3, y);
    part(g, cyl(0.22, 0.22, 1.3), mat(0x23263a), -1.9, y, 0, 0, 0, SIDE);
  }
  g.userData.core = part(g, ball(0.75, 1), glow(0xffd166), -1.7, 0, 1.5);
  return g;
}

const player = makePlane();
scene.add(player);

/* ---------- shots, pickups, particles ---------- */
const shotGeo = box(0.8, 0.14, 0.14), shotMat = glow(0xfff27a);
const foeGeo = ball(0.24, 1), foeMat = glow(0xff4d8d);
const bitGeo = box(0.22, 0.22, 0.22);
const bitMats = [0xffd166, 0xff7a3d, 0xffffff, 0xff4d6d].map(glow);
let shots = [], foeShots = [], enemies = [], pickups = [], bits = [], boss = null;

function spawn(list, mesh, x, y, data) {
  mesh.position.set(x, y, 0);
  scene.add(mesh);
  list.push({ m: mesh, ...data });
}
const drop = o => { scene.remove(o.m); o.dead = true; };
function explode(pos, n = 16, size = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), s = rnd(3, 12) * size;
    spawn(bits, new THREE.Mesh(bitGeo, bitMats[i % 4]), pos.x, pos.y,
      { vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.3, 0.8) });
  }
}
const PICK = { heal: 0x4ade80, spread: 0x38bdf8, bomb: 0xfb923c };
function makePickup(x, y, kind) {
  const g = new THREE.Group();
  part(g, ball(0.45), mat(PICK[kind], { emissive: PICK[kind], emissiveIntensity: 0.6 }));
  part(g, new THREE.TorusGeometry(0.75, 0.06, 6, 24), glow(0xffffff));
  spawn(pickups, g, x, y, { kind });
}

/* ---------- sound ---------- */
let audio, muted = false;
function beep(from, to, time, type = 'square', vol = 0.05) {
  if (!audio || muted) return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + time);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + time);
}

/* ---------- game state ---------- */
const TYPES = {
  drone: { make: makeDrone, hp: 1, speed: 7, r: 0.8, score: 100 },
  jet: { make: makeJet, hp: 2, speed: 12, r: 0.8, score: 200 },
  gunship: { make: makeGunship, hp: 6, speed: 4, r: 1.3, score: 500 }
};
let state = 'menu', score, level, hp, bombs, spread, kills, safe, cool, spawnIn, shake = 0, bannerTime = 0;
let best = 0;
try { best = +localStorage.getItem('skybreaker-best') || 0; } catch {}
$('best').textContent = best;
let halfW = 16, halfH = 9;

function hud() {
  $('score').textContent = score;
  $('level').textContent = level;
  $('hp').textContent = '♥'.repeat(Math.max(hp, 0));
  $('bombs').textContent = bombs;
}
function banner(text, time = 1.6) { $('banner').textContent = text; bannerTime = time; }
function clearAll() {
  for (const list of [shots, foeShots, enemies, pickups, bits]) { list.forEach(drop); list.length = 0; }
  if (boss) { scene.remove(boss.m); boss = null; }
  $('bossbar').hidden = true;
}
function start() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  clearAll();
  score = 0; level = 1; hp = 5; bombs = 2; spread = 0; kills = 0; safe = 1.5; cool = 0; spawnIn = 1;
  player.position.set(-halfW * 0.6, 0, 0);
  target = null;
  state = 'play';
  $('menu').hidden = true;
  $('pause').textContent = 'Pause';
  $('start').blur();
  hud();
  banner('LEVEL 1');
}
function gameOver() {
  state = 'over';
  explode(player.position, 50, 1.4);
  player.visible = false;
  if (score > best) { best = score; try { localStorage.setItem('skybreaker-best', best); } catch {} }
  $('best').textContent = best;
  $('message').textContent = `Shot down on level ${level} with ${score} points.`;
  $('start').textContent = 'Fly again';
  setTimeout(() => { if (state === 'over') $('menu').hidden = false; }, 900);
}
function hurt() {
  if (safe > 0 || state !== 'play') return;
  hp--; safe = 1.6; spread = 0; shake = 0.4;
  beep(200, 40, 0.35, 'sawtooth', 0.15);
  explode(player.position, 12);
  hud();
  if (hp <= 0) gameOver();
}
function kill(e) {
  explode(e.m.position, 18);
  beep(160, 40, 0.2, 'sawtooth', 0.08);
  score += e.score; kills++;
  if (Math.random() < 0.14 || e.kind === 'gunship') {
    const kinds = Object.keys(PICK);
    makePickup(e.m.position.x, e.m.position.y, kinds[Math.floor(Math.random() * 3)]);
  }
  drop(e);
  hud();
}
function hitBoss(damage) {
  boss.hp -= damage;
  $('bossfill').style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
  if (boss.hp > 0) return;
  for (let i = 0; i < 6; i++) explode({ x: boss.m.position.x + rnd(-2, 2), y: boss.m.position.y + rnd(-2, 2) }, 20, 1.3);
  beep(300, 30, 0.9, 'sawtooth', 0.2);
  score += 2000 * level; shake = 0.8;
  scene.remove(boss.m); boss = null;
  $('bossbar').hidden = true;
  level++; kills = 0; spawnIn = 2.5; bombs++;
  hp = Math.min(5, hp + 2);
  hud();
  banner(`LEVEL ${level}`, 2.2);
}
function useBomb() {
  if (state !== 'play' || bombs <= 0) return;
  bombs--; shake = 0.6; safe = Math.max(safe, 0.6);
  beep(500, 30, 0.7, 'sawtooth', 0.2);
  enemies.forEach(e => { if (!e.dead) kill(e); });
  foeShots.forEach(drop);
  if (boss && !boss.entering) hitBoss(20);
  hud();
}

/* ---------- input ---------- */
const keys = new Set();
let target = null, touch = null;
function togglePause() {
  if (state === 'play') { state = 'paused'; $('pause').textContent = 'Resume'; banner('PAUSED', 1e9); }
  else if (state === 'paused') { state = 'play'; $('pause').textContent = 'Pause'; banner('', 0); }
}
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === 'KeyB') useBomb();
  if (e.code === 'KeyP') togglePause();
  if (e.code === 'Enter' && !$('menu').hidden) { e.preventDefault(); start(); }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (state === 'play') togglePause(); });
const canvas = $('scene');
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', e => {
  if (!touch || e.pointerId !== touch.id || state !== 'play') return;
  const k = 2 * halfH / canvas.clientHeight * 1.3;
  target ??= { x: player.position.x, y: player.position.y };
  target.x = clamp(target.x + (e.clientX - touch.x) * k, -halfW + 2, halfW - 2);
  target.y = clamp(target.y - (e.clientY - touch.y) * k, -8, 8);
  touch.x = e.clientX; touch.y = e.clientY;
});
const release = e => { if (touch?.id === e.pointerId) { touch = null; target = null; } };
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
$('start').addEventListener('click', start);
$('bomb').addEventListener('click', e => { useBomb(); e.currentTarget.blur(); });
$('pause').addEventListener('click', e => { togglePause(); e.currentTarget.blur(); });
$('mute').addEventListener('click', e => {
  muted = !muted;
  e.currentTarget.textContent = muted ? 'Sound off' : 'Sound on';
  e.currentTarget.blur();
});

/* ---------- update ---------- */
const hit = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;

function fire() {
  const angles = spread > 0 ? [-0.18, 0, 0.18] : [0];
  for (const a of angles) {
    const m = new THREE.Mesh(shotGeo, shotMat);
    m.rotation.z = a;
    spawn(shots, m, player.position.x + 2, player.position.y, { vx: Math.cos(a) * 34, vy: Math.sin(a) * 34 });
  }
  beep(900, 300, 0.08, 'square', 0.025);
}
function foeFire(from, angle, speed) {
  spawn(foeShots, new THREE.Mesh(foeGeo, foeMat), from.x, from.y,
    { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed });
}
const aim = from => Math.atan2(player.position.y - from.y, player.position.x - from.x);

function spawnEnemy() {
  const roll = Math.random();
  const kind = level > 1 && roll < 0.15 || roll < 0.08 ? 'gunship' : roll < 0.4 ? 'jet' : 'drone';
  const t = TYPES[kind];
  const y = rnd(-7, 7);
  const count = kind === 'drone' ? 3 : 1;
  for (let i = 0; i < count; i++) {
    spawn(enemies, t.make(), halfW + 2 + i * 2.2, y, {
      kind, hp: t.hp, speed: t.speed + level * 0.6, r: t.r, score: t.score,
      baseY: y, phase: i * 0.8, fireIn: rnd(0.8, 2.5)
    });
  }
}

function update(dt) {
  safe -= dt; cool -= dt; spread -= dt;
  const p = player.position;
  let dx = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));
  let dy = (keys.has('ArrowUp') || keys.has('KeyW')) - (keys.has('ArrowDown') || keys.has('KeyS'));
  const oldY = p.y;
  if (target) { p.x += (target.x - p.x) * Math.min(1, dt * 18); p.y += (target.y - p.y) * Math.min(1, dt * 18); }
  p.x = clamp(p.x + dx * 14 * dt, -halfW + 2, halfW - 2);
  p.y = clamp(p.y + dy * 14 * dt, -8, 8);
  player.rotation.x = clamp((p.y - oldY) / (dt * 14) * 0.6, -0.6, 0.6);
  player.visible = safe <= 0 || Math.floor(safe * 12) % 2 === 0;
  if ((keys.has('Space') || touch) && cool <= 0) { fire(); cool = 0.16; }

  if (!boss) {
    spawnIn -= dt;
    if (kills >= 18 + level * 4) {
      boss = { m: makeBoss(), hp: 50 + level * 30, max: 50 + level * 30, entering: true, fireIn: 1.5, t: 0, volley: 0 };
      boss.m.position.set(halfW + 6, 0, 0);
      scene.add(boss.m);
      $('bossbar').hidden = false;
      $('bossfill').style.width = '100%';
      banner('WARNING: BOSS', 2);
    } else if (spawnIn <= 0) {
      spawnEnemy();
      spawnIn = Math.max(0.55, 1.4 - level * 0.12);
    }
  } else {
    const b = boss.m.position;
    boss.t += dt;
    if (boss.entering) {
      b.x -= 6 * dt;
      if (b.x <= halfW - 6) boss.entering = false;
    } else {
      b.y = Math.sin(boss.t * 0.9) * 5;
      boss.fireIn -= dt;
      if (boss.fireIn <= 0) {
        if (++boss.volley % 3 === 0) for (let i = -3; i <= 3; i++) foeFire(b, Math.PI + i * 0.2, 9 + level);
        else for (const y of [-1.8, 1.8]) foeFire({ x: b.x - 2.5, y: b.y + y }, aim({ x: b.x - 2.5, y: b.y + y }), 11 + level);
        boss.fireIn = Math.max(0.5, 1.2 - level * 0.1);
      }
    }
    boss.m.userData.core.scale.setScalar(1 + Math.sin(boss.t * 8) * 0.12);
    if (hit(p, b, 2.6)) hurt();
  }

  for (const s of shots) {
    s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt;
    const q = s.m.position;
    if (q.x > halfW + 2) { drop(s); continue; }
    const e = enemies.find(e => !e.dead && e.m.position.x < halfW + 1 && hit(q, e.m.position, e.r + 0.2));
    if (e) {
      drop(s);
      if (--e.hp <= 0) kill(e); else explode(q, 3, 0.4);
    } else if (boss && !boss.entering && hit(q, boss.m.position, 2.4)) {
      drop(s); explode(q, 3, 0.4); hitBoss(1);
    }
  }
  for (const e of enemies) {
    if (e.dead) continue;
    const q = e.m.position;
    q.x -= e.speed * dt;
    e.phase += dt;
    if (e.kind === 'drone') { q.y = e.baseY + Math.sin(e.phase * 3) * 1.6; e.m.rotation.y += dt * 3; }
    e.fireIn -= dt;
    if (e.kind !== 'drone' && e.fireIn <= 0 && q.x < halfW && q.x > p.x + 4) {
      foeFire(q, aim(q), 9 + level);
      e.fireIn = e.kind === 'gunship' ? 1.3 : 2.4;
    }
    if (hit(p, q, e.r + 0.7)) { hurt(); if (e.kind !== 'gunship' && !e.dead) kill(e); }
    if (q.x < -halfW - 3) drop(e);
  }
  for (const s of foeShots) {
    if (s.dead) continue;
    s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt;
    const q = s.m.position;
    if (hit(p, q, 0.65)) { drop(s); hurt(); }
    else if (Math.abs(q.x) > halfW + 4 || Math.abs(q.y) > 12) drop(s);
  }
  for (const u of pickups) {
    const q = u.m.position;
    q.x -= 4 * dt;
    u.m.rotation.y += dt * 2;
    if (hit(p, q, 1.5)) {
      if (u.kind === 'heal') { hp = Math.min(5, hp + 1); banner('+1 HEALTH', 1); }
      if (u.kind === 'spread') { spread = 10; banner('TRIPLE SHOT', 1); }
      if (u.kind === 'bomb') { bombs++; banner('+1 BOMB', 1); }
      beep(500, 1200, 0.2, 'triangle', 0.1);
      drop(u); hud();
    } else if (q.x < -halfW - 2) drop(u);
  }
}

/* ---------- loop ---------- */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  // always show at least 20 units of height and 28 of width
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(10, 14 / camera.aspect) / tan;
  halfH = dist * tan; halfW = halfH * camera.aspect;
  camera.position.set(0, 0, dist);
  camera.updateProjectionMatrix();
  scene.fog.near = dist + 12; scene.fog.far = dist + 100;
}
addEventListener('resize', resize);
resize();
player.position.set(-halfW * 0.5, 0, 0);

let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (state !== 'paused') {
    for (const s of scenery) {
      s.m.position.x -= s.speed * dt;
      if (s.m.position.x < -60) s.m.position.x += 120;
    }
    player.userData.prop.rotation.x += dt * 40;
    if (state === 'play') update(dt);
    for (const b of bits) {
      b.life -= dt;
      b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt;
      b.m.rotation.x += dt * 8;
      b.m.scale.setScalar(clamp(b.life * 2, 0, 1));
      if (b.life <= 0) drop(b);
    }
    shots = shots.filter(o => !o.dead);
    foeShots = foeShots.filter(o => !o.dead);
    enemies = enemies.filter(o => !o.dead);
    pickups = pickups.filter(o => !o.dead);
    bits = bits.filter(o => !o.dead);
    if (bannerTime > 0 && (bannerTime -= dt) <= 0) $('banner').textContent = '';
    shake = Math.max(0, shake - dt);
    camera.position.x = rnd(-shake, shake) * 0.6;
    camera.position.y = rnd(-shake, shake) * 0.6;
  }
  renderer.render(scene, camera);
});
