import * as T from './vendor/three.module.min.js';
import {
  scene,
  clock,
  offset,
  V,
  group,
  shadow,
  garden,
  scatter,
  texture,
  rand,
  pick,
  TAU,
  PI,
  sin,
  cos,
} from './reef.js';
import { octopus, pumpkin, crab, fish } from './friends.js';

import { coconut, avocado, kitten, sunflower, milkTea } from './treasures.js';

const canvas = document.querySelector('#sea'),
  message = document.querySelector('#status');
const hint = document.querySelector('#hint'),
  sound = document.querySelector('#sound'),
  pause = document.querySelector('#pause');
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
} catch (error) {
  message.textContent = 'This little reef needs WebGL. Please try a browser with graphics acceleration enabled.';
  throw error;
}
const camera = new T.PerspectiveCamera(39, 1, 0.15, 65);
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(2200000 / (w * h))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = 39 + Math.max(0, 1 - camera.aspect) * 34;
  camera.position.set(0, 5.54, 9.85);
  camera.lookAt(0, 1.39, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  renderer.render(scene, camera);
}
resize();
window.addEventListener('resize', resize);

const hero = octopus(),
  heroShade = shadow(scene, 2.92, 2.17);
scene.add(hero.root);
const wrap = (x, width) => x - width * Math.round(x / width);
const things = [],
  schools = [],
  patches = [],
  bubbles = [],
  sparks = [];
function place(kind, model, x, z, size = 1, radius = 1.86) {
  const root = group(scene);
  model.scale.setScalar(size);
  root.add(model);
  const s = kind === 'reef' ? 3.9 : kind === 'crab' ? 2.2 : 1.95;
  shadow(root, s * size, s * size * 0.84);
  const item = { root, kind, model, x, z, size, radius, phase: rand(0, TAU), joy: 0, close: false };
  things.push(item);
  return item;
}
place('pumpkin', pumpkin(), -3.16, 1.17, 1.12);
function treasure(kind, build, x, z, size, height) {
  const { g, animate } = build();
  const item = place(kind, g, x, z, size, 1.97);
  item.animate = animate;
  item.height = height * size;
  if (kind === 'kitten' || kind === 'sunflower') item.radius = 2.31;
}
treasure('coconut', coconut, 3.39, 1.08, 1.02, 1.57);
treasure('tea', milkTea, -1.62, 2.39, 1.01, 1.3);
treasure('avocado', avocado, 1.69, 2.45, 0.94, 1.55);
treasure('kitten', kitten, 2.74, -1.89, 1.11, 1.8);
treasure('sunflower', sunflower, -3.7, -1.21, 1.02, 2.04);
for (const [x, z, s] of [
  [-0.44, 4.45, 0.83],
  [-1.98, -1.68, 0.88],
  [5, -6, 1.1],
  [-8, 3, 1],
  [8, 8, 0.93],
  [-6, -10, 1],
  [11, -9, 1],
  [-14, 11, 0.9],
]) {
  const friend = crab();
  place('crab', friend.g, x, z, s).animate = friend.animate;
}
const gardens = Array.from({ length: 6 }, (_, i) => garden(i));
const reefs = [
  [-5.5, 1.13, 1.26],
  [5.32, 1.59, 1.28],
  [-4.85, -3.63, 1.4],
  [3.8, -3.97, 1.55],
  [-1.29, -6.35, 1.22],
  [0.1, -10, 1.61],
  [-7, -7, 1.95],
  [7.7, -6, 1.8],
  [-3.83, 4.66, 1.13],
  [4.2, 5.74, 1.25],
  [-1, 7.35, 1.1],
  [1.45, 10.33, 1.6],
  [-3, 12, 1.9],
  [6.2, 12.8, 1.5],
  [-6.57, 8.13, 1.34],
];
for (let i = 0; i < 240; i++) {
  const x = rand(-18, 18),
    z = rand(-15, 15);
  if (Math.abs(x) < 7.4 && Math.abs(z) < 11) continue;
  if (
    reefs.every(([a, b]) => Math.hypot(wrap(a - x, 36), wrap(b - z, 30)) > 3.7) &&
    things.every((o) => Math.hypot(o.x - x, o.z - z) > 2.4)
  )
    reefs.push([x, z, rand(0.84, 1.95)]);
}
reefs.forEach(([x, z, s], i) => {
  const model = gardens[i % gardens.length].clone();
  model.rotation.y = rand(-0.65, 0.65);
  place('reef', model, x, z, s, 1.23 + s * 0.76);
});
const tiles = Array.from({ length: 4 }, scatter);
for (let x = -18; x < 18; x += 6)
  for (let z = -15; z < 15; z += 6) {
    const tile = pick(tiles).clone();
    tile.rotation.y = pick([0, PI / 2, PI, PI * 1.5]);
    patches.push({ x, z, tile });
    scene.add(tile);
  }
for (const [x, z, y, type, n] of [
  [-3.88, -1.36, 2.74, 0, 2],
  [3.89, -2, 2.81, 1, 3],
  [0, -6.3, 3.2, 2, 4],
  [-7, 4, 2, 3, 2],
  [6, 7, 2.23, 0, 4],
  [10, -6, 2.66, 2, 5],
  [13, 3, 2.5, 1, 3],
  [-13, -3, 2, 3, 3],
  [-9, -10, 2.9, 2, 4],
  [2, 12.7, 2.4, 0, 3],
  [-9, 11, 2, 1, 2],
]) {
  for (let i = 0; i < n; i++) {
    const { g, tail } = fish(type);
    g.scale.setScalar((i ? 0.63 : 0.87) * rand(0.8, 1.1));
    scene.add(g);
    schools.push({
      g,
      tail,
      x: x + (x < 0 ? -1 : 1) * i * 0.86,
      z: z - i * 0.51,
      y: y + sin(4 * i) * 0.43,
      phase: i * 0.53 + (x < 0 ? 0 : PI),
      jump: 0,
      near: false,
    });
  }
}
function spriteMap(draw) {
  return new T.SpriteMaterial({ map: texture(draw), transparent: true, depthWrite: false });
}
const heart = spriteMap((ctx) => {
  ctx.beginPath();
  ctx.moveTo(64, 116);
  ctx.bezierCurveTo(-50, 42, 35, -14, 64, 35);
  ctx.bezierCurveTo(93, -14, 178, 42, 64, 116);
  ctx.fillStyle = '#ff608a';
  ctx.fill();
  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = 7;
  ctx.stroke();
});
const sparkle = spriteMap((ctx) => {
  ctx.beginPath();
  ctx.moveTo(64, 0);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(64, 64, 128, 64);
    ctx.translate(64, 64);
    ctx.rotate(PI / 2);
    ctx.translate(-64, -64);
  }
  ctx.fillStyle = '#fff5ad';
  ctx.fill();
});
const bubble = spriteMap((ctx) => {
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, TAU);
  const grad = ctx.createLinearGradient(64, 8, 64, 121);
  grad.addColorStop(0, '#ffffff40');
  grad.addColorStop(0.5, '#85ddff08');
  grad.addColorStop(1, '#dffcff85');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#d1ffffa8';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 64, 43, 3.55, 4.28);
  ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.stroke();
});
function sprite(mat, size) {
  const obj = new T.Sprite(mat);
  obj.scale.setScalar(size);
  scene.add(obj);
  return obj;
}
for (let i = 0; i < 70; i++) {
  const anchor = pick(reefs);
  bubbles.push({
    obj: sprite(bubble, rand(0.065, 0.22)),
    x: anchor[0] + rand(-0.6, 0.6),
    z: anchor[1],
    y: rand(0, 6),
    speed: rand(0.4, 0.86),
  });
}
const dust = new T.BufferGeometry();
dust.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    Array.from({ length: 1100 }, () => [rand(-17, 17), rand(0.1, 7), rand(-17, 6)]).flat(),
    3,
  ),
);
const motes = new T.Points(
  dust,
  new T.PointsMaterial({ color: 0xffffcb, size: 0.032, transparent: true, opacity: 0.7, depthWrite: false }),
);
scene.add(motes);
function puff(x, y, z, mat, size = 0.23) {
  const obj = sprite(mat, size);
  sparks.push({ obj, x: x + offset.value.x, y, z: z + offset.value.y, size, age: 0, dx: rand(-0.34, 0.34) });
}
let joy = 0,
  audio,
  lastNote = -5;
const noteScale = [523, 659, 784, 988, 1047, 1318];
function tone(hz, volume = 0.05, duration = 0.67) {
  if (!audio || sound.ariaPressed !== 'true' || paused) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.028);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(now + duration);
}
function greet(x, y, z, kind) {
  joy = 1;
  tone(pick(noteScale));
  puff(x, y, z, kind === 'reef' ? sparkle : heart, 0.55);
  for (let i = 0; i < 7; i++)
    puff(
      x + rand(-0.85, 0.85),
      y + rand(-0.72, 0.34),
      z + rand(-0.42, 0.42),
      i % 2 ? bubble : sparkle,
      rand(0.13, 0.34),
    );
}
const target = new T.Vector2(),
  velocity = new T.Vector2(),
  dir = new T.Vector2(),
  keys = new Set();
// Swim alongside a friend instead of parking directly on top of it.
let following = null;
function approach(pos, gap) {
  target.set(pos.x, pos.z);
  target.setLength(Math.max(0, target.length() - gap));
}
const marker = meshMarker();
function meshMarker() {
  const ring = new T.Mesh(
    new T.RingGeometry(0.28, 0.326, 40),
    new T.MeshBasicMaterial({ color: 0xfffbd4, side: T.DoubleSide }),
  );
  ring.rotation.x = -PI / 2;
  scene.add(ring);
  return ring;
}
let walking = false,
  paused = false,
  yaw = 0,
  manual = false,
  autoAt = 12,
  held = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ray = new T.Raycaster(),
  plane = new T.Plane(new V(0, 1, 0), 0),
  hit = new V();
function aim(e) {
  if (paused) return;
  const mouse = new T.Vector2((2 * e.clientX) / canvas.clientWidth - 1, 1 - (2 * e.clientY) / canvas.clientHeight);
  ray.setFromCamera(mouse, camera);
  following = null;
  if (!ray.ray.intersectPlane(plane, hit)) ray.ray.at(35, hit);
  target.set(hit.x, hit.z);
  // Pick a friend's visible body, not the patch of sand behind it.
  let best = Infinity,
    selected;
  for (const item of things) {
    const { root, kind, size, radius, height } = item;
    if (!root.visible) continue;
    const center = root.position.clone();
    center.y = height ? height * 0.54 : (kind === 'reef' ? 0.77 : 0.56) * size;
    const d = ray.ray.distanceToPoint(center);
    if (d < (kind === 'reef' ? 1.04 * size : Math.max(0.72 * size, (height || 0) * 0.51)) && d < best) {
      best = d;
      selected = item;
      approach(center, radius - 0.29);
    }
  }
  for (const { g } of schools) {
    if (!g.visible) continue;
    const d = ray.ray.distanceToPoint(g.position);
    if (d < 0.48 && d < best) {
      best = d;
      following = g;
      approach(g.position, 1.15);
    }
  }
  if (selected?.close && !following && held === null && selected.joy < 0.1) {
    const { x, z } = selected.root.position;
    greet(x, selected.height ?? selected.size * 1.4, z, selected.kind);
    selected.joy = 1;
  }
  if (ray.ray.distanceToPoint(new V(0, 1.58 + hero.root.position.y, 0)) < 0.93 && best === Infinity) {
    if (held === null) greet(0, 2.7, 0, 'hero');
    target.set(0, 0);
  }
  target.clampLength(0, 12);
  walking = true;
  manual = true;
  hint.style.opacity = 0;
}
canvas.onpointerdown = (e) => {
  if (paused) {
    togglePause();
    return;
  }
  canvas.focus({ preventScroll: true });
  aim(e);
  held = e.pointerId;
  canvas.setPointerCapture(held);
};
canvas.onpointermove = (e) => {
  if (e.pointerId === held) aim(e);
};
canvas.onpointerup = canvas.onpointercancel = () => {
  held = null;
};
function togglePause() {
  paused = !paused;
  keys.clear();
  held = null;
  pause.ariaPressed = String(paused);
  pause.ariaLabel = paused ? 'Resume' : 'Pause';
  pause.title = pause.ariaLabel + ' (Space)';
  message.textContent = 'Paused';
  message.hidden = !paused;
  hint.style.opacity = paused ? 1 : 0;
}
pause.onclick = () => {
  togglePause();
  canvas.focus();
};
sound.onclick = () => {
  audio ??= new AudioContext();
  audio.resume();
  sound.ariaPressed = String(sound.ariaPressed !== 'true');
  tone(784);
  canvas.focus();
};
const moves = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
window.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    if (!e.repeat) togglePause();
    return;
  }
  if (!moves.includes(e.code)) return;
  e.preventDefault();
  keys.add(e.code);
  manual = true;
  walking = false;
  following = null;
  hint.style.opacity = 0;
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  held = null;
};
const down = (a, b) => Number(keys.has(a) || keys.has(b));
function swim(t, dt) {
  if (!manual && !reduced && !walking && t > autoAt) {
    const dest = pick(
      things.filter((o) => o.root.visible && o.root.position.length() > 2.7 && o.root.position.length() < 6),
    );
    if (dest) {
      approach(dest.root.position, dest.radius - 0.39);
      walking = true;
    }
    autoAt = t + rand(6, 10);
  }
  dir.set(
    down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA'),
    down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW'),
  );
  if (walking) {
    if (following) approach(following.position, 1.15);
    if (target.length() < 0.18) {
      walking = false;
      following = null;
    } else dir.copy(target);
  }
  const speed = manual ? 3.55 : 1.18;
  dir.normalize().multiplyScalar(walking ? Math.min(speed, target.length() * 3.3) : speed);
  velocity.lerp(dir, 1 - Math.exp(-dt * 10));
  const v = velocity.length();
  offset.value.addScaledVector(velocity, dt);
  target.addScaledVector(velocity, -dt);
  marker.visible = manual && walking;
  marker.position.set(target.x, 0.046, target.y);
  marker.scale.setScalar(1 + 0.17 * sin(t * 6));
  if (v > 0.3 && rand() < dt * 6) puff(-velocity.x * 0.31, 0.76, -velocity.y * 0.31, bubble, rand(0.07, 0.23));
  const angle = v > 0.14 ? Math.atan2(velocity.x, velocity.y) : 0;
  yaw += wrap(angle - yaw, TAU) * (1 - Math.exp(-dt * 6));
  joy = Math.max(0, joy - dt * 1.1);
  hero.animate(t, v / 3.55, joy, yaw);
  heroShade.scale.x = 2.86 + 0.12 * sin(t * 2.65);
}

// Wrap the world around a fixed swimmer. The seam stays behind the camera or in fog.
function update(t, dt) {
  const px = offset.value.x,
    pz = offset.value.y;
  const X = (x) => wrap(x - px, 36),
    Z = (z) => wrap(z - pz + 6, 30) - 6;
  for (const { tile, x, z } of patches) {
    tile.position.set(X(x), 0, Z(z));
    tile.visible = tile.position.z > -14;
  }
  let lift = 0;
  for (const o of things) {
    const { kind, root, model, phase, size, radius } = o;
    let x = X(o.x),
      z = Z(o.z);
    if (kind === 'crab') x += 0.42 * sin(t * 0.89 + phase);
    root.visible = z < 7 && z > -14 && Math.abs(x) < 16;
    if (!root.visible) {
      o.close = false;
      continue;
    }
    const dist = Math.hypot(x, z);
    if (dist < radius && !o.close) {
      greet(x, o.height ?? (kind === 'reef' ? 1.78 : 1.3) * size, z, kind);
      o.joy = 1;
      o.close = true;
    }
    if (dist > radius + 0.48) o.close = false;
    o.joy = Math.max(0, o.joy - dt * 0.88);
    const j = o.joy;
    root.position.set(x, 0, z);
    if (kind === 'reef') {
      const inFront = T.MathUtils.smoothstep(z, 0, 2.7) * (1 - T.MathUtils.smoothstep(Math.abs(x), 0.8, 3.1));
      const clearance = T.MathUtils.smoothstep(dist, 0.75, 3.4) * (1 - 0.74 * inFront);
      lift = Math.max(lift, 0.53 * (1 - T.MathUtils.smoothstep(dist, 0.2, 1.88)));
      model.scale.y = size * (0.18 + 0.82 * clearance) * (1 + 0.08 * j * sin(t * 13));
      model.rotation.z = 0.042 * sin(t * 1.3 + phase) + 0.19 * j * sin(t * 11);
    } else {
      lift = Math.max(
        lift,
        (o.height ?? (kind === 'crab' ? 0.92 : 1.46)) * (1 - T.MathUtils.smoothstep(dist, 0.48, 1.96)),
      );
      model.position.y = 0.29 * sin(j * PI);
      model.rotation.z = 0.21 * j * sin(t * 11 + phase);
      o.animate?.(t + phase, j);
      if (kind === 'pumpkin') model.rotation.y = (1 - j) * TAU;
      if (kind === 'tea' && j > 0 && rand() < dt * 11) puff(x + rand(-0.24, 0.24), 1.06, z, bubble, 0.15);
    }
  }
  hero.root.position.y = lift;
  for (const f of schools) {
    const { g, tail, phase } = f,
      a = t * 0.51 + phase;
    const x = X(f.x + 1.64 * sin(a)),
      z = Z(f.z + 0.67 * cos(a));
    g.visible = z > -12 && z < 6;
    const dist = Math.hypot(x, z);
    if (dist < 1.67 && !f.near) {
      f.jump = 1;
      f.near = true;
      greet(x, f.y + 0.3, z, 'fish');
    }
    if (dist > 2.32) f.near = false;
    f.jump = Math.max(0, f.jump - dt * 0.69);
    const flight = sin(f.jump * PI);
    const dodge =
      (1 - T.MathUtils.smoothstep(Math.abs(x), 1.14, 2.04)) *
      T.MathUtils.smoothstep(z, -1.86, 0.12) *
      (1 - T.MathUtils.smoothstep(z, 5, 8));
    g.position.set(x, f.y + 0.16 * sin(3 * a) + flight * 0.9 + dodge * (1.27 + lift + Math.max(0, z) * 0.305), z);
    g.rotation.y = Math.atan2(0.67 * sin(a), 1.64 * cos(a));
    g.rotation.z = 0.11 * cos(a * 3) - 0.53 * sin(f.jump * TAU);
    tail.rotation.y = 0.52 * sin(t * 10 + phase);
  }
  for (const b of bubbles) {
    b.y = (b.y + dt * b.speed) % 6;
    b.obj.position.set(X(b.x + 0.23 * sin(b.y * 2)), b.y, Z(b.z));
    b.obj.visible = b.obj.position.z < 5;
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.age += dt;
    p.obj.position.set(p.x - px + p.dx * p.age, p.y + p.age * 1.35, p.z - pz);
    p.obj.scale.setScalar(p.size * Math.max(0, sin(p.age * PI)));
    if (p.age > 1) {
      scene.remove(p.obj);
      sparks.splice(i, 1);
    }
  }
  motes.position.set(0.33 * sin(t * 0.4), 0.23 * sin(t * 0.6), 0);
  if (t - lastNote > 2.2) {
    lastNote = t;
    tone(pick(noteScale) * 0.5, 0.026, 2.1);
  }
}
let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.066, (now - prev) / 1000);
  prev = now;
  if (!paused && !document.hidden) {
    clock.value += dt;
    swim(clock.value, dt);
    update(clock.value, dt);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
message.hidden = true;
frame(prev);
