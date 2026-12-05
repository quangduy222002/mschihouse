import * as THREE from 'three';
import {TOP} from '../core/env.js';
import {M, std} from '../core/materials.js';
import {LH, LY, add, level, setLH} from '../core/state.js';
import {A, C, R, box, bx, circP, cyl, holes, lamps, lintel, patch, poly, rb, rectP, sector, seg, skin, slab, vshape, w} from '../core/geometry.js';
import {bed2, books, chair, curtain, monitor, shower, toilet, tree} from '../core/furniture.js';
import {arcGuard, parapet, porthole, win} from '../core/parts.js';

// ?glb: the Blender facade is the terrace's front parapet (its U cut and curved wall), so the tiled one goes
const GLB = new URLSearchParams(location.search).has('glb');

export function buildFloor4() {
  // ================= 4TH FLOOR (+11.40) + TERRACE =================
  // f4 helpers: a smooth path through [x, z] points, a wall of thickness t along it (off shifts it sideways, + = left
  // of the walking direction), an upright prism over a polygon, points on the bedroom's curved wall
  function f4_path(pts, n = 32) { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))); return c.getSpacedPoints(n).map(v => [v.x, v.z]); }
  function f4_band(pts, t, y0, h, mat, off = 0, o) {
    const L = [], Rr = [];
    pts.forEach(([x, z], i) => {
      const [xa, za] = pts[Math.max(0, i - 1)], [xb, zb] = pts[Math.min(pts.length - 1, i + 1)], len = Math.hypot(xb - xa, zb - za), nx = -(zb - za) / len, nz = (xb - xa) / len;
      L.push([x + nx * (off + t / 2), z + nz * (off + t / 2)]); Rr.push([x + nx * (off - t / 2), z + nz * (off - t / 2)]);
    });
    return f4_prism(L.concat(Rr.reverse()), y0, h, mat, o);
  }
  function f4_prism(pts, y0, h, mat, o) { const g = new THREE.ExtrudeGeometry(poly(pts), {depth: h, bevelEnabled: false, curveSegments: 2}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o); }
  // bedroom 05's curved wall (plan): two arcs round (8.35, 6.24), bedroom face r 5.396, light-well face r 5.506
  const f4_arc = (r, x0, x1, n = 24) => Array.from({length: n + 1}, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, 6.24 - Math.sqrt(r * r - (x - 8.35) ** 2)]; });
  // light well at this floor: the void under the curved wall (the bedroom floor follows the curve)
  const f4_well = [[6.39, .12], [10.29, .12], ...f4_arc(5.506, 10.29, 6.39)];
  // the study's S-shaped wall: from the post at the bedroom door down round the planter to the party wall (plan trace)
  const f4_scurve = f4_path([[6.23, 1.37], [6.21, 1.15], [6.15, .95], [6.05, .78], [5.93, .64], [5.78, .53], [5.55, .445], [5.35, .385], [5.19, .32], [5.09, .22], [5.05, .1]], 36);

  level('F4', 4);
  // the slab's front edge follows the terrace's curved wall (plan 'tail', below), which carries the facade's scoop
  const f4_front = [[13.97, 2.36], [13.93, 1.8], [13.84, 1.35], [13.68, .92], [13.48, .55], [13.25, .25], [13.08, .13]].reverse().map(([x, z]) => [x + .1, z]);
  slab(11.4, [[0, 0], [13.18, 0], ...f4_front, [14, 2.36], [14, 4.7], [0, 4.7]], [[[.28, 3.06], [1.31, 3.06], [1.31, 1.97], [2.23, 1.97], [2.23, 1.2], ...circP(1.255, 1.2, .975, 18, Math.PI / 2, 1.5 * Math.PI).slice(1), [.28, 1.2]], f4_well], M.wood);
  patch(10.45, 14.0, .13, 4.5, M.terraF); patch(2.45, 6.09, 3.16, 4.6, M.greT);

  // ---------- hall + treadmill + stair hole ----------
  // guards round the stair hole: across the far flight, round the half turn, along the arriving flight
  parapet(.18, 3.11, 1.2, 3.11); arcGuard(1.255, 1.2, 1.035, Math.PI / 2, 1.5 * Math.PI, LY - .6, 1.6); parapet(2.29, 1.2, 2.29, 1.97, LY - .6, 1.6);
  // treadmill (plan: x .11-1.92, z 3.63-4.46), console at the back-wall end, belt running towards the hall
  rb(.12, 1.92, 0, .17, 3.66, 4.45, M.dark, .04); rb(.4, 1.86, .17, .19, 3.8, 4.31, M.black, .01, {s: false});
  for (const z of [3.68, 4.38]) { bx(.2, .25, .17, 1.12, z, z + .05, M.black); seg(.25, z + .025, .62, z + .025, LY + .95, .035, M.black, .035, {s: false}); }
  rb(.12, .4, 1.04, 1.2, 3.7, 4.41, M.black, .03); bx(.3, .32, 1.06, 1.18, 3.85, 4.26, M.screen, {s: false});
  // hall | study: plaster, a framed window onto the stair, the oak door (hinged at the far end, opening into the study)
  w(2.4, .1, 2.4, .45); win(2.4, .45, 2.4, 2.02, .9, 2.1); w(2.4, 3.1, 2.4, 2.02, [[.13, 1.03, 1, M.oak]]); w(2.4, 3.1, 2.4, 4.6);

  // ---------- WC PN 05 ----------
  // study | WC wall; the white flush door sits right of the shower (renders), hinged at its far end, opening into the WC
  w(6.29, 3.115, 2.45, 3.115, [[1.77, 2.57, 1, M.white]]); w(6.14, 3.165, 6.14, 4.6);
  skin(3.68, 6.09, 4.58, 4.6, 2.4, M.greT); skin(6.07, 6.09, 3.17, 4.58, 2.4, M.greT); skin(4.52, 6.07, 3.165, 3.185, 2.4, M.greT);
  // long floating vanity from the shower glass to the side wall, a vessel basin, open oak shelf, LED mirror
  rb(3.7, 6.09, .78, .88, 4.18, 4.6, M.greige, .02); bx(3.7, 6.09, .3, .33, 4.22, 4.6, M.oak, {s: false});
  rb(4.3, 4.8, .88, .99, 4.22, 4.5, M.white, .05); cyl(4.55, 4.53, .012, LY + .88, .26, M.black, {s: false}, 8); bx(4.54, 4.56, 1.1, 1.12, 4.42, 4.55, M.black, {s: false});
  bx(4.0, 5.1, 1.1, 2.0, 4.565, 4.58, M.mirror, {s: false}); bx(3.98, 5.12, 1.08, 2.02, 4.575, 4.58, M.lamp, {s: false, sh: false});
  toilet(5.7, 3.69, '-x');
  // D-shaped shower: the back is a tiled half round (plan: centre 3.12, 3.88, r .69), the front a glass screen at x 3.68
  // with a door hinged at the WC wall, opening inwards; wall mixer at the apex, square drain, rain head
  { const pts = [[3.14, 3.15], [2.45, 3.15], [2.45, 4.6], [3.14, 4.6], ...circP(3.14, 3.875, .69, 24, 0, -Math.PI), [3.14, 3.185]];
    const g = new THREE.ExtrudeGeometry(poly(pts), {depth: LH, bevelEnabled: false, curveSegments: 1}); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, M.greT); m.position.y = LY; add(m); }
  seg(3.68, 3.79, 3.68, 4.58, LY, 2.05, M.glass, .02, {sh: false}); seg(3.68, 3.17, 3.31, 3.66, LY, 2.05, M.glass, .02, {sh: false});
  bx(3.67, 3.69, 2.05, 2.08, 3.17, 4.58, M.black, {s: false}); bx(3.67, 3.69, 0, 2.05, 3.77, 3.8, M.black, {s: false});
  bx(2.85, 3.05, 0, .008, 3.78, 3.98, M.chrome, {s: false}); bx(2.45, 2.5, 1.0, 1.16, 3.83, 3.93, M.chrome, {s: false}); shower(2.95, 3.88);

  // ---------- study (Working Room) ----------
  // the S-shaped wall (plan): full height, a slot window near the post looking into the light well, planter at its foot
  bx(6.18, 6.3, 0, LH, 1.37, 1.55, M.wall);
  { const top = f4_scurve.slice(0, 6), rest = f4_scurve.slice(5);
    f4_band(rest, .1, 0, LH, M.wall); f4_band(top, .1, 0, .45, M.wall); f4_band(top, .1, 2.5, LH - 2.5, M.wall);
    f4_band(top, .02, .45, 2.05, M.glass, 0, {sh: false}); f4_band(top, .06, .45, .04, M.frameW, -.03, {s: false}); f4_band(top, .06, 2.46, .04, M.frameW, -.03, {s: false});
    // planter: a low rounded white box hugging the concave side, soil, an olive-like tree and a globe light
    const pl = f4_scurve.slice(1, 20);
    f4_band(pl, .32, 0, .42, M.wall, -.21); f4_band(pl, .26, .42, .01, M.soil, -.21, {s: false});
    tree(5.98, 1.02, LY + .43, 1.6); const s = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), M.lamp); s.position.set(6.0, LY + .5, 1.22); add(s, {s: false, sh: false}); }
  // shaft (plan: x 3.69-4.39 on the party wall), clad above the desk as a display box with round holes and figurines
  bx(3.69, 4.39, 0, LH, .1, .32, M.wall); bx(3.69, 4.39, 0, 1.22, .32, .42, M.wall); bx(3.69, 4.39, 2.38, LH, .32, .42, M.wall);
  { const hs = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) hs.push([3.87 + i * .34, 1.38 + j * .22]);
    vshape(holes(R(3.69, 4.39, 1.22, 2.38), hs.map(([x, y]) => C(x, y, .085))), 'x', .44, .03, M.cream);
    bx(3.69, 3.72, 1.22, 2.38, .32, .44, M.cream); bx(4.36, 4.39, 1.22, 2.38, .32, .44, M.cream); bx(3.72, 4.36, 1.22, 1.25, .32, .44, M.cream); bx(3.72, 4.36, 2.35, 2.38, .32, .44, M.cream);
    bx(3.72, 4.36, 1.25, 2.35, .32, .325, M.lamp, {s: false, sh: false});
    hs.forEach(([x, y], k) => rb(x - .04, x + .04, y - .07, y + .03, .34, .4, [M.red, M.sage, M.dark, M.rust, M.white][k % 5], .02, {s: false})); }
  // open shelves between the shaft and the curved wall, a few vases and books
  for (const y of [1.3, 1.7, 2.1]) bx(4.42, 5.0, y, y + .03, .1, .38, M.greige, {s: false});
  cyl(4.6, .24, .05, LY + 1.33, .22, M.white, {s: false}, 14); cyl(4.78, .24, .04, LY + 1.73, .16, M.cream, {s: false}, 14); books(4.48, 4.66, 2.13, .14, .34);
  // built-in desk (renders): along the party wall and returning under the hall window, rounded inner corner; it dies into
  // the S-wall's rounded end. Drawer pedestal under the return, low cabinet under the corner (plan)
  f4_prism([[2.45, .1], [4.98, .1], [5.0, .25], [5.1, .35], [5.18, .4], [5.02, .62], ...circP(3.4, .97, .35, 8, Math.PI, 1.5 * Math.PI), [3.05, .97], [3.05, 1.95], [2.45, 1.95]], .72, .05, M.greige);
  rb(2.48, 3.0, 0, .7, 1.45, 1.92, M.greige, .015); for (const y of [.25, .48]) bx(2.99, 3.01, y, y + .015, 1.55, 1.82, M.black, {s: false});
  rb(2.48, 3.6, 0, .66, .12, .5, M.greige, .015);
  chair(3.45, 1.25, '-x', M.rust); monitor(2.6, 1.25, '+x'); bx(2.7, 2.95, .77, .78, .9, 1.6, M.chrome, {s: false});
  // study face of the WC wall (renders): full-height mirror, tall white cabinet, lit open niche with a drawer, two-door cabinet
  bx(2.5, 3.62, .05, 2.4, 3.055, 3.065, M.mirror, {s: false});
  rb(4.6, 4.95, 0, 2.4, 2.67, 3.065, M.white, .01); rb(5.27, 6.19, 0, 2.4, 2.67, 3.065, M.white, .01); bx(5.72, 5.73, .05, 2.35, 2.66, 2.67, M.grey, {s: false});
  bx(4.95, 5.27, 0, .05, 2.67, 3.065, M.white); bx(4.95, 5.27, 2.35, 2.4, 2.67, 3.065, M.white); bx(4.95, 5.27, 0, 2.4, 3.05, 3.065, M.white, {s: false});
  for (const y of [1.55, 1.95]) bx(4.95, 5.27, y, y + .02, 2.72, 3.05, M.white, {s: false}); rb(4.95, 5.27, .95, 1.15, 2.69, 3.05, M.white, .01);
  for (const x of [4.96, 5.26]) bx(x - .005, x + .005, .05, 2.35, 3.0, 3.04, M.lamp, {s: false, sh: false});
  // curved ceiling bulkhead along the desk walls, following the S-wall (renders)
  f4_prism([[2.45, 2.05], [2.85, 2.05], [2.85, 1.3], ...circP(3.3, 1.2, .45, 8, 1.5 * Math.PI, Math.PI).slice(1), [3.3, .75], [4.9, .75], [5.3, .82], [5.6, .95], [5.8, 1.15], [5.88, 1.37], [6.18, 1.37], ...f4_scurve.slice(1), [2.45, .1]], LH - .26, .26, M.ceil, {s: false, sh: false});

  // ---------- study | bedroom 05 ----------
  // the plan leaves this wall open with a sliding door; the oak leaf with four frosted portholes (renders) runs on the
  // bedroom side and is drawn parked open, as the plan draws it
  w(6.24, 2.62, 6.24, 3.07); lintel(6.24, 1.55, 6.24, 2.62); bx(6.29, 6.35, 2.1, 2.14, 1.5, 3.8, M.black, {s: false});
  vshape(holes(R(2.62, 3.76, .01, 2.1), [.6, 1.05, 1.5, 1.95].map(y => C(2.95, y, .17))), 'z', 6.35, .04, M.oak);
  for (const y of [.6, 1.05, 1.5, 1.95]) for (const x of [6.305, 6.345]) porthole(x, 2.95, y, .17, 'z');

  // ---------- bedroom 05 ----------
  // curved wall towards the light well (plan), filleted into the post and into the thick wall at the terrace
  sector(8.35, 6.24, 5.396, 5.506, Math.PI - .364, Math.PI + .368, 0, LH, M.wall);
  f4_prism([[6.18, 1.55], [6.3, 1.55], [6.31, 1.42], [6.35, 1.3], [6.4, 1.2], [6.4, 1.07], [6.3, 1.18], [6.26, 1.37], [6.18, 1.37]], 0, LH, M.wall);
  f4_prism([[9.95, 1.087], [10.08, 1.18], [10.16, 1.3], [10.2, 1.45], [10.2, 1.55], [10.5, 1.55], [10.5, .1], [10.29, .1], [10.29, 1.09], [9.95, .972]], 0, LH, M.wall);
  // terrace side: solid behind the wardrobe, a two-leaf sliding glass door (one leaf parked open), bronze frames
  w(10.45, 3.77, 10.45, 4.6); lintel(10.45, 1.55, 10.45, 3.77);
  bx(10.4, 10.5, 0, .03, 1.55, 3.77, M.bronze); bx(10.4, 10.5, 2.12, 2.15, 1.55, 3.77, M.bronze, {s: false});
  for (const [x, z0, z1] of [[10.48, 1.58, 2.7], [10.42, 1.6, 2.72]]) {
    bx(x - .01, x + .01, .03, 2.12, z0, z1, M.glass, {sh: false});
    for (const z of [z0, z1 - .04]) bx(x - .02, x + .02, .03, 2.12, z, z + .04, M.bronze, {s: false});
  }
  bx(10.4, 10.5, .03, 2.12, 3.73, 3.77, M.bronze, {s: false});
  curtain(10.36, 1.62, 2.12, .05, LH - .1);
  // bed (plan: x 7.35-9.15, head on the curved wall), curved upholstered panel behind it, round drum nightstands, pendants
  bed2(7.37, 9.13, 1.06, 3.21, '-z', M.boucle, M.linen, .8);
  sector(8.35, 6.24, 5.3, 5.39, Math.PI - .243, Math.PI + .286, .2, 1.05, M.boucle);
  for (const a of [Math.PI - .243, Math.PI + .286]) cyl(8.35 + 5.35 * Math.sin(a), 6.24 + 5.35 * Math.cos(a), .06, LY + .2, .85, M.boucle, {}, 14);
  for (const x of [7.05, 9.45]) {
    cyl(x, 1.53, .2, LY, .5, M.white, {}, 28); bx(x - .2, x + .2, .25, .26, 1.32, 1.74, M.grey, {s: false});
    cyl(x + .05, 1.6, .006, LY + .95, LH - .95, M.black, {s: false}, 4); cyl(x + .05, 1.6, .13, LY + .93, .02, M.white, {s: false}, 20);
  }
  // round ceiling coffer over the bed
  { const s = poly([[6.3, 4.55], [10.4, 4.55], [10.4, 1.55], [10.2, 1.55], ...f4_arc(5.396, 10.15, 6.42), [6.3, 1.55]]); const h = new THREE.Path(); circP(8.35, 2.95, 1.25, 48).forEach(([x, z], i) => i ? h.lineTo(x, -z) : h.moveTo(x, -z)); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, {depth: .03, bevelEnabled: false}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, M.ceil); m.position.y = LY + LH - .16; add(m, {s: false, sh: false});
    sector(8.35, 2.95, 1.25, 1.27, 0, Math.PI * 2, LH - .16, LH, M.ceil, {s: false, sh: false}); }
  // wardrobe along the party wall (plan: x 6.31-10.38, z 4.0-4.55), oak to the ceiling with a white arched door
  rb(6.33, 10.38, 0, LH, 4.0, 4.55, M.oak, .015);
  vshape(A(7.9, 8.8, .02, 2.3), 'x', 3.975, .03, M.cream); bx(8.348, 8.352, .02, 2.0, 3.97, 3.975, M.grey, {s: false});
  cyl(8.35, 3.96, .07, LY + 1.0, .02, M.white, {s: false}, 20);
  for (const x of [7.05, 7.7, 9.0, 9.65]) cyl(x, 3.98, .022, LY + .1, 2.2, M.oak, {s: false}, 10);

  // ---------- terrace ----------
  // tiled parapets (plan: inner faces z .13 and 4.5); round planter and a curved planter tail at the front (plan)
  skin(10.5, 14.0, .1, .13, 1.1, M.terraW); skin(10.5, 14.0, 4.5, 4.6, 1.1, M.terraW); if (!GLB) skin(13.96, 14.0, .13, 4.5, 1.0, M.terraW);
  // ?glb: the planter sits low behind the facade's U cut (renders p3, p5: a plaster rim, the tree above it)
  const pH = GLB ? .45 : 1.1, pM = GLB ? M.wall : M.terraW;
  sector(13.84, 3.45, 1.04, 1.15, -Math.PI - .14, .14, 0, pH, pM); sector(13.84, 3.45, 1.02, 1.17, -Math.PI - .14, .14, pH, pH + .03, M.greige, {s: false});
  sector(13.84, 3.45, 0, 1.04, -Math.PI - .14, .14, pH - .2, pH - .18, M.soil, {s: false}); bx(13.84, 13.96, pH - .2, pH - .18, 2.41, 4.5, M.soil, {s: false});
  tree(13.55, 3.5, LY + pH - .18, 2.1, true);
  const f4_tail = f4_path([[13.97, 2.36], [13.93, 1.8], [13.84, 1.35], [13.68, .92], [13.48, .55], [13.25, .25], [13.08, .13]], 24);
  f4_band(f4_tail, .1, 0, 1.1, M.terraW); f4_band(f4_tail, .14, 1.1, .03, M.greige, 0, {s: false});
  if (!GLB) f4_prism([...f4_tail, [13.96, .13], [13.96, 2.36]], .85, .02, M.soil, {s: false});   // with ?glb this strip is outside the facade
  for (const [x, z, s] of [[13.75, 1.9, .3], [13.7, 1.3, .26], [13.62, .8, .24], [13.8, .55, .22], [13.25, 2.9, .3], [13.4, 4.1, .28], [14.0 - .25, 3.0, .26]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), M.leaf2); b.scale.y = .8; b.position.set(x, LY + (z < 2.4 ? .87 : .94) + s * .5, z); add(b, {s: false}); }
  cyl(10.95, .6, .38, LY, .6, M.potT, {}, 28, .42); tree(10.95, .6, LY + .6, 3.0, true);
  lamps([[1.6, 2.5], [1.0, 3.9], [4.0, 1.4], [4.9, 3.75], [3.0, 3.88], [7.1, 2.9], [9.65, 2.9]], [[4.0, 1.4], [8.3, 2.5]]);

  // ================= ROOF (+14.85) + terrace canopy =================
  level('R', 5); setLH(.55);
  slab(14.85, rectP(0, 10.45, 0, 4.7), [rectP(.15, 2.35, 1.62, 4.55), f4_well, circP(4.55, 3.85, .32, 24)], M.conc);
  box(10.35, 10.55, 14.85, TOP, .1, 4.6, M.plaster);
  { // glass-block skylight over the back stair; glass over the light well and the round skylight; water tank + solar panels
    box(.15, 2.35, 14.82, 14.84, 1.62, 4.55, M.frost, {s: false, sh: false});
    for (let x = .15; x <= 2.36; x += .44) box(x - .02, x + .02, 14.7, 14.84, 1.62, 4.55, M.white, {s: false});
    for (let z = 1.62; z <= 4.56; z += .42) box(.15, 2.35, 14.7, 14.84, z - .02, z + .02, M.white, {s: false});
    f4_prism(f4_well, .01, .02, M.glass, {s: false, sh: false});
    cyl(4.55, 3.85, .32, 14.86, .02, M.glass, {s: false, sh: false}, 24);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1.5, 24), M.chrome); t.rotation.x = Math.PI / 2; t.position.set(3.6, 15.5, 2.6); add(t);
    for (const x of [6.6, 8.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, .04, 1.0), std(0x1d2a3a, {metalness: .6, roughness: .2})); p.position.set(x, 15.3, 3.4); p.rotation.x = -.25; add(p); }
    // canopy: a curved slab over the terrace with a round opening filled by radial slats. ?glb: left out, the street view of the renders shows only sky over the facade's top (12.5)
    if (!GLB) {
      const pts = [[10.45, .1], [12.9, .1]]; for (let i = 1; i < 24; i++) { const a = Math.PI - Math.PI * i / 24; pts.push([12.9 + .75 * Math.sin(a), 2.35 + 2.25 * Math.cos(a)]); } pts.push([12.9, 4.6], [10.45, 4.6]);
      const s = poly(pts); const h = new THREE.Path(); circP(12.0, 2.35, 1.05, 40).forEach(([x, z], i) => i ? h.lineTo(x, -z) : h.moveTo(x, -z)); s.holes.push(h);
      const g = new THREE.ExtrudeGeometry(s, {depth: .2, bevelEnabled: false, curveSegments: 2}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, M.plaster); m.position.y = 14.65; add(m, {s: false});
      for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, sl = new THREE.Mesh(new THREE.BoxGeometry(.82, .1, .035), M.white); sl.position.set(12.0 + .64 * Math.sin(a), 14.78, 2.35 + .64 * Math.cos(a)); sl.rotation.y = a - Math.PI / 2; add(sl, {s: false}); }
      cyl(12.0, 2.35, .24, 14.72, .12, M.white, {s: false}, 24); cyl(12.0, 2.35, 1.05, 14.86, .01, M.glass, {s: false, sh: false}, 40);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cyl(12.0 + 1.2 * Math.sin(a), 2.35 + 1.2 * Math.cos(a), .035, 14.55, .1, M.dark, {s: false, sh: false}, 10); }
    }
  }
}
