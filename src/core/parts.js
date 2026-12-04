import * as THREE from 'three';
import {M} from './materials.js';
import {LH, LY, add} from './state.js';
import {arcW, bx, circP, seg} from './geometry.js';

// small builders shared by the upper floors
// rounded top along a polyline of [x, z] points at height y (parapets, guards, spine walls)
const cap = (pts, y, r = .04, mat = M.wall) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z))), Math.max(2, pts.length * 3), r, 10), mat), {s: false});
const parapet = (x1, z1, x2, z2, y0 = LY, h = 1.0) => { seg(x1, z1, x2, z2, y0, h - .04, M.wall, .08); cap([[x1, z1], [x2, z2]], y0 + h - .04); };
const arcGuard = (cx, cz, r, a0, a1, y0, h) => { arcW(cx, cz, r, a0, a1, M.wall, y0, h - .05, .1); cap(circP(cx, cz, r, 24, a0, a1).concat([[cx + r * Math.sin(a1), cz + r * Math.cos(a1)]]), y0 + h - .05, .05); };
// window in a wall line: plaster below the sill and above the head, glass and a frame
function win(x1, z1, x2, z2, sill, head, frame = M.frameW) {
  seg(x1, z1, x2, z2, LY, sill, M.wall, .1); seg(x1, z1, x2, z2, LY + head, LH - head, M.wall, .1);
  seg(x1, z1, x2, z2, LY + sill, head - sill, M.glass, .02, {sh: false});
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
  for (const y of [sill, head - .05]) seg(x1, z1, x2, z2, LY + y, .05, frame, .07, {s: false});
  for (const t of [0, len - .05]) seg(x1 + ux * t, z1 + uz * t, x1 + ux * (t + .05), z1 + uz * (t + .05), LY + sill, head - sill, frame, .07, {s: false});
  seg(x1, z1, x2, z2, LY + sill - .03, .03, M.white, .16, {s: false});
}
const mould = (x0, x1, y0, y1, z, mat = M.white) => { for (const [a, b, c, d] of [[x0, x1, y0, y0 + .03], [x0, x1, y1 - .03, y1], [x0, x0 + .03, y0, y1], [x1 - .03, x1, y0, y1]]) bx(a, b, c, d, z - .02, z, mat, {s: false, sh: false}); };
function vaultEdges(x0, x1, z0, z1, r) { for (const [zc, t0] of [[z0 + r, Math.PI / 2], [z1 - r, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, 20, 1, true, t0, Math.PI / 2), M.wallD); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, LY + LH - r, zc); add(m, {s: false, sh: false}); } }
const porthole = (x, z, y, r, axis) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 28), M.frost); if (axis === 'z') d.rotation.y = Math.PI / 2; d.position.set(x, LY + y, z); add(d, {s: false, sh: false}); };

export {cap, parapet, arcGuard, win, mould, vaultEdges, porthole};
