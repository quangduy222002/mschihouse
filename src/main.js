import './model/house.js';
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {$, DEG, LITE, LV, camera, canvas, renderer, scene, sun, touch} from './core/env.js';
import {M} from './core/materials.js';
import {G, ptLights, solids, walkable} from './core/state.js';
import {SPOTS, VIEWS, roomAt} from './app/places.js';

// ================= input + movement =================
const S = {mode: 'walk', p: new THREE.Vector3(18.4, -.15, 2.35), yaw: 90 * DEG, pitch: -2 * DEG, vy: 0, keys: new Set(), joy: [0, 0], spot: 0, view: 9,
  orbit: {th: -22 * DEG, ph: 64 * DEG, r: 27, t: new THREE.Vector3(6.5, 5.5, 2.35)}};
const EYE = 1.6, RAD = .26, ray = new THREE.Raycaster(), V = new THREE.Vector3(), DN = new THREE.Vector3(0, -1, 0);
function blocked(dx, dz, dist) {
  V.set(dx, 0, dz).normalize();
  for (const h of [.45, 1.0, 1.55]) {
    ray.set(new THREE.Vector3(S.p.x, S.p.y + h, S.p.z), V); ray.far = dist + RAD;
    if (ray.intersectObjects(solids, false).length) return true;
  }
  return false;
}
function groundAt(x, y, z) { ray.set(new THREE.Vector3(x, y + .5, z), DN); ray.far = 60; const h = ray.intersectObjects(walkable, false)[0]; return h ? h.point.y : -50; }
function step(dt) {
  let f = 0, r = 0; const k = S.keys;
  if (k.has('KeyW') || k.has('ArrowUp')) f += 1; if (k.has('KeyS') || k.has('ArrowDown')) f -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) r += 1; if (k.has('KeyA') || k.has('ArrowLeft')) r -= 1;
  f -= S.joy[1]; r += S.joy[0];
  const len = Math.hypot(f, r);
  if (len > .05) {
    const sp = (k.has('ShiftLeft') || k.has('ShiftRight') ? 4.2 : 2.2) * Math.min(1, len) * dt;
    const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), rx = Math.cos(S.yaw), rz = -Math.sin(S.yaw);
    const mx = (fx * f + rx * r) / len * sp, mz = (fz * f + rz * r) / len * sp;
    for (const [ax, az] of [[mx, 0], [0, mz]]) {
      const d = Math.abs(ax + az); if (d < 1e-5) continue;
      if (blocked(ax, az, d)) continue;
      const gy = groundAt(S.p.x + ax, S.p.y, S.p.z + az);
      if (gy > S.p.y + .42) continue;
      S.p.x += ax; S.p.z += az;
    }
  }
  const gy = groundAt(S.p.x, S.p.y, S.p.z);
  if (gy >= S.p.y - .4 && S.vy <= 0) { S.p.y += (gy - S.p.y) * Math.min(1, dt * 18); S.vy = 0; }
  else { S.vy -= 9.8 * dt; S.p.y = Math.max(gy, S.p.y + S.vy * dt); if (S.p.y === gy) S.vy = 0; }
}
function teleport(i) { const s = SPOTS[i]; S.p.set(s[1], s[2], s[3]); S.yaw = s[4] * DEG; S.pitch = (i ? -2 : 14) * DEG; S.vy = 0; S.spot = i; if (S.mode === 'walk') fl.value = String(i); }

// ================= HUD: toolbar, floor picker, plan map =================
const fl = $('fl'), roomEl = $('room'), help = $('help'), go = $('go'), mapEl = $('map'), mImg = $('mImg'), me = $('me');
const MAPS = ['g', 'm', 'f2', 'f3', 'f4'];
let mapLi = -1;
function options() {
  const list = S.mode === 'walk' ? SPOTS.map((s, i) => [s[0], i]) : VIEWS;
  fl.innerHTML = list.map(([n, v]) => `<option value="${v}">${n}</option>`).join('');
  fl.value = String(S.mode === 'walk' ? S.spot : S.view);
}
fl.addEventListener('change', () => { const v = +fl.value; if (S.mode === 'walk') { teleport(v); help.hidden = true; if (touch) $('joy').style.display = 'block'; } else setView(v); fl.blur(); canvas.focus(); });
const clipLo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), clipHi = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
function setView(v) {
  // 3D mode: whole house, or one floor on its own (everything above and below it is clipped away)
  S.view = v; const o = S.orbit;
  if (v === 9) { renderer.clippingPlanes = []; o.t.set(6.5, 5.5, 2.35); o.r = 27; }
  else { clipLo.constant = -(LV[v] - .2); clipHi.constant = LV[v + 1] - .5; renderer.clippingPlanes = [clipLo, clipHi]; o.t.set(6.2, LV[v] + 1.0, 2.35); o.r = 15; o.ph = Math.min(o.ph, 56 * DEG); }
  G.gnd.visible = v === 9 || v === 0;
  renderer.shadowMap.needsUpdate = true;
}
function setMode(m) {
  if (document.pointerLockElement) document.exitPointerLock();
  S.mode = m; $('mWalk').setAttribute('aria-pressed', m === 'walk'); $('mOrbit').setAttribute('aria-pressed', m === 'orbit');
  mapEl.hidden = m !== 'walk'; G.ctx.visible = m === 'walk'; $('cross').style.display = 'none';
  if (m === 'walk') { renderer.clippingPlanes = []; G.gnd.visible = true; renderer.shadowMap.needsUpdate = true; }
  else { help.hidden = true; setView(S.view); }
  $('joy').style.display = m === 'walk' && touch && help.hidden ? 'block' : 'none';
  options();
}
function updateMap() {
  const p = S.p; let li = 0; for (let i = 0; i < 5; i++) if (p.y >= LV[i] - .3) li = i;
  if (li !== mapLi) {
    mapLi = li; mImg.src = 'maps/' + MAPS[li] + '.jpg';
  }
  const r = roomAt(p); $('mFloor').textContent = r[0]; roomEl.textContent = r[1];
  const u = (p.x + 2.4) / 16.85, v = (.525 + p.z) / 5.6;
  me.style.left = Math.min(100, Math.max(0, u * 100)) + '%'; me.style.top = Math.min(100, Math.max(0, v * 100)) + '%';
  me.style.opacity = u > 1 || u < 0 ? .45 : 1;
  me.style.transform = `rotate(${Math.atan2(-Math.cos(S.yaw), -Math.sin(S.yaw))}rad)`;
}
function lock() { if (touch) return; try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
$('mWalk').onclick = () => setMode('walk');
$('mOrbit').onclick = () => setMode('orbit');
$('mBig').onclick = () => { const b = mapEl.classList.toggle('big'); $('mBig').setAttribute('aria-pressed', b); };
$('hlp').onclick = () => { if (document.pointerLockElement) document.exitPointerLock(); help.hidden = false; go.textContent = S.mode === 'walk' ? 'Tiếp tục đi' : 'Đóng'; $('joy').style.display = 'none'; };
go.onclick = () => {
  help.hidden = true; canvas.focus();
  if (S.mode !== 'walk') return;
  if (touch) $('joy').style.display = 'block'; else lock();
};
document.addEventListener('pointerlockchange', () => {
  const on = document.pointerLockElement === canvas;
  $('cross').style.display = on ? 'block' : 'none';
  if (!on && S.mode === 'walk' && help.hidden) { help.hidden = false; go.textContent = 'Tiếp tục đi'; }
});
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('button,select') && (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow'))) return;
  S.keys.add(e.code);
  const n = +e.key;
  if (n >= 1 && n <= 7) { if (S.mode === 'walk') { teleport(n - 1); help.hidden = true; } else if (n <= 6) { setView(VIEWS[n - 1][1]); fl.value = String(VIEWS[n - 1][1]); } }
  if (e.code === 'KeyO') setMode(S.mode === 'walk' ? 'orbit' : 'walk');
  if (e.code === 'KeyM' && S.mode === 'walk') $('mBig').click();
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => S.keys.delete(e.code));
addEventListener('blur', () => S.keys.clear());
document.addEventListener('mousemove', e => {
  if (document.pointerLockElement !== canvas || S.mode !== 'walk') return;
  S.yaw -= e.movementX * .0022; S.pitch = Math.max(-1.45, Math.min(1.45, S.pitch - e.movementY * .0022));
});
// drag to look (walk) or orbit (overview); pinch / wheel zoom in overview
const ptrs = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => { if (document.pointerLockElement === canvas) return; if (S.mode === 'walk' && e.pointerType === 'mouse' && help.hidden) lock(); canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
canvas.addEventListener('pointermove', e => {
  const q = ptrs.get(e.pointerId); if (!q) return;
  const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY;
  if (S.mode === 'walk') { S.yaw -= dx * .005; S.pitch = Math.max(-1.45, Math.min(1.45, S.pitch - dy * .005)); return; }
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) S.orbit.r = Math.max(6, Math.min(70, S.orbit.r * pinch / d)); pinch = d; return; }
  S.orbit.th -= dx * .006; S.orbit.ph = Math.max(.12, Math.min(1.52, S.orbit.ph - dy * .006));
});
const up = e => { ptrs.delete(e.pointerId); pinch = 0; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { if (S.mode !== 'orbit') return; e.preventDefault(); S.orbit.r = Math.max(6, Math.min(70, S.orbit.r * Math.exp(e.deltaY * .001))); }, {passive: false});
{ // virtual joystick
  const joy = $('joy'), knob = $('knob'); let id = null;
  const set = e => { const r = joy.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y), m = 46; if (d > m) { x *= m / d; y *= m / d; } knob.style.transform = `translate(${x}px,${y}px)`; S.joy = [x / m, y / m]; };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); set(e); e.stopPropagation(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; S.joy = [0, 0]; knob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
}

// ================= run =================
// Bake: merge static meshes that share a material inside each top-level group, so the GPU gets a few hundred draw calls
// instead of thousands. The original meshes stay in walkable/solids for the walking raycasts.
function bake() {
  scene.updateMatrixWorld(true);
  const top = o => { while (o.parent && o.parent !== scene) o = o.parent; return o; };
  const buckets = new Map(), drop = [];
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || Array.isArray(o.material) || o.renderOrder || o.userData.noAO && !o.material.userData.noAO) return;
    for (let p = o.parent; p && p !== scene; p = p.parent) if (!p.visible) return;
    const g = top(o); if (g === o) return;
    const k = g.uuid + o.material.uuid + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
    if (!buckets.has(k)) buckets.set(k, {g, m: o.material, cs: o.castShadow, rs: o.receiveShadow, list: []});
    buckets.get(k).list.push(o);
  });
  for (const b of buckets.values()) {
    if (b.list.length < 2) continue;
    const inv = new THREE.Matrix4().copy(b.g.matrixWorld).invert(), geos = [];
    for (const o of b.list) {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.clearGroups(); g.morphAttributes = {};
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      geos.push(g);
    }
    const mg = mergeGeometries(geos); geos.forEach(g => g.dispose());
    if (!mg) continue;
    const m = new THREE.Mesh(mg, b.m); m.castShadow = b.cs; m.receiveShadow = b.rs; if (b.m.userData.noAO) m.userData.noAO = true;
    b.g.add(m); drop.push(...b.list);
  }
  for (const o of drop) o.parent.remove(o);
  scene.updateMatrixWorld(true);
}
// The model is written in plan coordinates (z grows toward the top of the drawing). Seen from above with x to the
// right, the top of the drawing is world -z, so every group is reflected (z -> 4.7 - z) to match the plans and renders.
// Rooms and spawn points stay in plan coordinates and are converted where they are used.
for (const g of Object.values(G)) { g.scale.z = -1; g.position.z = 4.7; }
bake();
// ?glb (trial): the front facade baked in Blender, lighting already in its texture, so it is drawn unlit and without AO
if (new URLSearchParams(location.search).has('glb')) new GLTFLoader().load('models/facade.glb', ({scene: s}) => {
  s.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({map: o.material.map, toneMapped: false}); o.userData.noAO = true; } });
  G.shell.add(s); renderer.shadowMap.needsUpdate = true;
});

// Post: MSAA render target -> ground-truth ambient occlusion (soft contact shadows in corners) -> tone mapping output
const Q = {hi: !LITE};
const rt = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, samples: 4});
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1, 1);
gtao.updateGtaoMaterial({radius: .45, distanceExponent: 1.4, thickness: 1, scale: 1.1, samples: 12});
gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16});
gtao.blendIntensity = .85;
{ const ov = gtao.overrideVisibility.bind(gtao); gtao.overrideVisibility = function () { ov(); scene.traverse(o => { if (o.userData.noAO || o.material?.userData?.noAO) o.visible = false; }); }; }
composer.addPass(gtao);
composer.addPass(new OutputPass());
const qBtn = $('q');
function setQuality(hi) {
  Q.hi = hi; gtao.enabled = hi;
  const pr = Math.min(devicePixelRatio, hi ? 2 : 1.25);
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr); resize();
  for (const l of ptLights) l.visible = hi;
  qBtn.textContent = hi ? 'Cao' : 'Nhanh'; qBtn.setAttribute('aria-label', hi ? 'Chất lượng cao, bấm để chuyển sang nhanh' : 'Chế độ nhanh, bấm để chuyển sang chất lượng cao');
}
qBtn.addEventListener('click', () => setQuality(!Q.hi));

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 80 : 72; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); setQuality(Q.hi);
scene.traverse(o => { if (o.isMesh && (o.material === M.glass || o.material === M.sheer)) o.castShadow = false; if (o !== sun) o.matrixAutoUpdate = false; });
sun.matrixAutoUpdate = true;
renderer.shadowMap.needsUpdate = true;
teleport(0); options();
let last = performance.now(), frame = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (S.mode === 'walk') {
    if (help.hidden) step(dt);
    camera.position.set(S.p.x, S.p.y + EYE, S.p.z); camera.rotation.set(S.pitch, S.yaw, 0);
    if (++frame % 6 === 0) updateMap();
  } else {
    const o = S.orbit;
    camera.position.set(o.t.x + o.r * Math.sin(o.ph) * Math.cos(o.th), o.t.y + o.r * Math.cos(o.ph), o.t.z + o.r * Math.sin(o.ph) * Math.sin(o.th));
    camera.lookAt(o.t);
  }
  camera.updateMatrixWorld();
  composer.render();
  requestAnimationFrame(loop);
}
updateMap();
renderer.compile(scene, camera);
go.disabled = false; go.textContent = 'Bắt đầu đi dạo';
// ?debug exposes the renderer and scene to the checks in tools/ (top-down plan overlay)
if (new URLSearchParams(location.search).has('debug')) window.__T = {THREE, renderer, scene};
requestAnimationFrame(loop);
