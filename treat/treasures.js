import * as T from './vendor/three.module.min.js';
import { group, ball, curve, bake, mesh, V, PI, TAU, sin, cos, texture } from './reef.js';
import { eye } from './friends.js';

const cream = 0xfff8e6,
  ink = 0x301b31;
const ring = (g, c, y, r, w) => mesh(g, new T.TorusGeometry(r, w, 8, 48), c, 0, y).rotateX(PI / 2);

export function coconut() {
  const g = group(),
    nut = group(g, 0, 0.54, 0);
  ball(nut, 0x99512b, 0, 0, 0, 0.53, 0.55, 0.53, true);
  // Lay short, curved coir fibers along the whole shell.
  const strands = [],
    colors = [];
  for (let i = 0; i < 3100; i++) {
    const a = i * 2.39996323,
      h = i / 1550 - 1,
      r = Math.sqrt(1 - h * h);
    const normal = new V(cos(a) * r, h, sin(a) * r);
    const root = new V(normal.x * 0.527, h * 0.548, normal.z * 0.527);
    const end = root.clone().addScaledVector(normal, 0.017 + 0.045 * sin(i * 93) ** 6);
    end.y += 0.043 + 0.019 * cos(i * 14);
    end.x += 0.028 * cos(i * 8);
    const tip = end.clone().addScaledVector(normal, 0.008);
    tip.y += 0.034;
    tip.x += 0.021 * sin(i * 9);
    const color = new T.Color([0x743619, 0xbc7438, 0xd88d4d, 0x66301e, 0xb26335][i % 5]);
    for (const v of [root, end, end, tip]) {
      strands.push(...v.toArray());
      colors.push(...color.toArray());
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(strands, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  nut.add(new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true })));
  const sprout = group(nut, 0, 0.495, 0);
  curve(sprout, 0x5b9e28, 0.032, [
    [0, 0, 0],
    [-0.01, 0.12, 0],
    [0.034, 0.253, 0.015],
  ]);
  for (const s of [-1, 1]) {
    const leaf = group(sprout, 0.015 + s * 0.153, 0.24 + 0.026 * s, 0);
    leaf.rotation.set(-0.36, 0, s * 0.62);
    ball(leaf, s < 0 ? 0x7bcc31 : 0x9ee436, 0, 0, 0, 0.221, 0.102, 0.059);
    curve(leaf, 0xd2f96f, 0.009, [
      [-0.157, 0, 0.044],
      [0, 0, 0.059],
      [0.157, 0, 0.044],
    ]);
  }
  bake(sprout);
  nut.rotation.set(-0.085, -0.16, -0.24);
  return {
    g,
    animate(t, j) {
      nut.rotation.z = -0.24 + sin(j * TAU) * 0.78;
    },
  };
}

export function avocado() {
  const g = group(),
    half = group(g, 0, 0.75, 0);
  // Shape a half ellipsoid and its cut face with the same pear-shaped profile.
  function pear(geo, color, scale, z) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i),
        k = 1 - 0.34 * y - 0.055 * sin(y * PI);
      pos.setXYZ(i, pos.getX(i) * k * 0.506, y * 0.756, pos.getZ(i) * k * 0.47);
    }
    geo.computeVertexNormals();
    mesh(half, geo, color, 0, 0, z).scale.setScalar(scale);
  }
  pear(new T.SphereGeometry(1, 32, 40, PI, PI), 0x216542, 1, 0);
  for (const [scale, z, color] of [
    [1, 0, 0x205e39],
    [0.948, 0.005, 0x9ccc42],
    [0.85, 0.011, 0xd5ef63],
    [0.73, 0.017, 0xffee91],
  ]) {
    pear(new T.CircleGeometry(1, 80), color, scale, z);
  }
  ball(half, 0x934225, 0, -0.273, 0.034, 0.272, 0.28, 0.206, true);
  ball(half, 0xc97742, -0.099, -0.15, 0.204, 0.062, 0.033, 0.014).rotation.z = 0.62;
  for (const s of [-1, 1]) {
    eye(half, 0.171 * s, 0.192, 0.03, 0.059);
    ball(half, 0xff8f7f, s * 0.255, 0.097, 0.022, 0.061, 0.032, 0.014);
    ball(half, 0x449642, s * 0.506, -0.136, -0.041, 0.092, 0.176, 0.095).rotation.z = -s * 0.46;
    ball(half, 0x285e38, s * 0.21, -0.681, -0.024, 0.103, 0.088, 0.108);
  }
  curve(half, ink, 0.016, [
    [-0.065, 0.145, 0.032],
    [0, 0.095, 0.032],
    [0.065, 0.145, 0.032],
  ]);
  bake(half);
  half.rotation.set(-0.43, -0.22, 0);
  return {
    g,
    animate(t, j) {
      half.rotation.z = 0.064 * sin(t * 2.4) + 0.34 * j * sin(t * 14);
      half.position.y = 0.75 + 0.38 * Math.abs(sin(j * TAU));
    },
  };
}

export function sunflower() {
  const g = group(),
    stem = group(g);
  curve(stem, 0x5eaa36, 0.055, [
    [0, 0, 0],
    [0.07, 0.58, 0],
    [0, 1.24, 0],
  ]);
  for (const s of [-1, 1]) {
    const leaf = group(stem, 0.245 * s, 0.53 + s * 0.135, 0);
    leaf.rotation.z = s * 0.58;
    ball(leaf, 0x72c134, 0, 0, 0, 0.326, 0.137, 0.084);
    curve(leaf, 0xa4dc46, 0.012, [
      [-0.266, 0, 0.042],
      [0, 0.016, 0.083],
      [0.266, 0, 0.042],
    ]);
  }
  bake(stem);
  const face = group(g, 0, 1.33, 0);
  for (let i = 0; i < 24; i++) {
    const petal = group(face);
    petal.rotation.z = (TAU * i) / 24;
    ball(petal, i % 2 ? 0xff9709 : 0xffdc1d, 0, 0.4, i % 2 ? -0.04 : 0.026, 0.115, 0.22, 0.087);
  }
  ball(face, 0x7a391d, 0, 0, 0.096, 0.307, 0.307, 0.139);
  for (let i = 1; i < 58; i++) {
    const a = 2.4 * i,
      r = 0.035 * Math.sqrt(i);
    ball(
      face,
      i % 3 ? 0xa55322 : 0x552821,
      r * cos(a),
      r * sin(a),
      0.095 + 0.135 * Math.sqrt(1 - (r / 0.307) ** 2),
      0.023,
    );
  }
  bake(face);
  face.rotation.x = -0.36;
  return {
    g,
    animate(t, j) {
      face.rotation.z = 0.1 * sin(1.9 * t) + TAU * (1 - j);
      face.rotation.y = 0.25 + 0.21 * sin(1.5 * t) + 0.44 * j;
    },
  };
}

export function kitten() {
  const g = group(),
    body = group(g),
    head = group(g, 0, 0.978, 0.028),
    muzzle = group(head);
  const blue = 0x858fa7,
    light = 0xc9d1df,
    dark = 0x636c88;
  ball(body, blue, 0, 0.467, 0, 0.473, 0.51, 0.43, true);
  ball(body, light, 0, 0.409, 0.29, 0.32, 0.32, 0.154);
  ball(muzzle, blue, 0, 0, 0, 0.673, 0.565, 0.536, true);
  const eyes = [],
    paws = [];
  for (const s of [-1, 1]) {
    ball(body, blue, s * 0.35, 0.215, 0, 0.231, 0.205, 0.262);
    const paw = group(g, s * 0.19, 0.117, 0.363);
    ball(paw, 0xa3aec3, 0, 0.036, 0, 0.164, 0.154, 0.199);
    for (let j = -1; j <= 1; j++) ball(paw, light, j * 0.073, 0.008, 0.128, 0.061, 0.064, 0.062);
    paws.push(paw);
    bake(paw);
    const ear = group(muzzle, s * 0.444, 0.455, 0.046);
    ear.rotation.z = -s * 0.48;
    mesh(ear, new T.CylinderGeometry(0.052, 0.227, 0.36, 24), blue);
    ball(ear, blue, 0, 0.18, 0, 0.052);
    ball(ear, 0xf0a8b6, 0, 0.013, 0.123, 0.112, 0.138, 0.041).rotation.x = -0.42;
    ball(muzzle, blue, s * 0.331, -0.12, 0.246, 0.29, 0.266, 0.217);
    const e = group(head, s * 0.269, 0.024, 0.483);
    e.rotation.y = s * 0.34;
    ball(e, 0xffad32, 0, 0, 0, 0.137, 0.143, 0.058, true);
    ball(e, ink, 0, 0.013, 0.028, 0.101, 0.115, 0.063, true);
    ball(e, cream, -0.038, 0.057, 0.086, 0.031);
    ball(e, cream, 0.038, -0.016, 0.088, 0.013);
    bake(e);
    eyes.push(e);
    ball(muzzle, light, s * 0.104, -0.139, 0.496, 0.139, 0.107, 0.093);
    for (let i = 0; i < 3; i++) {
      curve(muzzle, 0xe8dfdd, 0.007, [
        [s * 0.37, -0.129 - i * 0.041, 0.445],
        [s * 0.523, -0.109 - i * 0.072, 0.409],
        [s * 0.705, -0.088 - i * 0.103, 0.358],
      ]);
    }
    curve(muzzle, ink, 0.012, [
      [0, -0.123, 0.596],
      [0.048 * s, -0.174, 0.589],
      [0.106 * s, -0.15, 0.591],
    ]);
  }
  ball(muzzle, 0x583649, 0, -0.09, 0.585, 0.071, 0.048, 0.034);
  ball(muzzle, 0xf8b2af, -0.008, -0.078, 0.611, 0.042, 0.019, 0.009);
  for (let i = -1; i <= 1; i++)
    ball(muzzle, dark, i * 0.118, 0.377, 0.388, 0.039, 0.096, 0.026).rotation.x = -0.71;
  bake(muzzle);
  bake(body);
  const tail = group(g, 0.352, 0.174, -0.1);
  curve(tail, blue, 0.113, [
    [0, 0, 0],
    [0.327, 0, 0],
    [0.523, 0.191, -0.01],
    [0.515, 0.474, 0],
    [0.429, 0.584, 0.028],
  ]);
  ball(tail, dark, 0.429, 0.584, 0.028, 0.116);
  bake(tail);
  return {
    g,
    animate(t, j) {
      tail.rotation.z = 0.12 + 0.21 * sin(3 * t) + j * 0.29 * sin(11 * t);
      head.rotation.set(-0.24 + 0.04 * sin(t * 2), -0.18 + 0.17 * sin(t * 1.53), -0.06 + 0.27 * j);
      for (const e of eyes) e.scale.y = Math.min(1, 0.056 + Math.abs(sin(t * 0.89)) * 10);
      paws[0].position.y = 0.117 + 0.48 * j;
      paws[0].position.z = 0.363 + 0.25 * j;
      paws[0].position.x = -0.19 - 0.26 * j + j * 0.116 * sin(t * 17);
    },
  };
}

export function milkTea() {
  const g = group(),
    cup = group(g),
    red = 0xdc2834;
  ball(cup, cream, 0, 0.091, 0, 0.747, 0.081, 0.747, true);
  ring(cup, red, 0.128, 0.641, 0.018);
  const profile = [
    [0.24, 0.13],
    [0.28, 0.153],
    [0.29, 0.21],
    [0.37, 0.27],
    [0.444, 0.456],
    [0.48, 0.764],
    [0.466, 0.787],
    [0.433, 0.782],
    [0.423, 0.688],
  ];
  mesh(
    cup,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      64,
    ),
    cream,
  );
  ring(cup, red, 0.729, 0.476, 0.016);
  ring(cup, red, 0.685, 0.473, 0.007);
  mesh(cup, new T.TorusGeometry(0.178, 0.054, 10, 32), cream, 0.493, 0.504, 0);
  ball(cup, 0xc57a3c, 0, 0.733, 0, 0.437, 0.016, 0.437, true);
  ring(cup, 0xf2b867, 0.746, 0.402, 0.012);
  for (let i = 0; i < 12; i++)
    ball(cup, 0xffd698, 0.371 * sin(i * 0.16), 0.749, 0.371 * cos(i * 0.16), 0.012 + 0.011 * sin(i) ** 2);
  curve(cup, 0x9cafbf, 0.03, [
    [-0.184, 0.737, -0.15],
    [-0.309, 0.955, -0.182],
    [-0.432, 1.176, -0.214],
  ]);
  ball(cup, 0xc5d6e0, -0.432, 1.176, -0.214, 0.05, 0.109, 0.028).rotation.z = 0.49;
  bake(cup);
  // Red lettering on a cha chaan teng porcelain cup.
  const map = texture((ctx) => {
    ctx.fillStyle = '#cd1424';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('港式', 64, 42);
    ctx.fillText('奶茶', 64, 82);
  }, 512);
  map.anisotropy = 4;
  const print = mesh(
    cup,
    new T.CylinderGeometry(0.479, 0.414, 0.37, 40, 1, true, -0.735, 1.47),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    0,
    0.501,
    0,
  );
  print.scale.z = 1.027;
  return {
    g,
    animate(t, j) {
      cup.rotation.y = 0.035 * sin(t) + 0.36 * sin(j * TAU);
    },
  };
}
