import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const canvas = $('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e14);
scene.fog = new THREE.Fog(0x0b0e14, 28, 70);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x202018, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(6, 14, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
scene.add(sun);
const flash = new THREE.PointLight(0xffd9a0, 0, 20);
flash.position.set(0, 1.2, 0);
scene.add(flash);

/* ---------- floor ---------- */
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), mat(0x3a4150, { roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const grid = new THREE.GridHelper(80, 40, 0x596275, 0x485063);
grid.position.y = 0.002;
scene.add(grid);

/* ---------- cracks ---------- */
const crackCanvas = document.createElement('canvas');
crackCanvas.width = crackCanvas.height = 1024;
const cx = crackCanvas.getContext('2d');
const crackTex = new THREE.CanvasTexture(crackCanvas);
const cracks = new THREE.Mesh(new THREE.PlaneGeometry(16, 16),
  new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false }));
cracks.rotation.x = -Math.PI / 2;
cracks.position.y = 0.01;
scene.add(cracks);
let crackLines = [];

function makeCracks(power) {
  crackLines = [];
  const walk = (x, y, a, len, w) => {
    const pts = [[x, y]];
    for (let d = 0; d < len; d += 22) {
      a += (Math.random() - 0.5) * 0.8;
      x += Math.cos(a) * 22; y += Math.sin(a) * 22;
      pts.push([x, y]);
      if (w > 3 && Math.random() < 0.16) walk(x, y, a + (Math.random() < 0.5 ? -1 : 1), (len - d) * 0.5, w * 0.5);
    }
    crackLines.push({ pts, w });
  };
  const n = Math.round(7 + power * 8);
  for (let i = 0; i < n; i++) walk(512, 512, i / n * Math.PI * 2 + Math.random() * 0.4, 130 + power * 340 * (0.5 + Math.random() * 0.5), 4 + power * 7);
}

function drawCracks(k) {
  cx.clearRect(0, 0, 1024, 1024);
  cx.strokeStyle = '#05070a';
  cx.lineCap = 'round';
  const reach = k * 520;
  for (const { pts, w } of crackLines) {
    for (let i = 1; i < pts.length; i++) {
      if (Math.hypot(pts[i][0] - 512, pts[i][1] - 512) > reach) break;
      cx.lineWidth = Math.max(1, w * (1 - i / pts.length));
      cx.beginPath();
      cx.moveTo(...pts[i - 1]);
      cx.lineTo(...pts[i]);
      cx.stroke();
    }
  }
  crackTex.needsUpdate = true;
}

/* ---------- phone (original design) ---------- */
function roundedBox(w, h, d, r, material) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bevel = Math.min(d * 0.25, 0.1);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
  g.center();
  const m = new THREE.Mesh(g, material);
  m.castShadow = true;
  return m;
}

function label(text, w, h, { bg = null, fg = '#111', size = 70 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = Math.round(256 * h / w);
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.fillStyle = fg;
  g.font = `bold ${size}px monospace`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('\n');
  lines.forEach((l, i) => g.fillText(l, 128, c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.2));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  return { mesh: m, tex };
}

const phone = new THREE.Group();
const W = 1.7, H = 3.9, D = 0.7;
phone.add(roundedBox(W, H, D, 0.45, mat(0x24406b, { metalness: 0.25, roughness: 0.4 })));
const front = D / 2;
const bezel = roundedBox(1.42, 1.45, 0.08, 0.2, mat(0xb9c2cf, { metalness: 0.6, roughness: 0.35 }));
bezel.position.set(0, 0.8, front);
phone.add(bezel);
const lcd = (text) => label(text, 1.18, 1.1, { bg: '#a8c66c', fg: '#1d2b12', size: 52 });
const screens = { ready: lcd('12:00\n\nREADY'), fall: lcd('!!!\n\nFALLING'), ok: lcd(':)\n\nSTILL OK') };
for (const s of Object.values(screens)) { s.mesh.position.set(0, 0.8, front + 0.05); phone.add(s.mesh); }
const showScreen = name => { for (const k in screens) screens[k].mesh.visible = k === name; };
for (let i = 0; i < 5; i++) {
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.05), mat(0x07090d));
  slot.position.set((i - 2) * 0.13, 1.7, front);
  phone.add(slot);
}
const keyMat = mat(0xdde3ea);
function key(x, y, w, h, text) {
  const k = roundedBox(w, h, 0.14, Math.min(w, h) * 0.45, keyMat);
  k.position.set(x, y, front);
  const t = label(text, w * 0.9, h * 0.9, { size: text.length > 1 ? 90 : 120 }).mesh;
  t.position.set(x, y, front + 0.08);
  phone.add(k, t);
}
key(-0.45, -0.18, 0.4, 0.22, 'OK');
key(0.45, -0.18, 0.4, 0.22, 'C');
key(0, -0.2, 0.3, 0.3, '↕');
['1','2','3','4','5','6','7','8','9','*','0','#'].forEach((c, i) =>
  key((i % 3 - 1) * 0.48, -0.6 - Math.floor(i / 3) * 0.31, 0.38, 0.23, c));
scene.add(phone);

/* lowest point of the rotated body, so it never sinks into the floor */
const rotM = new THREE.Matrix4();
function clearance() {
  const e = rotM.makeRotationFromEuler(phone.rotation).elements;
  return Math.abs(e[1]) * W / 2 + Math.abs(e[5]) * H / 2 + Math.abs(e[9]) * (D / 2 + 0.08);
}

/* ---------- impact effects ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const debrisGeo = new THREE.DodecahedronGeometry(0.16, 0);
const debris = Array.from({ length: 90 }, () => {
  const m = new THREE.Mesh(debrisGeo, mat(0x6b7385, { flatShading: true }));
  m.castShadow = true; m.visible = false;
  m.userData.v = new THREE.Vector3();
  scene.add(m);
  return m;
});
const slabs = Array.from({ length: 16 }, () => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 0.7), mat(0x485063));
  m.castShadow = m.receiveShadow = true; m.visible = false;
  scene.add(m);
  return m;
});
const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64),
  new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.05;
scene.add(ring);

function burst(power) {
  makeCracks(power);
  const count = Math.round(25 + power * 65);
  debris.forEach((m, i) => {
    m.visible = i < count;
    const a = rnd(0, Math.PI * 2), r = rnd(0.6, 1.8), s = rnd(2, 4 + power * 7);
    m.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r);
    m.userData.v.set(Math.cos(a) * s, rnd(2, 4 + power * 8), Math.sin(a) * s);
    m.scale.setScalar(rnd(0.3, 0.6 + power));
  });
  slabs.forEach((m, i) => {
    const a = i / slabs.length * Math.PI * 2 + rnd(-0.1, 0.1), r = 2.2 + power + rnd(-0.2, 0.2);
    m.visible = true;
    m.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r);
    m.rotation.set(0, -a - Math.PI / 2, 0);
    m.userData = { lift: power * rnd(0.3, 0.7), tilt: rnd(0.25, 0.6) * power, yaw: m.rotation.y };
    m.scale.set(0.5 + power * 0.6, 1, 0.5 + power * 0.5);
  });
}

/* ---------- sound ---------- */
let audio;
function thud(power) {
  if (!audio || !$('sound').checked) return;
  const t = audio.currentTime;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(30, t + 0.4);
  g.gain.setValueAtTime(0.3 + power * 0.6, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + 0.5);
}

/* ---------- animation ---------- */
const G = 18;
let height, fallTime, t, hit, power, spin;
function reset() {
  height = +$('height').value;
  power = (height - 4) / 26;
  fallTime = Math.sqrt(2 * height / G);
  t = -0.35; hit = false;
  spin = { x: rnd(4, 7), y: rnd(-2.5, 2.5), z: rnd(2, 4) * (Math.random() < 0.5 ? -1 : 1) };
  debris.forEach(m => m.visible = false);
  slabs.forEach(m => m.visible = false);
  ring.visible = false;
  crackLines = []; drawCracks(0);
  showScreen('fall');
  $('readout').textContent = 'Falling…';
}

function pose(time) {
  const p = Math.min(Math.max(time / fallTime, 0), 1);
  const left = 1 - p;
  phone.rotation.set(-Math.PI / 2 + spin.x * left, spin.y * left, 0.5 + spin.z * left);
  let y = height - 0.5 * G * Math.max(time, 0) ** 2;
  if (time >= fallTime) {
    // two damped bounces after the hit
    let s = time - fallTime, v = 3 + power * 5;
    y = 0;
    for (let i = 0; i < 3; i++) {
      const dur = 2 * v / G;
      if (s < dur) { y = v * s - 0.5 * G * s * s; phone.rotation.x += Math.sin(s / dur * Math.PI) * 0.5 / (i + 1) ** 2; break; }
      s -= dur; v *= 0.4;
    }
  }
  phone.position.set(0, Math.max(y, 0) + clearance(), 0);
}

let yaw = 0.5, pitch = 0.6, drag = null;
canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  yaw -= (e.clientX - drag[0]) * 0.008;
  pitch = Math.min(1.35, Math.max(0.1, pitch + (e.clientY - drag[1]) * 0.005));
  drag = [e.clientX, e.clientY];
});
canvas.addEventListener('pointerup', () => drag = null);
canvas.addEventListener('pointercancel', () => drag = null);

$('height').addEventListener('input', () => $('heightOut').textContent = $('height').value + ' m');
$('drop').addEventListener('click', () => {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  reset();
});

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
reset();

const look = new THREE.Vector3(0, 1, 0);
let last = performance.now();
renderer.setAnimationLoop(now => {
  const real = Math.min((now - last) / 1000, 0.05);
  last = now;
  const dt = real * ($('slow').checked ? 0.2 : 1);
  t += dt;
  pose(t);
  const since = t - fallTime;

  if (since >= 0 && !hit) {
    hit = true;
    burst(power);
    thud(power);
    showScreen('ok');
    const speed = Math.round(G * fallTime * 3.6);
    $('readout').textContent = `Impact at ${speed} km/h · Floor cracked · Phone fine`;
  }
  if (hit) {
    drawCracks(Math.min(since / 0.25, 1));
    for (const m of debris) {
      if (!m.visible) continue;
      const v = m.userData.v;
      v.y -= G * dt;
      m.position.addScaledVector(v, dt);
      if (m.position.y < 0.1) { m.position.y = 0.1; v.y *= -0.35; v.x *= 0.82; v.z *= 0.82; }
      else { m.rotation.x += v.z * dt; m.rotation.z -= v.x * dt; }
    }
    const rise = Math.min(since / 0.18, 1);
    for (const m of slabs) {
      m.position.y = -0.2 + rise * (0.2 + m.userData.lift * 0.5);
      m.rotation.set(rise * m.userData.tilt, m.userData.yaw, 0, 'YXZ');
    }
    ring.visible = since < 0.7;
    ring.scale.setScalar(1 + since * (10 + power * 16));
    ring.material.opacity = Math.max(0, 1 - since / 0.7);
  }
  flash.intensity = hit ? Math.max(0, 1 - since * 4) * 60 * (0.3 + power) : 0;

  // camera follows the fall, then shakes on impact
  const targetY = hit ? 0.8 : Math.max(phone.position.y * 0.8, 1);
  look.y += (targetY - look.y) * Math.min(1, real * 8);
  const dist = 13 * Math.max(1, 0.85 / camera.aspect);
  camera.position.set(
    Math.sin(yaw) * Math.cos(pitch) * dist,
    look.y + Math.sin(pitch) * dist,
    Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(look);
  if (hit && !calm && since < 0.5) {
    const a = (1 - since / 0.5) ** 2 * (0.15 + power * 0.55);
    camera.position.x += rnd(-a, a);
    camera.position.y += rnd(-a, a);
  }
  renderer.render(scene, camera);
});
