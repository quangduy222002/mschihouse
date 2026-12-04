import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const $ = id => document.getElementById(id);
const DEG = Math.PI / 180;
// Floor levels from the permit section: ground, mezzanine, 2nd, 3rd, 4th, roof slab
const LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85];
const SL = 0.15, TOP = 15.4;
const touch = matchMedia('(pointer: coarse)').matches;
const LITE = touch || (navigator.hardwareConcurrency || 8) <= 4;   // phones and weak machines start in "Nhanh" quality
if (touch) { document.body.classList.add('touch'); $('keysDesk').hidden = true; $('keysTouch').hidden = false; }

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdfe7ea, 50, 140);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 300);
camera.rotation.order = 'YXZ';
scene.add(new THREE.HemisphereLight(0xfff7ec, 0xe6dccd, 0.95));
const sun = new THREE.DirectionalLight(0xffeed6, 2.8);
sun.position.set(36, 32, -12); sun.target.position.set(6, 5, 2.35);
scene.add(sun, sun.target);
sun.castShadow = true;
{ const c = sun.shadow.camera; c.left = -17; c.right = 17; c.top = 17; c.bottom = -17; c.near = 1; c.far = 100; }
sun.shadow.mapSize.set(LITE ? 1024 : 4096, LITE ? 1024 : 4096);
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
{ // gradient sky dome
  const g = new THREE.SphereGeometry(200, 32, 16);
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color(0x7fa9c9)}, mid: {value: new THREE.Color(0xc9dce6)}, bot: {value: new THREE.Color(0xeee6da)}},
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, mid, bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.6)) : mix(mid, bot, pow(-h, 0.5)); gl_FragColor = vec4(c, 1.0); }'});
  const sky = new THREE.Mesh(g, m); sky.position.set(7, 0, 2); sky.renderOrder = -1; sky.userData.noAO = true; sky.frustumCulled = false; scene.add(sky);
}

// ---------- procedural textures ----------
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function cv(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rep = (t, x, y = x) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
const texWood = cv(512, 512, (g, w, h) => {
  const n = 6, ph = h / n;
  for (let i = 0; i < n; i++) {
    const y = i * ph; let x = -rnd() * 200;
    while (x < w) {
      const len = 160 + rnd() * 240, c = 205 + rnd() * 20;
      g.fillStyle = `rgb(${c|0},${c*0.84|0},${c*0.67|0})`; g.fillRect(x, y, len, ph);
      g.strokeStyle = 'rgba(110,75,40,.11)'; g.lineWidth = 1.2;
      for (let k = 0; k < 8; k++) { const yy = y + rnd() * ph; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * .3, yy + 3, x + len * .6, yy - 3, x + len, yy); g.stroke(); }
      g.fillStyle = 'rgba(80,52,28,.35)'; g.fillRect(x, y, 2, ph); x += len;
    }
    g.fillStyle = 'rgba(80,52,28,.32)'; g.fillRect(0, y, w, 2);
  }
});
texWood.repeat.set(0.5, 0.5);
const grain = (base, dark) => cv(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = dark; g.lineWidth = 1;
  for (let i = 0; i < 60; i++) { const x = rnd() * w; g.globalAlpha = .08 + rnd() * .12; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * .3, x - 8, h * .6, x + 4, h); g.stroke(); }
  g.globalAlpha = 1;
});
const texOak = grain('#cfab80', '#7a5634'), texWalnut = grain('#8e6a4b', '#3e2716');
const noise = (base, spots, a, n = 3000, s = 3) => cv(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillStyle = spots[i % spots.length]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * s + .5, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const texPlaster = noise('#eadfd3', ['#ddd0c1', '#f3eadf', '#e2d5c6'], .14, 2500, 5);
const texFabric = cv(128, 128, (g, w, h) => { g.fillStyle = '#ddd3c6'; g.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 2) { g.fillStyle = i % 4 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.06)'; g.fillRect(0, i, w, 1); g.fillRect(i, 0, 1, h); } });
const texTerr = cv(512, 512, (g, w, h) => {
  g.fillStyle = '#e3ded6'; g.fillRect(0, 0, w, h);
  const cols = ['#bdb5a9', '#cfc5b6', '#a19a90', '#f1ece5', '#cdb79c'];
  for (let i = 0; i < 2600; i++) { g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 3 + .6, 0, 7); g.fill(); }
});
texTerr.repeat.set(0.4, 0.4);
const tileTex = (cols, nx, ny, grout, lw = 3) => cv(256, 256, (g, w, h) => {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = cols[(i + j) % cols.length]; g.fillRect(i * w / nx, j * h / ny, w / nx, h / ny); }
  g.strokeStyle = grout; g.lineWidth = lw;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * w / nx, 0); g.lineTo(i * w / nx, h); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * h / ny); g.lineTo(w, j * h / ny); g.stroke(); }
});
const texTile = tileTex(['#efece7', '#ebe7e1'], 4, 4, '#cbc4bb'); texTile.repeat.set(0.83, 0.83);
const texMosaic = tileTex(['#f2f0ec', '#f2f0ec', '#1f1f1f', '#f2f0ec'], 8, 8, '#d6d2cc', 2); texMosaic.repeat.set(1.6, 1.6);
const texPinkT = tileTex(['#e9cfc7', '#e4c7be'], 4, 8, '#f3e7e2', 3); texPinkT.repeat.set(1.2, 1.2);
const texSub = tileTex(['#f3f1ec', '#eeebe5'], 3, 9, '#d9d3cb', 3);
const texPaver = tileTex(['#a8a29a', '#b1aba3', '#9f9991'], 6, 6, '#7f7a73', 4); texPaver.repeat.set(.5, .5);
const texLat = cv(256, 512, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000';
  const cx = 3, cy = 7, pw = w / cx, ph = h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const x = i * pw + pw * .17, y = j * ph + ph * .17, sw = pw * .66, sh = ph * .66;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, sw, sh, 16); else g.rect(x, y, sw, sh); g.fill();
  }
}, false);
const texWin = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    g.fillStyle = rnd() > .5 ? '#6f7d86' : '#8d9aa2'; g.fillRect(34 + i * 128, 30 + j * 128, 62, 64);
    g.fillStyle = '#e9e6e0'; g.fillRect(62 + i * 128, 30 + j * 128, 4, 64);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(28 + i * 128, 94 + j * 128, 74, 6);
    if (rnd() > .5) { g.fillStyle = '#3a3a3a'; for (let k = 0; k < 8; k++) g.fillRect(30 + i * 128 + k * 9, 100 + j * 128, 2, 14); }
  }
});
const texArt = cv(256, 320, (g, w, h) => {
  g.fillStyle = '#efe6da'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c98c6a'; g.beginPath(); g.arc(w * .62, h * .36, 48, 0, 7); g.fill();
  g.fillStyle = '#9aa88a'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .45, w * .55, h * .8); g.quadraticCurveTo(w * .8, h * .55, w, h * .75); g.lineTo(w, h); g.fill();
  g.fillStyle = '#d9c3a8'; g.fillRect(w * .18, h * .2, 54, 110);
});

// ---------- materials (palette taken from the renders) ----------
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .85}, o));
const M = {
  plaster: std(0xffffff, {map: rep(texPlaster, .35), roughness: .95}), shellP: std(0xffffff, {map: texPlaster, roughness: .95}),
  wall: std(0xf2ede6, {roughness: .92}), ceil: std(0xf7f4ef), skirt: std(0xe9e2d8, {roughness: .6}),
  wood: std(0xffffff, {map: texWood, roughness: .5}), terr: std(0xffffff, {map: texTerr, roughness: .35, metalness: .02}),
  tile: std(0xffffff, {map: texTile, roughness: .25}), mosaic: std(0xffffff, {map: texMosaic, roughness: .25}), pinkT: std(0xffffff, {map: texPinkT, roughness: .3}),
  sub: std(0xffffff, {map: texSub, roughness: .25}), deck: std(0xc29d76, {map: rep(texWood, .8), roughness: .75}),
  oak: std(0xffffff, {map: texOak, roughness: .55}), walnut: std(0xffffff, {map: texWalnut, roughness: .5}), sage: std(0xa1ae8d, {roughness: .5}),
  white: std(0xf4f0ea, {roughness: .4}), dark: std(0x3a3734, {roughness: .65}), pink: std(0xe8cfc7), door: std(0xf0ebe3, {roughness: .5}),
  fabric: std(0xffffff, {map: texFabric, roughness: 1}), fabric2: std(0xb7a48f, {map: texFabric, roughness: 1}), linen: std(0xf6f1ea, {roughness: 1}), grey: std(0xb9b3ab, {roughness: 1}),
  glass: new THREE.MeshStandardMaterial({color: 0xd6eaee, transparent: true, opacity: .18, roughness: .03, metalness: .2, depthWrite: false, side: THREE.DoubleSide}),
  sheer: new THREE.MeshStandardMaterial({color: 0xfbf8f3, transparent: true, opacity: .62, roughness: 1, side: THREE.DoubleSide, depthWrite: false}),
  mirror: std(0xd4dcdf, {metalness: .55, roughness: .1}),
  black: std(0x262422, {metalness: .5, roughness: .45}), chrome: std(0xdadada, {metalness: .95, roughness: .15}), brass: std(0xc9a45a, {metalness: .85, roughness: .3}),
  leaf: std(0x5f8442, {roughness: .7, side: THREE.DoubleSide}), leaf2: std(0x84a456, {roughness: .7, side: THREE.DoubleSide}),
  flower: std(0xd7668f, {flatShading: true}), bark: std(0x7a6352), pot: std(0xd8c8b3), potT: std(0xc28e6c), soil: std(0x4f3d2f), cactus: std(0x6f8f55),
  conc: std(0xbdb7af, {roughness: 1}), paver: std(0xffffff, {map: texPaver, roughness: 1}), screen: std(0x121212, {roughness: .15, metalness: .3}),
  lamp: new THREE.MeshBasicMaterial({color: 0xfff4df}), led: new THREE.MeshBasicMaterial({color: 0xffe0b3}),
  shade: std(0xf3e9da, {emissive: 0xffd9a0, emissiveIntensity: .55, roughness: 1}),
  gate: std(0xbb9c7a, {alphaMap: texLat, alphaTest: .5, side: THREE.DoubleSide, roughness: .7}),
  art: std(0xffffff, {map: texArt, roughness: .9}),
  car: std(0x15161a, {metalness: .7, roughness: .25}), tint: std(0x22282d, {metalness: .4, roughness: .08}), red: std(0xa8322b, {roughness: .5})
};
M.glass.userData.noAO = M.sheer.userData.noAO = true;

// ---------- scene groups + collision lists ----------
const G = {};
['G', 'M', 'F2', 'F3', 'F4', 'R', 'shell', 'ctx', 'gnd'].forEach(k => { G[k] = new THREE.Group(); scene.add(G[k]); });
const walkable = [], solids = [], ptLights = [];
let cur = G.shell, LY = 0, LH = 2.65;
function add(m, {w = false, s = true, sh = true} = {}) {
  cur.add(m); if (w) walkable.push(m); if (s) solids.push(m);
  m.castShadow = sh; m.receiveShadow = true; return m;
}
function level(k, i) { cur = G[k]; LY = LV[i]; LH = LV[i + 1] - LV[i] - SL; }
function box(x0, x1, y0, y1, z0, z1, mat, o) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return add(m, o);
}
const bx = (x0, x1, y0, y1, z0, z1, mat, o) => box(x0, x1, LY + y0, LY + y1, z0, z1, mat, o);
// rounded box, coordinates relative to the current floor
function rb(x0, x1, y0, y1, z0, z1, mat, r = .04, o) {
  const W = Math.abs(x1 - x0), H = Math.abs(y1 - y0), D = Math.abs(z1 - z0);
  const m = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 2, Math.min(r, W / 2.05, H / 2.05, D / 2.05)), mat);
  m.position.set((x0 + x1) / 2, LY + (y0 + y1) / 2, (z0 + z1) / 2); return add(m, o);
}
function cyl(x, z, r, y0, h, mat, o, seg = 24, rTop) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, h, seg), mat);
  m.position.set(x, y0 + h / 2, z); return add(m, o);
}
function seg(x1, z1, x2, z2, y0, h, mat, t = .1, o = {}) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len + (o.ext || 0), h, t), mat);
  m.position.set((x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2); m.rotation.y = -Math.atan2(dz, dx);
  return add(m, o);
}
// wall on the current floor. gaps: [from, to, side] in metres along the wall; each gap gets a frame,
// a lintel and an open door leaf (side 1 / -1 picks which face it swings to, 0 = no leaf)
function w(x1, z1, x2, z2, gaps = [], mat = M.wall) {
  const len = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / len, uz = (z2 - z1) / len;
  let a = 0; const parts = [];
  for (const [g0, g1, side = 1, dm = M.door] of gaps) {
    if (g0 > a) parts.push([a, g0]);
    const ax = x1 + ux * g0, az = z1 + uz * g0, bx_ = x1 + ux * g1, bz = z1 + uz * g1;
    lintel(ax, az, bx_, bz, mat);
    const hd = Math.min(2.15, LH);
    seg(ax, az, ax + ux * .05, az + uz * .05, LY, hd, M.skirt, .14, {s: false}); seg(bx_ - ux * .05, bz - uz * .05, bx_, bz, LY, hd, M.skirt, .14, {s: false});
    if (LH > 2.2) seg(ax, az, bx_, bz, LY + 2.1, .06, M.skirt, .14, {s: false});
    if (side) {
      // open leaf at 90 degrees: rounded flush leaf, three hinges, black lever handles on both faces
      const nx = -uz * side, nz = ux * side, dw = g1 - g0 - .1, hx = ax + ux * .07, hz = az + uz * .07;
      const lf = seg(hx + nx * .06, hz + nz * .06, hx + nx * (dw + .06), hz + nz * (dw + .06), LY + .01, 2.07, dm, .04, {s: false});
      lf.geometry.dispose(); lf.geometry = new RoundedBoxGeometry(dw, 2.07, .04, 2, .008);
      for (const y of [.25, 1.05, 1.85]) cyl(hx + nx * .045, hz + nz * .045, .009, LY + y, .1, M.black, {s: false, sh: false}, 8);
      const fx = hx + nx * (dw - .02), fz = hz + nz * (dw - .02);
      for (const k of [-1, 1]) {
        const rg = new THREE.CylinderGeometry(.025, .025, .012, 16); rg.rotateX(Math.PI / 2); rg.rotateY(Math.atan2(ux, uz));
        const r = new THREE.Mesh(rg, M.black); r.position.set(fx + ux * .027 * k, LY + 1.02, fz + uz * .027 * k); add(r, {s: false, sh: false});
        const px = fx + ux * .045 * k, pz = fz + uz * .045 * k;
        seg(px - nx * .13, pz - nz * .13, px + nx * .01, pz + nz * .01, LY + 1.01, .02, M.black, .018, {s: false, sh: false});
      }
    }
    a = g1;
  }
  if (a < len) parts.push([a, len]);
  for (const [p0, p1] of parts) {
    seg(x1 + ux * p0, z1 + uz * p0, x1 + ux * p1, z1 + uz * p1, LY, LH, mat, .1, {ext: .1});
    if (mat === M.wall && p1 - p0 > .12) seg(x1 + ux * p0, z1 + uz * p0, x1 + ux * p1, z1 + uz * p1, LY, .09, M.skirt, .124, {s: false});
  }
}
function lintel(x1, z1, x2, z2, mat = M.wall) { if (LH > 2.25) seg(x1, z1, x2, z2, LY + 2.15, LH - 2.15, mat, .1); }
function arcW(cx, cz, r, a0, a1, mat = M.wall, y0 = LY, h = LH, t = .1, o = {}) {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r / .16));
  for (let i = 0; i < n; i++) {
    const A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n;
    seg(cx + r * Math.sin(A), cz + r * Math.cos(A), cx + r * Math.sin(B), cz + r * Math.cos(B), y0, h, mat, t, Object.assign({ext: .03}, o));
  }
}
const glassW = (x1, z1, x2, z2, mull = 1.2) => {
  seg(x1, z1, x2, z2, LY, LH, M.glass, .02, {sh: false});
  seg(x1, z1, x2, z2, LY, .05, M.black, .06, {s: false}); seg(x1, z1, x2, z2, LY + LH - .05, .05, M.black, .06, {s: false});
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / mull));
  for (let i = 0; i <= n; i++) { const f = i / n, x = x1 + (x2 - x1) * f, z = z1 + (z2 - z1) * f; box(x - .025, x + .025, LY, LY + LH, z - .025, z + .025, M.black, {s: false}); }
};
function rail(x1, z1, x2, z2) {
  seg(x1, z1, x2, z2, LY + .02, .96, M.glass, .02, {sh: false});
  const m = seg(x1, z1, x2, z2, LY + .98, .05, M.oak, .06, {s: false}); m.geometry = new RoundedBoxGeometry(Math.hypot(x2 - x1, z2 - z1), .05, .06, 2, .02);
  seg(x1, z1, x2, z2, LY, .025, M.black, .04, {s: false});
}
function railArc(cx, cz, r, a0, a1) { arcW(cx, cz, r, a0, a1, M.glass, LY + .02, .96, .02, {sh: false}); arcW(cx, cz, r, a0, a1, M.oak, LY + .98, .05, .06, {s: false}); }

// horizontal outlines: points are [x, z]; the shape is drawn as (x, -z) and turned flat
function poly(pts) { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath(); return s; }
const rectP = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const circP = (cx, cz, r, n = 36, a0 = 0, a1 = Math.PI * 2) => Array.from({length: n}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.sin(a), cz + r * Math.cos(a)]; });
function slab(y, outline, holes, floorMat, o = {}) {
  const s = poly(outline);
  for (const h of holes) { const p = new THREE.Path(); h.forEach(([x, z], i) => i ? p.lineTo(x, -z) : p.moveTo(x, -z)); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, {depth: SL, bevelEnabled: false, curveSegments: 1}); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, o.under || M.ceil); m.position.y = y - SL; add(m, {w: true, s: false});
  if (floorMat) { const fg = new THREE.ShapeGeometry(s); fg.rotateX(-Math.PI / 2); const f = new THREE.Mesh(fg, floorMat); f.position.y = y + .003; add(f, {w: true, s: false, sh: false}); }
}
function patch(x0, x1, z0, z1, mat, dy = .006) { const g = new THREE.ShapeGeometry(poly(rectP(x0, x1, z0, z1))); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + dy; add(m, {s: false, sh: false}); return m; }
// wall tiles: a thin tiled skin in front of a wall, [x0,x1] x [z0,z1] footprint, height h
function skin(x0, x1, z0, z1, h, mat, y0 = 0) { const m = bx(x0, x1, y0, y0 + h, z0, z1, mat, {s: false, sh: false}); const sx = Math.max(x1 - x0, z1 - z0); m.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? h : sx) / 1.2; }); return m; }
// recessed downlights; a few become real point lights on capable devices
function lamps(list, real = []) {
  for (const [x, z] of list) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.07, 20), M.lamp); m.rotation.x = Math.PI / 2; m.position.set(x, LY + LH - .007, z); add(m, {s: false, sh: false});
    const r = new THREE.Mesh(new THREE.RingGeometry(.07, .095, 20), M.white); r.rotation.x = Math.PI / 2; r.position.set(x, LY + LH - .006, z); add(r, {s: false, sh: false});
  }
  if (!LITE) for (const [x, z, i = 3] of real) { const l = new THREE.PointLight(0xffd6a0, i, 7, 1.6); l.position.set(x, LY + LH - .35, z); cur.add(l); ptLights.push(l); }
}
// cove ceiling: dropped panel with a warm LED line around it, like the renders
function cove(x0, x1, z0, z1, inset = .32) {
  const y = LH - .16; bx(x0 + inset, x1 - inset, y, y + .07, z0 + inset, z1 - inset, M.ceil, {s: false});
  for (const [a, b, c, d] of [[x0 + inset - .02, x1 - inset + .02, z0 + inset - .02, z0 + inset], [x0 + inset - .02, x1 - inset + .02, z1 - inset, z1 - inset + .02], [x0 + inset - .02, x0 + inset, z0 + inset, z1 - inset], [x1 - inset, x1 - inset + .02, z0 + inset, z1 - inset]])
    bx(a, b, y + .07, y + .1, c, d, M.led, {s: false, sh: false});
}

// vertical openings in the back wall and front facade, drawn in (z, y); frames are added for glazed ones
const tag = (p, d) => { p.userData = d; return p; };
const hRect = (z0, z1, y0, y1) => { const p = new THREE.Shape(); p.moveTo(z0, y0); p.lineTo(z1, y0); p.lineTo(z1, y1); p.lineTo(z0, y1); p.closePath(); return tag(p, {t: 'r', z0, z1, y0, y1}); };
const hArch = (z0, z1, y0, y1) => { const r = (z1 - z0) / 2, c = z0 + r, ys = y1 - r; const p = new THREE.Shape(); p.moveTo(z0, y0); p.lineTo(z1, y0); p.lineTo(z1, ys); p.absarc(c, ys, r, 0, Math.PI, false); p.lineTo(z0, y0); return tag(p, {t: 'a', z0, z1, y0, y1}); };
const hCirc = (cz, cy, r) => { const p = new THREE.Shape(); p.absarc(cz, cy, r, 0, Math.PI * 2, false); return tag(p, {t: 'c', cz, cy, r}); };
function facadeWall(outline, holes, xFace, t, mat, frameMat = M.black) {
  for (const h of holes) outline.holes.push(h.p);
  const g = new THREE.ExtrudeGeometry(outline, {depth: t, bevelEnabled: false, curveSegments: 32}); g.rotateY(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.x = xFace; add(m);
  const xm = xFace - t / 2;
  const flat = (shape, depth, mtl, o) => { const gg = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: 32}); gg.rotateY(-Math.PI / 2); const mm = new THREE.Mesh(gg, mtl); mm.position.x = xm + depth / 2; add(mm, o); };
  for (const h of holes) {
    if (h.glass) { const gg = new THREE.ShapeGeometry(h.glass === true ? h.p : h.glass, 32); gg.rotateY(-Math.PI / 2); const gm = new THREE.Mesh(gg, M.glass); gm.position.x = xm; add(gm, {sh: false}); }
    if (h.ring) { const r = new THREE.Mesh(new THREE.TorusGeometry(h.ring[2], .055, 10, 64), M.oak); r.rotation.y = Math.PI / 2; r.position.set(xm, h.ring[1], h.ring[0]); add(r, {s: false}); }
    const d = (h.glass === true ? h.p : h.glass)?.userData; if (!d) continue;
    const fw = .05, o = {s: false};
    if (d.t === 'r') {
      const fr = hRect(d.z0, d.z1, d.y0, d.y1); fr.holes.push(hRect(d.z0 + fw, d.z1 - fw, d.y0 + fw, d.y1 - fw)); flat(fr, .07, frameMat, o);
      if (d.z1 - d.z0 > 1.2) box(xm - .03, xm + .03, d.y0, d.y1, (d.z0 + d.z1) / 2 - .02, (d.z0 + d.z1) / 2 + .02, frameMat, o);
    } else if (d.t === 'a') {
      const fr = hArch(d.z0, d.z1, d.y0, d.y1); fr.holes.push(hArch(d.z0 + fw, d.z1 - fw, d.y0 + fw, d.y1 - fw)); flat(fr, .07, frameMat, o);
      const r = (d.z1 - d.z0) / 2, ys = d.y1 - r, c = (d.z0 + d.z1) / 2;
      box(xm - .03, xm + .03, ys - .02, ys + .02, d.z0, d.z1, frameMat, o);
      box(xm - .03, xm + .03, d.y0, d.y1, c - .02, c + .02, frameMat, o);
      if (r > .6) for (const a of [-50, 50]) { const mm = new THREE.Mesh(new THREE.BoxGeometry(.06, r, .04), frameMat); mm.position.set(xm, ys + Math.cos(a * DEG) * r / 2, c + Math.sin(a * DEG) * r / 2); mm.rotation.x = a * DEG; add(mm, o); }
    } else if (d.t === 'c') box(xm - .03, xm + .03, d.cy - .02, d.cy + .02, d.cz - d.r, d.cz + d.r, M.oak, o);
  }
}

// stairs: treads placed along a centre path of lines and arcs (arc points: x = cx + r sin a, z = cz + r cos a);
// rails: 'l' / 'r' adds a glass balustrade with an oak handrail along that edge
// a strip between two polylines of [x, y, z] points (walls that follow a stair, soffits); uv in metres / 1.2
function ribbon(A, B, mat, o = {}, uScale = 1.2) {
  const pos = [], uv = [], idx = []; let u = 0;
  for (let i = 0; i < A.length; i++) {
    if (i) u += Math.hypot(A[i][0] - A[i - 1][0], A[i][2] - A[i - 1][2]);
    pos.push(...A[i], ...B[i]); uv.push(u / uScale, A[i][1] / 1.2, u / uScale, B[i][1] / 1.2);
    if (i) { const j = i * 2; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return add(new THREE.Mesh(g, mat), o);
}
// Stairs along a path of straight ({a, b}) and arc ({c, r, a0, a1}) segments, the path being the stair's centre line.
// A segment may carry n, its own tread count (two big winders in a turn, normal treads on a straight); otherwise the
// treads are spread evenly. rails: sides ('l' = index 0 of edge(), 'r') that get a balustrade.
// so.solid is the upper-floor style of the renders: oak-clad steps, a smooth plaster soffit underneath, thick plaster
// balustrades with a rounded top that roll down to the floor at the foot of the flight (so.foot metres past the first
// riser). so.wall: sides against a wall, closed by a plaster stringer; so.slat: a side with the oak slat wainscot.
function stair(segs, wid, base, rise, n, rails = '', so = {}) {
  const lens = segs.map(s => s.c ? s.r * Math.abs(s.a1 - s.a0) : Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]));
  const L = lens.reduce((a, b) => a + b, 0), D0 = [0], N0 = [0], cnt = segs.every(s => s.n) ? segs.map(s => s.n) : null;
  lens.forEach(l => D0.push(D0[D0.length - 1] + l)); if (cnt) cnt.forEach(c => N0.push(N0[N0.length - 1] + c));
  const dAt = i => { if (!cnt) return i * L / n; let k = 0; while (k < segs.length - 1 && i > N0[k + 1]) k++; return D0[k] + lens[k] * (i - N0[k]) / cnt[k]; };
  const iAt = d => { if (!cnt) return d / L * n; let k = 0; while (k < segs.length - 1 && d > D0[k + 1]) k++; return N0[k] + cnt[k] * (d - D0[k]) / lens[k]; };
  const at = d => {
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (d <= lens[i] + 1e-6 || i === segs.length - 1) {
        let f = d / lens[i]; if (i || s.c || d > 0) f = Math.min(1, Math.max(0, f)); // a straight first flight runs on backwards
        if (s.c) { const a = s.a0 + (s.a1 - s.a0) * f, sg = Math.sign(s.a1 - s.a0); return {p: [s.c[0] + s.r * Math.sin(a), s.c[1] + s.r * Math.cos(a)], t: [sg * Math.cos(a), -sg * Math.sin(a)]}; }
        const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1];
        return {p: [s.a[0] + dx * f, s.a[1] + dz * f], t: [dx / lens[i], dz / lens[i]]};
      }
      d -= lens[i];
    }
  };
  const edge = (d, k = 1) => { const {p, t} = at(d); const nx = -t[1], nz = t[0]; return [[p[0] + nx * wid / 2 * k, p[1] + nz * wid / 2 * k], [p[0] - nx * wid / 2 * k, p[1] - nz * wid / 2 * k]]; };
  const samples = (d0, d1, step = .06) => { const N = Math.max(1, Math.ceil((d1 - d0) / step)); return Array.from({length: N + 1}, (_, i) => d0 + (d1 - d0) * i / N); };
  if (!so.solid) {
    for (let i = 0; i < n; i++) {
      const [a, b] = edge(dAt(i)), [c, e] = edge(dAt(i + 1));
      const top = base + (i + 1) * rise, dep = so.thin ? .055 : rise + .09;
      const g = new THREE.ExtrudeGeometry(poly([a, b, e, c]), {depth: dep, bevelEnabled: false}); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, so.mat || [M.oak, M.white]); m.position.y = top - dep; add(m, {w: true, s: false});
    }
    for (const side of rails) {
      const k = side === 'l' ? 0 : 1, N = Math.ceil(L / .08) + 1, pos = [], idx = [], pts = [];
      for (let i = 0; i < N; i++) {
        const d = Math.min(L, i * L / (N - 1)), q = edge(d, .97)[k], y = base + rise + (n - 1) * rise * d / L;
        pos.push(q[0], y - (so.rm && !(side === 'r' && so.rmR === M.glass) ? so.drop ?? .3 : 0), q[1], q[0], y + .9, q[1]); pts.push(new THREE.Vector3(q[0], y + .93, q[1]));
        if (i) { const j = i * 2; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
      const rm = side === 'r' && so.rmR ? so.rmR : so.rm;
      if (rm && rm !== M.glass) { add(new THREE.Mesh(g, rm)); }
      else add(new THREE.Mesh(g, M.glass), {sh: false});
      if (!so.rm || so.cap || rm === M.glass) add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, so.cap ? .035 : .025, 8), M.oak), {s: false});
    }
    return;
  }
  // ---- solid style ----
  // each step: an oak tread slab with a 2.5 cm nosing over a recessed oak riser block; outlines follow arcs, so winders
  // keep their curved edges
  const outl = (d0, d1) => { const ds = samples(d0, d1, .12), out = []; ds.forEach(d => out.push(edge(d)[0])); ds.slice().reverse().forEach(d => out.push(edge(d)[1])); return poly(out); };
  for (let i = 0; i < n; i++) {
    const top = base + (i + 1) * rise, d0 = dAt(i), d1 = dAt(i + 1);
    for (const [sh, y0, y1, w] of [[outl(d0 + .025, d1), top - rise - .03, top - .04, false], [outl(d0, d1), top - .04, top, true]]) {
      const g = new THREE.ExtrudeGeometry(sh, {depth: y1 - y0, bevelEnabled: false, curveSegments: 1}); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, M.oak); m.position.y = y0; add(m, {w, s: false});
    }
  }
  if (so.arrive > base + n * rise) { const [a, b] = edge(L); ribbon([[a[0], base + n * rise - .05, a[1]], [b[0], base + n * rise - .05, b[1]]], [[a[0], so.arrive, a[1]], [b[0], so.arrive, b[1]]], M.oakD, {s: false}); }
  const nose = d => base + rise * (Math.min(n, iAt(Math.max(0, d))) + 1);         // line through the nosings
  const soff = d => Math.max(base - .1, base + rise * (iAt(Math.max(0, d)) - 1) - .04); // smooth soffit just under the blocks
  const all = samples(0, L);
  ribbon(all.map(d => { const [p] = edge(d, 1.0); return [p[0], soff(d), p[1]]; }), all.map(d => { const [, p] = edge(d, 1.0); return [p[0], soff(d), p[1]]; }), M.wallD, {s: false});
  const T = .1, kOut = 1 + 2 * T / wid, foot = so.foot ?? .25, segs0Straight = !segs[0].c;
  for (const side of 'lr') {
    const k = side === 'l' ? 0 : 1;
    if (rails.includes(side)) {
      // thick plaster balustrade: inner face, outer face, underside, rounded top; at the foot it rolls down to the floor
      const f0 = segs0Straight ? -foot : 0, ds = samples(f0, L, .05), roll = .55;
      const yTop = d => {
        const h = nose(d) + .9;
        if (d >= f0 + roll) return h;
        const u = (d - f0) / roll, H = nose(f0 + roll) + .9 - base; return base + H * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
      };
      const yBot = d => d <= 0 ? base : soff(d);
      const pin = ds.map(d => edge(d, 1)[k]), pout = ds.map(d => edge(d, kOut)[k]);
      const top = ds.map(yTop), bot = ds.map(yBot);
      ribbon(pin.map((p, i) => [p[0], bot[i], p[1]]), pin.map((p, i) => [p[0], top[i], p[1]]), M.wallD);
      ribbon(pout.map((p, i) => [p[0], bot[i], p[1]]), pout.map((p, i) => [p[0], top[i], p[1]]), M.wallD);
      ribbon(pin.map((p, i) => [p[0], bot[i], p[1]]), pout.map((p, i) => [p[0], bot[i], p[1]]), M.wallD, {s: false});
      const pts = ds.map((d, i) => new THREE.Vector3((pin[i][0] + pout[i][0]) / 2, top[i], (pin[i][1] + pout[i][1]) / 2));
      add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), ds.length * 2, T / 2, 10), M.wall), {s: false});
      const e0 = pin[pin.length - 1], e1 = pout[pout.length - 1]; // closing face at the top end
      ribbon([[e0[0], bot[bot.length - 1], e0[1]], [e1[0], bot[bot.length - 1], e1[1]]], [[e0[0], top[top.length - 1], e0[1]], [e1[0], top[top.length - 1], e1[1]]], M.wallD, {s: false});
    } else if ((so.wall || '').includes(side)) {
      const p = all.map(d => edge(d, 1.0)[k]);
      ribbon(p.map((q, i) => [q[0], soff(all[i]), q[1]]), p.map((q, i) => [q[0], nose(all[i]) + .04, q[1]]), M.wallD, {s: false});
    }
    if ((so.slat || '').includes(side)) {
      // oak slat wainscot on the wall beside the flight, following the pitch
      const p = all.map(d => edge(d, 1 + .03 / wid)[k]);
      ribbon(p.map((q, i) => [q[0], nose(all[i]) - rise + .01, q[1]]), p.map((q, i) => [q[0], nose(all[i]) + .95, q[1]]), M.fluteD, {s: false}, .96);
    }
  }
}

// ---------- furniture ----------
const DIR = {'+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1]};
// orient helper: local box (a along the facing axis, b across) around point (x, z)
function obox(x, z, f, a0, a1, b0, b1, y0, y1, mat, r = 0, o) {
  const [dx, dz] = DIR[f]; let X0, X1, Z0, Z1;
  if (dx) { X0 = x + dx * a0; X1 = x + dx * a1; Z0 = z + b0; Z1 = z + b1; } else { Z0 = z + dz * a0; Z1 = z + dz * a1; X0 = x + b0; X1 = x + b1; }
  return r ? rb(Math.min(X0, X1), Math.max(X0, X1), y0, y1, Math.min(Z0, Z1), Math.max(Z0, Z1), mat, r, o) : bx(Math.min(X0, X1), Math.max(X0, X1), y0, y1, Math.min(Z0, Z1), Math.max(Z0, Z1), mat, o);
}
function bed(x0, x1, z0, z1, head, acc = M.fabric2) {
  const X = head[1] === 'x', sg = head[0] === '-' ? -1 : 1;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = X ? x1 - x0 : z1 - z0, Wd = X ? z1 - z0 : x1 - x0;
  const hx = X ? (sg < 0 ? x0 : x1) : cx, hz = X ? cz : (sg < 0 ? z0 : z1), f = (sg < 0 ? '+' : '-') + head[1];
  obox(hx, hz, f, 0, L, -Wd / 2, Wd / 2, .06, .32, M.oak, .03);
  obox(hx, hz, f, .03, L - .02, -Wd / 2 + .03, Wd / 2 - .03, .32, .56, M.linen, .08);
  obox(hx, hz, f, L * .45, L + .02, -Wd / 2 - .02, Wd / 2 + .02, .5, .6, acc, .05, {s: false});
  obox(hx, hz, f, L * .82, L + .03, -Wd / 2 - .03, Wd / 2 + .03, .58, .62, M.linen, .02, {s: false});
  obox(hx, hz, f, -.1, 0, -Wd / 2 - .06, Wd / 2 + .06, 0, 1.15, acc, .05);
  for (const k of [-.25, .25]) obox(hx, hz, f, .08, .42, Wd * k - .3, Wd * k + .3, .56, .74, M.white, .07, {s: false});
  obox(hx, hz, f, .1, .38, -.22, .22, .58, .78, acc, .06, {s: false});
  for (const k of [-1, 1]) { const nx = X ? hx + (sg < 0 ? .25 : -.25) : hx + k * (Wd / 2 + .3), nz = X ? hz + k * (Wd / 2 + .3) : hz + (sg < 0 ? .25 : -.25);
    rb(nx - .22, nx + .22, 0, .5, nz - .2, nz + .2, M.oak, .03); lampT(nx, nz, .5); }
}
function lampT(x, z, y) { cyl(x, z, .06, LY + y, .03, M.brass, {s: false}, 16); cyl(x, z, .012, LY + y, .28, M.brass, {s: false}, 8); cyl(x, z, .12, LY + y + .2, .16, M.shade, {s: false, sh: false}, 20, .09); }
function toilet(x, z, f) {
  const [dx, dz] = DIR[f];
  const g = new THREE.CylinderGeometry(.2, .15, .4, 24); g.scale(dx ? 1.25 : 1, 1, dx ? 1 : 1.25);
  const m = new THREE.Mesh(g, M.white); m.position.set(x + dx * .03, LY + .2, z + dz * .03); add(m);
  obox(x, z, f, -.06, .3, -.19, .19, .4, .45, M.white, .02, {s: false});
  obox(x, z, f, -.38, -.18, -.22, .22, .1, .82, M.white, .03);
  cyl(x - dx * .28, z - dz * .28, .018, LY + .82, .015, M.chrome, {s: false}, 10);
}
function vanity(x0, x1, z0, z1, mat = M.walnut, wallSide = null) {
  rb(x0, x1, .3, .8, z0, z1, mat, .02); rb(x0 - .01, x1 + .01, .8, .83, z0 - .01, z1 + .01, M.white, .01);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.19, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.white); bowl.rotation.x = Math.PI; bowl.scale.set(1, .6, 1); bowl.position.set(cx, LY + .95, cz); add(bowl, {s: false});
  if (wallSide) { const [dx, dz] = DIR[wallSide], wx = dx ? (dx > 0 ? x1 : x0) : cx, wz = dz ? (dz > 0 ? z1 : z0) : cz;
    cyl(wx - dx * .05, wz - dz * .05, .012, LY + .83, .22, M.chrome, {s: false}, 8);
    const mr = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .02, 40), M.mirror); mr.scale.set(1, 1, 1.35); mr.rotation.set(Math.PI / 2, 0, dx ? Math.PI / 2 : 0);
    if (dx) { mr.rotation.set(0, 0, Math.PI / 2); mr.scale.set(1.35, 1, 1); }
    mr.position.set(wx - dx * .015, LY + 1.55, wz - dz * .015); add(mr, {s: false});
    const fr = new THREE.Mesh(new THREE.TorusGeometry(.33, .018, 8, 48), M.oak); fr.scale.set(1, 1.35, 1); fr.rotation.y = dx ? Math.PI / 2 : 0; fr.position.copy(mr.position); add(fr, {s: false}); }
}
function shower(x, z) { cyl(x, z, .13, LY + 2.08, .015, M.chrome, {s: false}, 24); cyl(x, z, .012, LY + 2.09, LH - 2.09, M.chrome, {s: false}, 8); }
function chair(x, z, f, mat = M.oak) {
  const [dx, dz] = DIR[f];
  for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) cyl(x + a, z + b, .018, LY, .45, M.oak, {s: false}, 8);
  rb(x - .22, x + .22, .43, .49, z - .22, z + .22, mat, .025);
  obox(x, z, f, -.24, -.19, -.21, .21, .49, .88, mat, .02);
}
function desk(x0, x1, z0, z1, mat = M.oak) {
  rb(x0, x1, .72, .76, z0, z1, mat, .01);
  for (const [x, z] of [[x0 + .05, z0 + .05], [x1 - .05, z0 + .05], [x0 + .05, z1 - .05], [x1 - .05, z1 - .05]]) bx(x - .02, x + .02, 0, .72, z - .02, z + .02, M.black);
}
function monitor(x, z, f) { obox(x, z, f, 0, .03, -.3, .3, .95, 1.3, M.screen, 0, {s: false}); obox(x, z, f, .03, .06, -.03, .03, .76, .95, M.chrome, 0, {s: false}); obox(x, z, f, -.12, .14, -.09, .09, .76, .77, M.chrome, 0, {s: false}); }
function wardrobe(x0, x1, z0, z1, h, mat, face, hy = 1.0, hl = .35) {
  rb(x0, x1, 0, h, z0, z1, mat, .015);
  const [dx, dz] = DIR[face], along = dx ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(along / .5));
  for (let i = 1; i < n; i++) { const p = (dx ? z0 : x0) + along * i / n;
    dx ? bx(dx > 0 ? x1 : x0 - .004, dx > 0 ? x1 + .004 : x0, .05, h - .05, p - .003, p + .003, M.grey, {s: false}) : bx(p - .003, p + .003, .05, h - .05, dz > 0 ? z1 : z0 - .004, dz > 0 ? z1 + .004 : z0, M.grey, {s: false});
    if (i % 2) dx ? bx(dx > 0 ? x1 : x0 - .03, dx > 0 ? x1 + .03 : x0, hy, hy + hl, p - .06, p - .045, M.brass, {s: false}) : bx(p - .06, p - .045, hy, hy + hl, dz > 0 ? z1 : z0 - .03, dz > 0 ? z1 + .03 : z0, M.brass, {s: false}); }
}
function sofa(x0, x1, z0, z1, back, mat = M.fabric) {
  // back: side the backrest sits on ('-z' etc.)
  const [dx, dz] = DIR[back], X = !!dx;
  rb(x0, x1, .08, .4, z0, z1, mat, .06);
  if (X) { const bx0 = dx < 0 ? x0 : x1 - .22; rb(bx0, bx0 + .22, .4, .82, z0, z1, mat, .08);
    const n = Math.max(2, Math.round((z1 - z0) / .8)); for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n + .03, b = z0 + (z1 - z0) * (i + 1) / n - .03; rb(dx < 0 ? x0 + .22 : x0 + .02, dx < 0 ? x1 - .02 : x1 - .22, .38, .52, a, b, mat, .07, {s: false}); } }
  else { const bz0 = dz < 0 ? z0 : z1 - .22; rb(x0, x1, .4, .82, bz0, bz0 + .22, mat, .08);
    const n = Math.max(2, Math.round((x1 - x0) / .8)); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n + .03, b = x0 + (x1 - x0) * (i + 1) / n - .03; rb(a, b, .38, .52, dz < 0 ? z0 + .22 : z0 + .02, dz < 0 ? z1 - .02 : z1 - .22, mat, .07, {s: false}); } }
}
function curtain(x, z0, z1, y0, h, axis = 'z') {
  const len = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(len, h, Math.ceil(len * 22), 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * .035);
  g.computeVertexNormals(); const m = new THREE.Mesh(g, M.sheer);
  if (axis === 'z') { m.rotation.y = Math.PI / 2; m.position.set(x, LY + y0 + h / 2, (z0 + z1) / 2); } else { m.position.set((z0 + z1) / 2, LY + y0 + h / 2, x); }
  add(m, {s: false, sh: false});
}
function art(x, z, y, wd, ht, f) { obox(x, z, f, 0, .035, -wd / 2, wd / 2, y, y + ht, M.oak, 0, {s: false}); obox(x, z, f, .035, .04, -wd / 2 + .04, wd / 2 - .04, y + .04, y + ht - .04, M.art, 0, {s: false}); }
function books(x0, x1, y, z0, z1) {
  const cols = [0x8c6f5a, 0xb9a58c, 0x6d7a68, 0xd8cbb8, 0x9a5b4b, 0x55606a];
  for (let x = x0; x < x1 - .03;) { const t = .025 + rnd() * .03, h = .18 + rnd() * .1; bx(x, x + t, y, y + h, z0, z0 + (z1 - z0) * (.75 + rnd() * .25), std(cols[(rnd() * 6) | 0]), {s: false, sh: false}); x += t + .004; if (rnd() < .12) x += .12; }
}
const leafG = new THREE.SphereGeometry(1, 8, 5); leafG.scale(.07, .02, .2); leafG.translate(0, 0, .2);
function plant(x, z, y, s = 1, kind = 0) {
  cyl(x, z, .17 * s, y, .4 * s, kind ? M.potT : M.pot, {}, 20, .21 * s); cyl(x, z, .19 * s, y + .38 * s, .02, M.soil, {s: false}, 20);
  if (kind === 2) { for (let i = 0; i < 4; i++) cyl(x + (i - 1.5) * .06 * s, z + (i % 2 - .5) * .08 * s, .045 * s, y + .4 * s, (.3 + rnd() * .5) * s, M.cactus, {s: false}, 10); return; }
  const n = 14;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(leafG, i % 3 ? M.leaf : M.leaf2), a = i / n * 6.28 + rnd(), up = .3 + rnd() * .9;
    m.scale.setScalar(s * (1.2 + rnd() * .8)); m.rotation.set(-up, a, 0, 'YXZ');
    m.position.set(x, y + (.42 + rnd() * .5) * s, z); add(m, {s: false});
  }
}
function tree(x, z, y, h, flowers = false) {
  cyl(x, z, .08, y, h * .62, M.bark, {}, 8, .05);
  for (let i = 0; i < 12; i++) {
    const a = rnd() * 6.28, r = rnd() * .6 * h / 3;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry((.3 + rnd() * .28) * h / 3, 1), flowers && i % 3 === 0 ? M.flower : (i % 2 ? M.leaf : M.leaf2));
    m.position.set(x + Math.cos(a) * r, y + h * (.55 + rnd() * .42), z + Math.sin(a) * r); m.scale.y = .8; add(m, {s: false});
  }
}
function moto(x, z, rot = 0, col = M.white) {
  const grp = new THREE.Group(); grp.position.set(x, LY, z); grp.rotation.y = rot; cur.add(grp); const was = cur; cur = grp; const ly = LY; LY = 0;
  rb(-.55, .5, .28, .6, -.16, .16, col, .1); rb(-.42, .15, .6, .72, -.14, .14, M.dark, .05); rb(.38, .5, .4, .95, -.12, .12, col, .04);
  bx(.47, .5, .95, 1.0, -.32, .32, M.black); bx(-.62, -.3, .55, .62, -.1, .1, col);
  for (const dx of [-.62, .62]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 10, 24), M.black); t.position.set(dx, .29, 0); add(t, {s: false}); }
  cur = was; LY = ly; const ax = Math.abs(Math.cos(rot)) > .7 ? .6 : .2, az = .8 - ax; const pr = box(x - ax, x + ax, LY, LY + .9, z - az, z + az, M.glass, {s: false, sh: false}); pr.visible = false; solids.push(pr);
}
