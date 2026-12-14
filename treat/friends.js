import * as T from './vendor/three.module.min.js';
import { group, ball, curve, bake, star, mesh, V, PI, TAU, sin, cos } from './reef.js';

const ink = 0x2a163b,
  white = 0xfffdfa;
export function eye(p, x, y, z, r) {
  const g = group(p, x, y, z);
  ball(g, ink, 0, 0, 0, r, r * 1.22, r * 0.62, true);
  ball(g, white, -0.25 * r, 0.47 * r, 0.54 * r, r * 0.31);
  ball(g, 0xffe0f2, 0.33 * r, -0.37 * r, 0.56 * r, r * 0.145);
  bake(g);
  return g;
}

// A tapered tube for each arm, with rings perpendicular to its curling centerline.
function arm(parent, i) {
  const base = group(parent);
  base.rotation.y = ((i + 0.5) * TAU) / 8;
  const side = i < 4 ? 1 : -1;
  const geo = new T.BufferGeometry(),
    indices = [],
    rgb = [];
  const rings = 20,
    sides = 12;
  const pos = new T.BufferAttribute(new Float32Array((rings + 1) * sides * 3), 3);
  const skin = new T.Color(0x9753df),
    inside = new T.Color(0xffa4cc);
  for (let j = 0; j <= rings; j++)
    for (let k = 0; k < sides; k++) {
      const a = j * sides + k,
        b = j * sides + ((k + 1) % sides);
      if (j < rings) indices.push(a, b, a + sides, b, b + sides, a + sides);
      skin
        .clone()
        .lerp(inside, Math.max(0, -sin((k * TAU) / sides) * 2 - 1))
        .toArray(rgb, rgb.length);
    }
  geo.setIndex(indices);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const m = mesh(base, geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  m.frustumCulled = false;
  const path = Array.from({ length: rings + 1 }, () => new V());
  const tangent = new V(),
    normal = new V(),
    up = new V(),
    axis = new V(1, 0, 0);
  return (time, speed, wave) => {
    const phase = time * 3 + i * 1.9;
    const lift = i === 1 ? wave : 0;
    for (let j = 0; j <= rings; j++) {
      const u = j / rings;
      path[j].set(
        side * (0.09 * sin(u * 5 + phase) * u - 0.22 * lift * u),
        0.78 - 0.47 * sin(u * 2.24) + u * u * (0.23 * sin(phase - u * 3) + 0.13 + lift * 0.84 + speed * 0.15),
        0.21 + 1.15 * u + 0.08 * u * sin(phase + 1) - 0.13 * lift * u * u,
      );
    }
    for (let j = 0; j <= rings; j++) {
      const u = j / rings,
        pt = path[j];
      tangent.subVectors(path[Math.min(rings, j + 1)], path[Math.max(0, j - 1)]).normalize();
      up.crossVectors(tangent, axis).normalize();
      normal.crossVectors(up, tangent);
      const r = (0.315 - 0.195 * u) * Math.sqrt(1 - Math.pow(u, 14));
      for (let k = 0; k < sides; k++) {
        const a = (k * TAU) / sides,
          w = cos(a) * r,
          h = sin(a) * r * 0.92;
        pos.setXYZ(
          j * sides + k,
          pt.x + w * normal.x + h * up.x,
          pt.y + w * normal.y + h * up.y,
          pt.z + w * normal.z + h * up.z,
        );
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}

export function octopus() {
  const root = group(),
    body = group(root),
    head = group(body, 0, 1.32, 0);
  const face = group(head),
    eyes = [];
  ball(face, 0xa45be1, 0, 0, 0, 0.97, 0.96, 0.89, true);
  for (const s of [-1, 1]) {
    const e = eye(head, s * 0.386, 0.085, 0.822, 0.137);
    e.rotation.y = s * 0.36;
    eyes.push(e);
    ball(face, 0xff92bb, s * 0.59, -0.085, 0.696, 0.144, 0.064, 0.035).rotation.y = s * 0.62;
    for (let j = 0; j < 2; j++) ball(face, 0xffcfdd, s * (0.56 + 0.057 * j), -0.074, 0.763 - 0.048 * j, 0.017);
  }
  curve(face, ink, 0.025, [
    [-0.113, 0.008, 0.9],
    [0, -0.061, 0.906],
    [0.113, 0.008, 0.9],
  ]);
  for (const s of [-1, 1]) ball(face, ink, s * 0.113, 0.008, 0.9, 0.025);
  ball(face, 0xe5abf7, -0.46, 0.66, 0.471, 0.142, 0.064, 0.045).rotation.z = 0.62;
  ball(face, 0xedc2ff, -0.62, 0.535, 0.48, 0.048);
  const pin = star(face, 0.564, 0.66, 0.41, 0.276, 0xffc02f);
  pin.rotation.set(-0.63, 0.65, -0.29);
  bake(face);
  const arms = Array.from({ length: 8 }, (_, i) => arm(body, i));
  return {
    root,
    animate(t, speed, joy, yaw) {
      const beat = sin(t * 2.65);
      body.position.y = 0.32 + 0.107 * beat + 0.085 * speed + 0.27 * joy;
      body.rotation.set(0.11 - speed * 0.13 + 0.04 * sin(t * 2.65), yaw, -0.045 * sin(t * 1.9) - joy * 0.14);
      head.rotation.x = -0.42;
      head.scale.set(1 - 0.019 * beat, 1 + 0.028 * beat + 0.06 * joy, 1 - 0.019 * beat);
      for (const e of eyes) e.scale.y = joy > 0.66 ? 0.09 : Math.min(1, 0.06 + Math.abs(sin(t * 0.84 + 1.2)) * 9);
      for (const update of arms) update(t, speed, Math.max(joy, Math.pow(0.5 + 0.5 * cos(t * 1.35), 5) * 0.7));
    },
  };
}

export function pumpkin() {
  const g = group();
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    ball(g, i % 2 ? 0xff7813 : 0xff921b, 0.34 * sin(a), 0.44, 0.34 * cos(a), 0.22, 0.44, 0.29).rotation.y = a;
  }
  ball(g, 0xff9414, 0, 0.44, 0, 0.44, 0.38, 0.44);
  curve(g, 0x608432, 0.087, [
    [0, 0.75, 0],
    [0.03, 0.94, 0.01],
    [-0.074, 1.1, 0.02],
  ]);
  ball(g, 0x85bd33, 0.22, 0.93, 0.025, 0.26, 0.064, 0.138).rotation.z = 0.28;
  bake(g);
  return g;
}
export function crab() {
  const g = group(),
    body = group(g),
    claws = [];
  const red = 0xff4533;
  ball(body, red, 0, 0.32, 0, 0.495, 0.317, 0.351);
  ball(body, 0xffb065, 0, 0.219, 0.164, 0.4, 0.19, 0.2);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 0.245;
      curve(body, 0xff643a, 0.052, [
        [s * 0.27, 0.27, z * 0.5],
        [s * (0.61 - 0.05 * i), 0.225, z],
        [s * (0.68 - 0.056 * i), 0.046, z * 1.38],
      ]);
    }
    ball(body, red, s * 0.21, 0.57, 0.135, 0.1, 0.167, 0.1);
    eye(body, s * 0.21, 0.654, 0.189, 0.079);
    ball(body, 0xffaba0, s * 0.228, 0.414, 0.288, 0.083, 0.04, 0.046);
    const claw = group(g, s * 0.39, 0.3, 0.14);
    claws.push(claw);
    ball(claw, 0xe23627, s * 0.116, 0.11, 0.02, 0.09, 0.19, 0.108).rotation.z = -s * 0.69;
    ball(claw, red, s * 0.283, 0.31, 0.04, 0.216, 0.172, 0.154);
    for (const k of [-1, 1])
      ball(claw, red, s * (0.28 + k * 0.105), 0.438, 0.06, 0.08, 0.161, 0.124).rotation.z = -k * s * 0.29;
    bake(claw);
  }
  curve(body, ink, 0.017, [
    [-0.07, 0.42, 0.344],
    [0, 0.384, 0.353],
    [0.07, 0.42, 0.344],
  ]);
  bake(body);
  return {
    g,
    animate(t, joy) {
      body.position.y = 0.015 * sin(t * 5) + joy * 0.13;
      claws.forEach(
        (c, i) => (c.rotation.z = (i ? 1 : -1) * (0.15 * sin(t * 4 + i) + joy * (0.55 + 0.5 * sin(t * 14)))),
      );
    },
  };
}
export function fish(type) {
  const g = group(),
    body = group(g);
  const c = [0xff8a1a, 0x3487f7, 0xffd331, 0xfa629b][type];
  const fin = [0xff5526, 0xffdf36, 0xff8a31, 0xf23973][type];
  ball(body, c, 0, 0, 0, 0.5, 0.319, 0.233, true);
  ball(body, fin, -0.09, 0.25, 0, 0.214, 0.123, 0.071).rotation.z = 0.25;
  if (type < 2)
    for (const x of [-0.25, 0.069]) {
      const band = new T.SphereGeometry(1, 32, 6, 0, TAU, Math.acos((x + 0.06) * 2), 0.27);
      band.rotateZ(-PI / 2);
      mesh(body, band, type ? 0x323786 : white).scale.set(0.506, 0.323, 0.236);
    }
  for (const s of [-1, 1]) {
    ball(body, fin, -0.115, -0.068, s * 0.225, 0.141, 0.073, 0.035).rotation.z = 0.36;
    ball(body, ink, 0.276, 0.067, s * 0.186, 0.054);
    ball(body, white, 0.291, 0.084, s * 0.232, 0.018);
  }
  bake(body);
  const tail = group(g, -0.424, 0, 0);
  for (const s of [-1, 1]) ball(tail, fin, -0.105, s * 0.093, 0, 0.119, 0.177, 0.056).rotation.z = s * 0.58;
  bake(tail);
  return { g, tail };
}
