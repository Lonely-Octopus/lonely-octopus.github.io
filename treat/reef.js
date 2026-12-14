import * as T from './vendor/three.module.min.js';

export const { sin, cos, PI } = Math,
  TAU = 2 * PI,
  V = T.Vector3;
let seed = 8675309;
export const rand = (a = 0, b = 1) =>
  a + (b - a) * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
export const pick = (a) => a[Math.floor(rand(0, a.length))];
export const scene = new T.Scene();
scene.background = new T.Color(0x16b1cc);
scene.fog = new T.Fog(0x16b1cc, 8.6, 21.4);
scene.add(new T.HemisphereLight(0xfffcf1, 0xac97d3, 1.48));
const sun = new T.DirectionalLight(0xfff2da, 2.48);
sun.position.set(-5, 9, 4);
scene.add(sun);
const back = new T.DirectionalLight(0xa0faff, 2.3);
back.position.set(2, 4, -6);
scene.add(back);

export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p?.add(g);
  return g;
}
const materials = new Map();
function material(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c)) materials.set(c, new T.MeshLambertMaterial({ color: c }));
  return materials.get(c);
}
export function mesh(p, geo, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, material(c));
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
const small = new T.SphereGeometry(1, 8, 6),
  egg = new T.SphereGeometry(1, 14, 10),
  detail = new T.SphereGeometry(1, 40, 28);
export function ball(p, c, x, y, z, w, h = w, d = w, high = false) {
  const m = mesh(p, high ? detail : Math.max(w, h, d) < 0.125 ? small : egg, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function curve(p, c, r, points, steps = 10) {
  const path = new T.CatmullRomCurve3(points.map((a) => new V(...a)));
  return mesh(p, new T.TubeGeometry(path, steps, r, 8), c);
}
// Bake rigid parts into a single indexed mesh. Moving limbs stay independent.
const painted = new T.MeshPhongMaterial({ vertexColors: true, shininess: 20, specular: 0x211629 });
// Candy-colored edge light on curved surfaces.
painted.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float edge=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
    outgoingLight+=edge*vec3(.15,.12,.19);
    #include <opaque_fragment>`,
  );
};
export function bake(g) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    v = new V(),
    mat = new T.Matrix4(),
    nm = new T.Matrix3();
  const pos = [],
    norm = [],
    colors = [],
    indices = [];
  g.traverse((m) => {
    if (!m.isMesh) return;
    mat.multiplyMatrices(inv, m.matrixWorld);
    nm.getNormalMatrix(mat);
    const { position, normal, color } = m.geometry.attributes,
      idx = m.geometry.index;
    const start = pos.length / 3;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat).toArray(pos, pos.length);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(nm).toArray(norm, norm.length);
      if (color) v.fromBufferAttribute(color, i).toArray(colors, colors.length);
      else m.material.color.toArray(colors, colors.length);
    }
    for (let i = 0; i < (idx?.count ?? position.count); i++) indices.push(start + (idx ? idx.getX(i) : i));
  });
  const geo = new T.BufferGeometry();
  for (const [key, a] of Object.entries({ position: pos, normal: norm, color: colors }))
    geo.setAttribute(key, new T.Float32BufferAttribute(a, 3));
  geo.setIndex(indices);
  g.clear();
  return mesh(g, geo, painted);
}

export function texture(draw, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.scale(size / 128, size / 128);
  draw(ctx);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const shade = texture((ctx) => {
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, '#482963c9');
  grad.addColorStop(0.55, '#36416d80');
  grad.addColorStop(1, '#24558800');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
});
const shadowMat = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false });
const plane = new T.PlaneGeometry(1, 1);
export function shadow(p, w, d = w, x = 0, z = 0) {
  const m = mesh(p, plane, shadowMat, x, 0.018, z);
  m.rotation.x = -PI / 2;
  m.scale.set(w, d, 1);
  return m;
}
export const clock = { value: 0 },
  offset = { value: new T.Vector2() };
const floor = new T.Mesh(
  new T.PlaneGeometry(90, 90),
  new T.ShaderMaterial({
    uniforms: { clock, offset },
    vertexShader: `
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    varying vec3 world;
    uniform float clock;
    uniform vec2 offset;
    float hash(vec2 p){return fract(sin(dot(mod(p,vec2(12.,10.)),vec2(57.3,95.7)))*4375.17);}
    float noise(vec2 p){
      vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 p=world.xz+mod(offset,vec2(36.,30.));
      float t=clock*.55;
      float banks=noise(p)*.26+.74*noise(p/3.+31.);
      float ripple=sin(p.y*12.56637+2.*sin((p.x+p.y)*2.094395)+noise(p*2.)*4.);
      vec3 sand=mix(vec3(.39,.82,.78),vec3(1.,.88,.69),smoothstep(.24,.52,banks));
      sand+=.028*ripple+.055*(noise(p*4.)-.5)+.045*(hash(floor(p*95.))-.5);
      vec2 q=p*2.094395+.45*sin(p.yx*2.094395+t)+.3*sin(p*3.141593-t*.8);
      float light=sin(q.x+t)+sin(q.y)+sin(q.x+q.y-t)+.5*sin(q.x-q.y+t*.6);
      sand+=vec3(.95,1.,.78)*(.18*pow(1.-min(1.,abs(light)*.85),4.)+.05*light);
      float dist=length(cameraPosition-world);
      float fog=.12+.88*smoothstep(8.8,22.,dist);
      gl_FragColor=vec4(mix(sand,vec3(.086,.694,.80),fog),1.);
    }`,
  }),
);
floor.rotation.x = -PI / 2;
scene.add(floor);
// Soft shafts of light from the surface, fading out near the sand.
const rays = new T.Mesh(
  plane,
  new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { clock },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
    fragmentShader: `varying vec2 v;uniform float clock;
    void main(){
      float x=v.x-.28*v.y+.01*sin(clock*.4+v.y*3.);
      float a=sin(x*37.+clock*.3)+sin(x*69.-clock*.24)+.7*cos(x*101.);
      float sun=pow(v.y,3.8)*(.105+.061*a)+pow(v.y,12.)*.19;
      gl_FragColor=vec4(.9,1.,.88,max(0.,sun));
    }`,
  }),
);
rays.renderOrder = 12;
rays.frustumCulled = false;
scene.add(rays);

export function star(p, x, y, z, r, c) {
  const g = group(p, x, y, z);
  for (let i = 0; i < 5; i++) {
    const arm = group(g);
    arm.rotation.z = (i * TAU) / 5;
    ball(arm, c, 0, 0.35 * r, 0, 0.255 * r, 0.64 * r, 0.21 * r);
    ball(arm, 0xffeda0, 0, 0.58 * r, 0.175 * r, 0.063 * r);
  }
  ball(g, c, 0, 0, 0, r * 0.44, r * 0.44, r * 0.27);
  return g;
}

function kelp(p, x, z, h, c, tilt) {
  const blade = group(p, x, 0, z);
  blade.rotation.z = tilt;
  blade.rotation.y = rand(-1, 1);
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 7 }, (_, i) => new V(0.11 * sin(i * 1.3) * h, (i * h) / 6, 0.04 * h * cos(i * 1.4))),
  );
  const geo = new T.TubeGeometry(path, 14, 0.1, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = Math.floor(i / 7) / 14,
      a = ((i % 7) * TAU) / 6,
      mid = path.getPointAt(t);
    const w = h * (0.015 + 0.075 * Math.pow(sin(PI * t), 0.55));
    pos.setXYZ(i, mid.x + w * cos(a), mid.y, mid.z + w * 0.38 * sin(a));
  }
  geo.computeVertexNormals();
  mesh(blade, geo, c);
}
function antler(p, c, x, y, z, h) {
  const g = group(p, x, y, z);
  g.scale.setScalar(h);
  g.rotation.y = rand(-0.6, 0.6);
  function limb(points, r) {
    curve(g, c, r, points, 7);
    ball(g, c, ...points.at(-1), r);
  }
  limb(
    [
      [0, 0, 0],
      [0.03, 0.45, 0],
      [-0.05, 0.73, 0],
      [0.01, 1, 0],
    ],
    0.082,
  );
  for (const s of [-1, 1]) {
    const b = rand(0.25, 0.55);
    limb(
      [
        [0, b, 0],
        [s * 0.25, b + 0.06, 0.05],
        [s * 0.32, b + 0.35, 0.04],
      ],
      0.068,
    );
    limb(
      [
        [s * 0.3, b + 0.18, 0.04],
        [s * 0.46, b + 0.2, 0.08],
        [s * 0.5, b + 0.34, 0.09],
      ],
      0.05,
    );
    limb(
      [
        [0, b + 0.32, 0],
        [s * 0.14, b + 0.46, -0.09],
        [s * 0.17, b + 0.6, -0.07],
      ],
      0.05,
    );
  }
}
function sponge(p, x, z, h, c) {
  const g = group(p, x, 0, z);
  g.rotation.z = rand(-0.36, 0.36);
  mesh(g, new T.CylinderGeometry(0.157, 0.105, h, 12), c, 0, h / 2);
  mesh(g, new T.TorusGeometry(0.131, 0.039, 7, 14), c, 0, h).rotation.x = PI / 2;
  ball(g, 0x8a3f77, 0, h + 0.004, 0, 0.118, 0.008, 0.118);
}
const pinks = [0xff5c69, 0xff806b, 0xff8cba, 0xf25d99],
  purples = [0x8662cb, 0xc76bde, 0x8759af];
const greens = [0x088c80, 0x2cc994, 0x74d969, 0x11b6a9, 0x149884];
export function garden(kind) {
  const g = group();
  for (let i = 0; i < 6; i++) {
    const r = rand(0.32, 0.74);
    ball(
      g,
      pick([0x5985a4, 0x467793, 0x668caa, 0x7286ae]),
      rand(-0.82, 0.82),
      0.08,
      rand(-0.38, 0.38),
      r,
      r * rand(0.5, 1),
      r * 0.7,
    ).rotation.z = rand(-0.4, 0.4);
  }
  for (let i = 0; i < 8; i++)
    kelp(g, rand(-0.8, 0.8), rand(-0.65, -0.3), rand(0.92, 2.36), pick(greens), rand(-0.58, 0.58));
  const c = pick(pinks),
    d = kind % 2 ? pick(purples) : 0xffb637;
  antler(g, c, -0.38, 0.23, 0.16, rand(1.2, 1.65));
  antler(g, kind % 2 ? 0xff995c : 0xff88a0, 0.56, 0.25, -0.1, rand(0.82, 1.2));
  for (let i = 0; i < 5; i++) sponge(g, 0.18 + i * 0.16, 0.35 + rand(-0.15, 0.13), rand(0.46, 1.04), d);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    ball(
      g,
      pick([0xffc646, 0xff9d54, 0xff7779]),
      -0.58 + 0.37 * cos(a),
      rand(0.19, 0.45),
      0.46 + 0.24 * sin(a),
      0.115,
      rand(0.17, 0.32),
      0.11,
    ).rotation.z = -cos(a) * 0.5;
  }
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1;
    ball(g, pick(greens), s * 1, 0.16, 0.28, 0.095, rand(0.26, 0.55), 0.085).rotation.z = rand(-1.2, 1.2);
  }
  bake(g);
  return g;
}
export function scatter() {
  const g = group();
  for (let i = 0; i < 32; i++) {
    const x = rand(-2.9, 2.9),
      z = rand(-2.9, 2.9),
      r = rand(0.025, 0.11);
    ball(g, pick([0xffefc0, 0xf3bb83, 0xe09f83, 0x92b4ba]), x, 0.01, z, r, r * 0.55, r * 0.7);
  }
  for (let i = 0; i < 5; i++) {
    const x = rand(-2.5, 2.5),
      z = rand(-2.5, 2.5);
    for (let j = -2; j <= 2; j++)
      ball(g, pick(greens), x + j * 0.07, 0.09, z + rand(-0.1, 0.1), 0.061, rand(0.15, 0.35), 0.06).rotation.z =
        -j * 0.48;
  }
  star(g, rand(-2, 2), 0.074, rand(-2, 2), rand(0.25, 0.42), pick(pinks)).rotation.x = -PI / 2;
  const shell = group(g, rand(-2, 2), 0.06, rand(-2, 2));
  shell.rotation.x = -1.42;
  shell.rotation.z = rand(0, 6);
  for (let i = -3; i <= 3; i++) {
    const a = group(shell);
    a.rotation.z = i * 0.29;
    ball(a, i % 2 ? 0xffbdab : 0xffe4be, 0, 0.17, 0, 0.064, 0.21, 0.065);
  }
  bake(g);
  return g;
}
