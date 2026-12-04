import * as THREE from 'three';
import {rnd} from './textures.js';
import {M, std} from './materials.js';
import {LH, LY, add, cur, setCur, solids} from './state.js';
import {box, bx, cyl, rb} from './geometry.js';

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
  const grp = new THREE.Group(); grp.position.set(x, LY, z); grp.rotation.y = rot; cur.add(grp); const was = cur, ly = LY; setCur(grp, 0);
  rb(-.55, .5, .28, .6, -.16, .16, col, .1); rb(-.42, .15, .6, .72, -.14, .14, M.dark, .05); rb(.38, .5, .4, .95, -.12, .12, col, .04);
  bx(.47, .5, .95, 1.0, -.32, .32, M.black); bx(-.62, -.3, .55, .62, -.1, .1, col);
  for (const dx of [-.62, .62]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 10, 24), M.black); t.position.set(dx, .29, 0); add(t, {s: false}); }
  setCur(was, ly); const ax = Math.abs(Math.cos(rot)) > .7 ? .6 : .2, az = .8 - ax; const pr = box(x - ax, x + ax, LY, LY + .9, z - az, z + az, M.glass, {s: false, sh: false}); pr.visible = false; solids.push(pr);
}
// ---------- furniture in the new style ----------
function bed2(x0, x1, z0, z1, head, fab = M.boucle, throwM = M.fabric2, hh = .95) {
  const X = head[1] === 'x', sg = head[0] === '-' ? -1 : 1;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = X ? x1 - x0 : z1 - z0, Wd = X ? z1 - z0 : x1 - x0;
  const hx = X ? (sg < 0 ? x0 : x1) : cx, hz = X ? cz : (sg < 0 ? z0 : z1), f = (sg < 0 ? '+' : '-') + head[1];
  obox(hx, hz, f, .02, L, -Wd / 2, Wd / 2, .04, .36, fab, .14);
  obox(hx, hz, f, .1, L - .08, -Wd / 2 + .06, Wd / 2 - .06, .36, .54, M.linen, .08);
  obox(hx, hz, f, L * .5, L - .04, -Wd / 2 + .02, Wd / 2 - .02, .5, .57, throwM, .04, {s: false});
  obox(hx, hz, f, 0, .2, -Wd / 2, Wd / 2, .3, hh, fab, .09);
  for (const k of [-.25, .25]) obox(hx, hz, f, .22, .5, Wd * k - .32, Wd * k + .32, .54, .72, M.linen, .08, {s: false});
}
function standW(x, z) { for (const [y, r] of [[0, .24], [.2, .26], [.4, .24]]) rb(x - r, x + r, y, y + .2, z - .2, z + .2, M.cream, .09); }
function standA(x, z, f) { obox(x, z, f, 0, .38, -.22, .22, .5, .58, M.pinkW, .02); for (const k of [-.19, .19]) obox(x, z, f, 0, .38, k - .03, k + .03, 0, .5, M.pinkW); obox(x, z, f, 0, .38, -.2, .2, .32, .5, M.pinkW, .02); }
function blobs(x, z, top, n, spread = .35) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = spread * Math.sqrt((i + .5) / n), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, y = top - .6 - (i / n) * 1.9;
    cyl(px, pz, .004, y, top - y, M.black, {s: false, sh: false}, 4);
    const m = new THREE.Mesh(new THREE.SphereGeometry(.13 + rnd() * .05, 18, 12), M.bubble); m.scale.set(1, .8 + rnd() * .5, .9); m.position.set(px, y - .1, pz); add(m, {s: false, sh: false});
  }
}
function fan(x, z, y) { cyl(x, z, .015, y, .5, M.white, {s: false}, 8); cyl(x, z, .1, y - .1, .12, M.white, {s: false}, 16);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.75, .015, .12), M.oak); const a = i * 2.094; b.position.set(x + Math.cos(a) * .45, y - .05, z + Math.sin(a) * .45); b.rotation.y = -a; b.rotation.x = .12; add(b, {s: false}); } }
function cloud(x, z, y) { cyl(x, z, .006, y, LY + LH - y, M.white, {s: false}, 4); for (let i = 0; i < 9; i++) { const a = i * .7, r = i ? .2 + (i % 3) * .06 : 0; const m = new THREE.Mesh(new THREE.SphereGeometry(.16 - (i % 3) * .02, 16, 10), M.frost); m.position.set(x + Math.cos(a) * r, y - .08 + (i % 2) * .06, z + Math.sin(a) * r); add(m, {s: false, sh: false}); } }
function wardrobeShaker(x0, x1, z0, z1, h, mat, face) {
  wardrobe(x0, x1, z0, z1, h, mat, face, 1.0, .08);
  const [dx, dz] = DIR[face], along = dx ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(along / .5)), fx = dx > 0 ? x1 : x0, fz = dz > 0 ? z1 : z0;
  for (let i = 0; i < n; i++) for (const [y0, y1] of [[.12, 1.05], [1.15, h - .12]]) {
    const a = (dx ? z0 : x0) + along * i / n + .07, b = (dx ? z0 : x0) + along * (i + 1) / n - .07;
    for (const [p0, p1, q0, q1] of [[a, b, y0, y0 + .03], [a, b, y1 - .03, y1], [a, a + .03, y0, y1], [b - .03, b, y0, y1]])
      dx ? bx(fx + (dx > 0 ? 0 : -.015), fx + (dx > 0 ? .015 : 0), q0, q1, p0, p1, mat, {s: false, sh: false}) : bx(p0, p1, q0, q1, fz + (dz > 0 ? 0 : -.015), fz + (dz > 0 ? .015 : 0), mat, {s: false, sh: false});
  }
}

export {DIR, obox, bed, lampT, toilet, vanity, shower, chair, desk, monitor, wardrobe, sofa, curtain, art, books, leafG, plant, tree, moto, bed2, standW, standA, blobs, fan, cloud, wardrobeShaker};
