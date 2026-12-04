import * as THREE from 'three';
import {DEG, LITE} from '../core/env.js';
import {M, std} from '../core/materials.js';
import {G, LH, LY, add, cur, level, ptLights, setCur} from '../core/state.js';
import {A, C, P, R, arcW, box, bx, cyl, hArch, holes, lamps, patch, poly, rb, rectP, sector, seg, skin, slab, stair, vshape, w} from '../core/geometry.js';
import {blobs, chair, fan, moto, obox, plant, toilet, tree, wardrobe} from '../core/furniture.js';

export function buildGround() {
  // ================= GROUND FLOOR (+0.00): grey stone floor, timber-look planks at the lobby =================
  level('G', 0);
  // ground-floor builders: an upright extrusion of a plan outline, a flat floor patch of any outline, a capsule outline,
  // and the circle through three points (used for the curved WC wall)
  const g_ext = (pts, y0, y1, mat, o) => { const g = new THREE.ExtrudeGeometry(poly(pts), {depth: y1 - y0, bevelEnabled: false, curveSegments: 2}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o); };
  const g_patch = (pts, mat, dy = .006) => { const g = new THREE.ShapeGeometry(poly(pts)); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + dy; add(m, {s: false, sh: false}); return m; };
  const g_capsule = (x0, x1, z0, z1, n = 10) => { const r = (z1 - z0) / 2, c = (z0 + z1) / 2, p = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; p.push([x1 - r + r * Math.cos(a), c + r * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; p.push([x0 + r + r * Math.cos(a), c + r * Math.sin(a)]); } return p; };
  function g_circ3([ax, az], [bx_, bz], [cx_, cz]) { const d = 2 * (ax * (bz - cz) + bx_ * (cz - az) + cx_ * (az - bz)), q = (x, z) => x * x + z * z; const ux = (q(ax, az) * (bz - cz) + q(bx_, bz) * (cz - az) + q(cx_, cz) * (az - bz)) / d, uz = (q(ax, az) * (cx_ - bx_) + q(bx_, bz) * (ax - cx_) + q(cx_, cz) * (bx_ - ax)) / d; return [ux, uz, Math.hypot(ax - ux, az - uz)]; }
  slab(0, rectP(0, 14, 0, 4.7), [], M.stone);
  // garage + lobby floor: white stick planks, meeting the grey stone of the living room in a curve round the spiral stair
  { const pts = [[10.42, 3.55], [9.62, 2.88]]; for (let i = 0; i <= 14; i++) { const a = .42 + (2.56 - .42) * i / 14; pts.push([8.97 + 1.6 * Math.sin(a), 1.43 + 1.6 * Math.cos(a)]); }
    pts.push([9.9, .1], [14.0, .1], [14.0, 4.6], [11.63, 4.6], [11.63, 3.55]); g_patch(pts, M.plank);
    const e = []; for (let i = 0; i <= 14; i++) { const a = .42 + (2.56 - .42) * i / 14; e.push([8.97 + 1.6 * Math.sin(a), 1.43 + 1.6 * Math.cos(a)]); }
    for (let i = 0; i < e.length - 1; i++) seg(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], LY, .012, M.white, .03, {s: false, sh: false, ext: .01}); }
  patch(9.0, 11.6, 3.55, 4.6, M.greT, .009);
  // WC 01 (plan): a short wall from the party wall, a curved wall carrying a curved sliding door (parked open behind it),
  // then a straight wall facing the garage and the wall to the shoe closet
  w(9.01, 4.6, 9.01, 4.0);
  { const [ux, uz, R] = g_circ3([9.0, 4.02], [9.85, 3.9], [10.47, 3.55]), ang = (x, z) => Math.atan2(x - ux, z - uz);
    const a0 = ang(9.0, 4.02), a1 = ang(9.85, 3.9), a2 = ang(10.47, 3.55);
    arcW(ux, uz, R, a0, a1, M.wall, LY, LH, .07); arcW(ux, uz, R, a1, a2, M.wall, LY + 2.12, LH - 2.12, .07);
    const r = R - .065; arcW(ux, uz, r, Math.asin((9.3 - ux) / r), Math.asin((10.09 - ux) / r), M.door, LY + .01, 2.1, .035, {s: false});
    arcW(ux, uz, R - .03, a1, a2, M.chrome, LY + 2.1, .02, .04, {s: false, sh: false}); }
  w(10.42, 3.55, 11.63, 3.55); w(11.63, 3.55, 11.63, 4.6);
  // lobby glazing: slim white frames with arched mullions
  function glassA(x, z0, z1) {
    seg(x, z0, x, z1, LY, LH, M.glass, .02, {sh: false});
    const n = Math.max(1, Math.round((z1 - z0) / .65)), pw = (z1 - z0) / n;
    for (let i = 0; i <= n; i++) bx(x - .025, x + .025, 0, LH, z0 + i * pw - .02, z0 + i * pw + .02, M.frameW, {s: false});
    for (const y of [.05, LH - .05, 1.0]) bx(x - .025, x + .025, y - .02, y + .02, z0, z1, M.frameW, {s: false});
    for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(pw / 2 - .02, .014, 6, 24, Math.PI), M.frameW); t.rotation.y = Math.PI / 2; t.position.set(x, LY + 1.9, z0 + (i + .5) * pw); add(t, {s: false}); bx(x - .015, x + .015, 1.0, 1.9, z0 + (i + .5) * pw - .012, z0 + (i + .5) * pw + .012, M.frameW, {s: false}); }
  }
  // garage | lobby (plan): a pier at the party wall, two sliding glass panels (one parked open behind the first),
  // a pier, a fixed pane into the shoe closet, then solid wall to the far party wall
  w(12.76, .1, 12.76, .48); glassA(12.75, .48, 1.6); glassA(12.81, .56, 1.56); glassA(12.75, 2.55, 3.47);
  w(12.76, 3.47, 12.76, 3.69); glassA(12.76, 3.69, 4.2); w(12.76, 4.2, 12.76, 4.6);
  // street front behind the folding gate: the same arched glazing, one panel slid open for the way in
  glassA(13.97, .2, 1.5); glassA(13.92, .26, 1.45); glassA(13.97, 2.5, 3.49);
  // spiral stair: open oak treads, a solid oak stringer ribbon, slim core
  // spiral stair as the plans draw it: 1.4 m outer radius round an open 0.35 m core; a twisting oak band on the inner
  // edge carries the thin oak treads, a glass balustrade runs on the outer edge
  stair([{c: [8.97, 1.43], r: .875, a0: -5 * DEG, a1: 272 * DEG}], 1.05, 0, 2.8 / 17, 17, 'lr', {thin: true, rm: M.oakD, rmR: M.glass, drop: .32, mat: M.oak});
  // kitchen (plan): an L of sage shaker units along the party wall (farmhouse sink) and back along the window wall, where
  // the induction hob sits over an oven and the run ends in a rounded corner with a white upstand (renders)
  wardrobe(.8, 3.7, .12, .73, .84, M.sage, '+z', .62, .14);
  { const L = (e) => { const p = [[.2 - e, .1], [.8 + e, .1], [.8 + e, 1.85]]; for (let i = 1; i < 8; i++) { const a = Math.PI / 2 * (1 - i / 8); p.push([.6 + (.2 + e) * Math.sin(a), 1.85 + (.2 + e) * Math.cos(a)]); } p.push([.6, 2.05 + e], [.2 - e, 2.05 + e]); return p; };
    g_ext(L(0), .1, .84, M.sage); g_ext(L(-.04), 0, .1, M.dark); g_ext(L(.02), .84, .88, M.white);
    for (const z of [.95, 1.75]) bx(.8, .805, .12, .82, z - .003, z + .003, M.grey, {s: false});
    bx(.8, .805, .5, .506, .75, 1.85, M.grey, {s: false}); }
  rb(.3, .75, .88, .895, 1.0, 1.75, M.screen, .01, {s: false}); bx(.8, .815, .2, .78, 1.05, 1.7, M.screen, {s: false}); bx(.815, .83, .72, .74, 1.12, 1.63, M.chrome, {s: false});
  rb(.25, .78, .88, 1.22, 1.88, 1.92, M.white, .015);
  rb(.2, 3.72, .84, .88, .1, .75, M.white, .01);
  skin(.8, 3.7, .1, .12, .55, M.terrW, .88);
  rb(2.45, 3.1, .5, .89, .3, .77, M.white, .03); cyl(2.78, .22, .012, LY + .88, .32, M.chrome, {s: false}, 8); bx(2.77, 2.79, 1.18, 1.2, .22, .4, M.chrome, {s: false});
  rb(1.3, 3.65, 1.55, 2.35, .12, .47, M.sage, .015); for (const x of [1.89, 2.48, 3.06]) bx(x - .003, x + .003, 1.58, 2.32, .47, .475, M.grey, {s: false});
  bx(1.3, 3.65, 1.95, 1.956, .47, .475, M.grey, {s: false});
  for (const y of [1.55, 1.95, 2.33]) bx(.85, 1.3, y, y + .02, .12, .45, M.cream, {s: false});
  for (const [x, y] of [[.95, 1.57], [1.07, 1.57], [1.19, 1.57], [.95, 1.97], [1.07, 1.97], [1.19, 1.97]]) cyl(x, .25, .035, LY + y, .1, M.potT, {s: false}, 10);
  // duct against the party wall behind the tall bank (plan), then the tall bank facing the kitchen: oak larder, white
  // French-door fridge with a black frame under an oak cabinet, oak end panels; the living-room wall ends round
  bx(3.7, 3.78, 0, 2.8, .1, .42, M.wall); bx(3.7, 4.7, 0, 2.8, .34, .42, M.wall);
  wardrobe(3.73, 4.68, .42, 1.05, 2.6, M.oak, '-x', 1.0, .5);
  rb(3.76, 4.36, 0, 1.8, 1.06, 1.99, M.white, .02); bx(3.735, 3.76, .02, 1.79, 1.05, 2.0, M.black, {s: false});
  bx(3.73, 3.74, .05, 1.76, 1.08, 1.515, M.white, {s: false}); bx(3.73, 3.74, .05, 1.76, 1.535, 1.97, M.white, {s: false});
  for (const z of [1.495, 1.555]) bx(3.715, 3.73, .85, 1.35, z - .006, z + .006, M.black, {s: false});
  rb(3.73, 4.68, 1.82, 2.6, 1.05, 2.06, M.oak, .015); bx(3.725, 3.73, 1.85, 2.57, 1.553, 1.559, M.grey, {s: false});
  bx(4.36, 4.68, 0, 1.82, 1.05, 2.06, M.oak); bx(3.73, 4.36, 0, 1.82, 2.0, 2.06, M.oak);
  w(4.75, .1, 4.75, 2.0); cyl(4.75, 2.0, .06, LY, LH, M.wall, {}, 20);
  // island on the plan's band (z 2.87-3.68): a long oak top with rounded ends over a planted terrazzo drum at the window end,
  // sage drawers and a terrazzo drum at the living end; three chairs a side (plan); glass bubble pendants
  g_ext(g_capsule(.2, 3.56, 2.87, 3.68), .74, .79, M.oak);
  cyl(.6, 3.275, .33, LY, .98, M.terrW, {}, 32); cyl(.6, 3.275, .3, LY + .975, .01, M.soil, {s: false}, 28); plant(.6, 3.275, LY + .58, .95);
  cyl(3.16, 3.275, .38, LY, .74, M.terrW, {}, 32);
  rb(2.45, 2.98, .1, .74, 2.92, 3.63, M.sage, .015); for (const z of [2.915, 3.635]) { bx(2.45, 2.98, .42, .426, z - .003, z + .003, M.grey, {s: false}); bx(2.712, 2.718, .1, .74, z - .003, z + .003, M.grey, {s: false}); }
  for (const x of [1.01, 1.66, 2.31]) { chair(x, 3.88, '-z', M.boucle); chair(x, 2.67, '+z', M.boucle); }
  blobs(1.75, 3.27, LY + 5.22, 9, .4);
  // arched zellige niche in a false wall on the party wall, white sideboard with rounded ends, two floating shelves
  // (it sits at the living-room end of the double-height kitchen, next to the TV wall, as the renders show)
  vshape(holes(R(.2, 4.68, 0, 3.85), [A(2.75, 4.5, 0, 3.7)]), 'x', 4.45, .15, M.wall, {});
  vshape(A(2.75, 4.5, 0, 3.7), 'x', 4.58, .02, M.zel);
  rb(2.78, 4.47, .06, .84, 4.15, 4.58, M.white, .2); rb(2.76, 4.49, .84, .88, 4.13, 4.58, M.cream, .02);
  for (const x of [3.33, 3.92]) bx(x - .003, x + .003, .1, .8, 4.145, 4.15, M.grey, {s: false}); bx(2.95, 4.3, .47, .475, 4.145, 4.15, M.grey, {s: false});
  for (const y of [1.5, 1.95]) rb(3.05, 4.2, y, y + .035, 4.33, 4.58, M.cream, .012, {s: false});
  rb(2.98, 3.2, .88, 1.22, 4.3, 4.5, M.cream, .03, {s: false}); for (const [x, y, h] of [[3.3, 1.535, .2], [3.5, 1.535, .14], [3.9, 1.985, .22], [4.05, 1.985, .12]]) cyl(x, 4.46, .045, LY + y, h, M.pot, {s: false}, 12, .03);
  // double-height kitchen (x 0.1-4.7, the mezzanine stops at the living-room wall): curved vault where the walls meet the 2nd-floor slab
  for (const [zc, t0] of [[.1 + 1.4, Math.PI / 2], [4.6 - 1.4, 0]]) { const g = new THREE.CylinderGeometry(1.4, 1.4, 4.6, 24, 1, true, t0, Math.PI / 2), m = new THREE.Mesh(g, M.wallD); m.rotation.z = Math.PI / 2; m.position.set(2.4, 5.25 - 1.4, zc); add(m, {s: false, sh: false}); }
  // living (renders, on the plan's sofa footprint): a false wall on the party wall with three carved shelf slots, a curved
  // two-piece boucle sofa, the brown armchair where the plan draws the chaise, a big round two-tier table, oval jute rug
  { const sh = R(5.0, 8.2, 0, LH);
    for (const [x0, x1, y] of [[5.75, 8.0, 1.95], [5.55, 8.05, 1.55], [5.9, 7.85, 1.15]]) { const h = new THREE.Path(); h.moveTo(x0, LY + y); h.lineTo(x1, LY + y); h.quadraticCurveTo((x0 + x1) / 2, LY + y + .38, x0, LY + y); sh.holes.push(h); }
    vshape(sh, 'x', .1, .15, M.wall, {}); }
  { const cx = 6.95, cz = 5.55, a0 = Math.PI - .235, a1 = Math.PI + .235;
    for (const [b0, b1] of [[a0, Math.PI - .006], [Math.PI + .006, a1]]) {
      sector(cx, cz, 4.4, 5.28, b0, b1, .06, .4, M.boucle); sector(cx, cz, 5.0, 5.3, b0, b1, .4, .78, M.boucle);
      sector(cx, cz, 4.45, 5.0, b0 + .004, b1 - .004, .4, .5, M.boucle, {s: false}); }
    for (const a of [a0 + .07, a1 - .07, Math.PI - .05]) { const x = cx + 4.85 * Math.sin(a), z = cz + 4.85 * Math.cos(a); rb(x - .2, x + .2, .5, .78, z - .1, z + .08, M.linen, .08, {s: false}); } }
  { const cx = 5.42, cz = 1.5, f = Math.atan2(-1.33, -.35);
    cyl(cx, cz, .4, LY + .03, .4, M.brownB, {}, 32); sector(cx, cz, .25, .42, f - 1.45, f + 1.45, .4, .8, M.brownB); }
  { const rug = cyl(6.95, 1.5, 1.0, 0, .012, M.jute, {s: false, sh: false}, 48); rug.scale.x = 1.6; }
  cyl(6.75, 1.85, .3, LY + .02, .17, M.dkWood, {}, 40); cyl(6.75, 1.85, .4, LY + .02, .05, M.oak, {s: false}, 40); cyl(6.75, 1.85, .46, LY + .19, .06, M.oak, {}, 48);
  for (const [x, z, h] of [[6.6, 1.75, .12], [6.9, 1.95, .18]]) cyl(x, z, .05, LY + .25, h, M.pot, {s: false}, 12, .03);
  // TV wall (renders): a raised plaster panel on the party wall ending in a curved fin, floating white console, wavy lamps
  bx(4.85, 8.35, 0, LH, 4.5, 4.6, M.wall); arcW(8.35, 4.25, .25, 0, Math.PI / 2, M.wall, LY, LH, .06);
  rb(5.0, 8.3, .12, .4, 4.12, 4.5, M.white, .1); rb(4.98, 8.32, .4, .43, 4.1, 4.5, M.cream, .015, {s: false});
  for (const x of [5.85, 6.65, 7.5]) bx(x - .003, x + .003, .14, .38, 4.115, 4.12, M.grey, {s: false});
  bx(6.0, 7.5, 1.05, 1.9, 4.46, 4.5, M.screen, {s: false});
  { const ol = std(0xb4aa5c, {roughness: .5});
    for (const [x, z, h] of [[8.72, 4.3, 1.6], [8.85, 4.05, 1.35]]) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(x + .06 * Math.sin(t * Math.PI * 5), LY + .03 + t * h, z)); }
      add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .03, 8), ol), {s: false}); cyl(x, z, .14, LY, .03, ol, {s: false}, 20);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), M.lamp); b.position.set(x, LY + h + .1, z); add(b, {s: false, sh: false}); } }
  // WC 01: stick tiles on the party wall, round walnut vanity and basin (plan), black pill mirror, toilet facing the door
  skin(9.06, 11.58, 4.57, 4.6, 2.3, M.stick); skin(11.55, 11.58, 3.6, 4.57, 2.3, M.stick);
  toilet(11.2, 4.1, '-x');
  cyl(9.62, 4.32, .25, LY + .1, .7, M.walnut, {}, 32); cyl(9.62, 4.32, .26, LY + .8, .03, M.white, {s: false}, 32);
  cyl(9.62, 4.32, .19, LY + .83, .1, M.white, {s: false}, 28); cyl(9.62, 4.53, .012, LY + .9, .2, M.chrome, {s: false}, 8);
  vshape(P(9.44, 9.8, 1.15, 2.05), 'x', 4.545, .02, M.mirror); vshape(holes(P(9.41, 9.83, 1.12, 2.08), [P(9.44, 9.8, 1.15, 2.05)]), 'x', 4.54, .03, M.black);
  // garage: two cream scooters nose to the party wall (plan), a wavy mirror on that wall, three round lamps in the WC wall
  moto(10.52, 1.4, Math.PI / 2, M.cream); moto(11.15, 1.4, Math.PI / 2, M.cream);
  { const s = new THREE.Shape(); s.moveTo(12.62, LY + .15); s.lineTo(12.62, LY + 2.3); s.lineTo(11.62, LY + 2.3);
    for (let i = 0; i <= 24; i++) { const y = 2.3 - 2.15 * i / 24; s.lineTo(11.62 - .09 * Math.sin(i / 24 * Math.PI * 5), LY + y); } s.closePath();
    vshape(s, 'x', .1, .012, M.mirror); }
  for (const [y, lit] of [[.85, 0], [1.35, 1], [1.85, 1]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 8, 24), M.white); t.position.set(11.12, LY + y, 3.49); add(t, {s: false, sh: false});
    const d = new THREE.Mesh(new THREE.CircleGeometry(.1, 24), M.wallD); d.rotation.y = Math.PI; d.position.set(11.12, LY + y, 3.495); add(d, {s: false, sh: false});
    if (lit) { const b = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), M.lamp); b.position.set(11.12, LY + y, 3.46); add(b, {s: false, sh: false}); } }
  cyl(12.35, 3.2, .17, LY, .45, M.dark, {}, 20, .2); { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), M.linen); b.scale.y = 1.2; b.position.set(12.08, LY + .2, 3.3); add(b, {s: false}); }
  // shoe closet (plan): oak double door with three portholes a leaf, slanted shoe shelves at the back, oak coat pegs
  for (const [x0, x1] of [[11.7, 12.19], [12.2, 12.69]]) { const c = (x0 + x1) / 2; vshape(holes(R(x0, x1, .01, 2.1), [C(c, .75, .1), C(c, 1.3, .1), C(c, 1.85, .1)]), 'x', 3.53, .04, M.oak); }
  seg(11.68, 3.57, 12.71, 3.57, LY + 2.12, LH - 2.12, M.wall, .1); bx(11.66, 12.73, 2.1, 2.15, 3.52, 3.62, M.oak, {s: false});
  for (const x of [11.66, 12.68]) bx(x, x + .05, 0, 2.15, 3.52, 3.62, M.oak, {s: false});
  bx(11.72, 11.75, 0, 1.25, 4.22, 4.58, M.white); bx(12.63, 12.66, 0, 1.25, 4.22, 4.58, M.white); bx(11.72, 12.66, 1.22, 1.26, 4.2, 4.58, M.white);
  for (let i = 0; i < 6; i++) { const m = bx(11.75, 12.63, .17 + i * .18, .19 + i * .18, 4.24, 4.56, M.white, {s: false}); m.rotation.x = -.32; }
  plant(12.4, 4.4, LY + 1.26, .5); bx(11.68, 11.71, 1.45, 1.6, 3.75, 4.15, M.oak, {s: false});
  for (const z of [3.83, 3.95, 4.07]) seg(11.7, z, 11.86, z, LY + 1.55, .025, M.oak, .025, {s: false});
  // lobby: pegboard nook with a shelf and a shoe rail on the party wall, tall white parcel box with perforated doors at the
  // street wall (opened from outside as well), slanted planter in the front corner, one scooter (plan)
  skin(12.82, 13.65, 4.55, 4.58, 2.2, M.pegW); rb(12.82, 13.65, 2.0, 2.03, 4.3, 4.56, M.white, .01, {s: false});
  for (const y of [.12, .26]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .8, 8), M.chrome); t.rotation.z = Math.PI / 2; t.position.set(13.24, LY + y, 4.42); add(t, {s: false, sh: false}); }
  rb(13.0, 13.3, .85, 1.4, 4.5, 4.55, M.linen, .02, {s: false}); cyl(13.55, 4.55, .09, LY + 1.45, .02, M.white, {s: false}, 20);
  rb(13.65, 13.98, 0, 2.25, 3.49, 4.2, M.white, .01); bx(13.64, 13.65, .1, 1.1, 3.52, 4.17, M.pegW, {s: false}); bx(13.64, 13.65, 1.15, 2.15, 3.52, 4.17, M.pegW, {s: false});
  for (const y of [.95, 1.3]) bx(13.62, 13.65, y, y + .1, 3.53, 3.56, M.white, {s: false});
  g_ext([[12.81, .1], [12.81, .5], [13.9, .17], [13.9, .1]], 0, .42, M.wall); g_patch([[12.85, .12], [12.85, .45], [13.8, .17], [13.8, .12]], M.soil, .425);
  for (const [x, z] of [[13.0, .26], [13.3, .2], [13.6, .16]]) for (let i = 0; i < 4; i++) cyl(x + (i - 1.5) * .04, z + (i % 2) * .03, .02, LY + .42, .25 + i * .07, M.leaf, {s: false}, 6);
  moto(13.27, 1.4, Math.PI / 2, M.cream);
  lamps([[6.2, 1.2], [6.2, 3.6], [8.3, 3.7], [11.0, 2.6], [12.2, 2.6], [13.4, 2.4], [10.3, 4.05], [12.2, 4.3], [13.4, 4.3]], [[6.4, 2.2, 4], [11.5, 2.2]]);
  if (!LITE) { const l = new THREE.PointLight(0xffe2bf, 4, 6, 1.6); l.position.set(2.3, 2.6, 2.9); cur.add(l); ptLights.push(l); }
  // back garden (plan): the boundary wall runs slightly askew; timber deck, a planted bed along the near party wall, the
  // tree in a round terrazzo ring, a round low tea table with four floor seats (renders); glass roof on white ribs,
  // white arches over sage scalloped tiles on the boundary wall (renders), ceiling fan
  setCur(G.shell);
  g_ext([[-1.98, 4.9], [-2.19, 4.9], [-2.07, -.2], [-1.9, -.2]], -.12, 5.4, M.plaster);
  g_ext([[-1.95, .12], [0, .12], [0, 4.49], [-1.98, 4.49]], -.12, 0, M.wood, {w: true, s: false});
  box(-2.0, 0, -.12, 5.4, -.2, .12, M.plaster); box(-2.0, 0, -.12, 5.4, 4.49, 4.9, M.plaster);
  for (const [z0, z1] of [[.3, 1.45], [1.75, 2.95], [3.25, 4.35]]) { const x = -1.9 - .08 * ((z0 + z1) / 2 - .1) / 4.5; vshape(hArch(z0, z1, 0, 3.9), 'z', x + .02, .02, M.scallop); vshape(holes(hArch(z0 - .08, z1 + .08, 0, 3.98), [hArch(z0, z1, 0, 3.9)]), 'z', x + .05, .05, M.white); }
  box(-2.0, 0, 5.36, 5.38, .12, 4.49, M.glass, {s: false, sh: false});
  for (let x = -1.85; x < 0; x += .55) box(x - .03, x + .03, 5.3, 5.38, .12, 4.49, M.white, {s: false});
  g_ext([[-1.92, .12], [-.02, .12], [-.02, .85], [-1.92, .85]], 0, .4, M.white); g_ext([[-1.88, .16], [-.06, .16], [-.06, .81], [-1.88, .81]], .4, .41, M.soil, {s: false});
  plant(-1.72, .48, LY + .1, 1.0, 2); plant(-1.35, .48, LY + .1, 1.25); plant(-.75, .48, LY + .1, 1.15); plant(-.3, .48, LY + .1, .9);
  cyl(-.96, 1.65, .22, 0, .3, M.terrW, {}, 28); cyl(-.96, 1.65, .19, .3, .01, M.soil, {s: false}, 24); tree(-.96, 1.65, .3, 4.4);
  cyl(-.66, 3.28, .2, 0, .3, M.terrW, {}, 28); cyl(-.66, 3.28, .48, .3, .06, M.terrW, {}, 40);
  for (const [x, z, back] of [[-.96, 4.02, '-z'], [-.36, 4.02, ''], [-.96, 2.54, ''], [-.36, 2.54, '+z']]) {
    rb(x - .21, x + .21, .02, .1, z - .21, z + .21, M.linen, .04, {s: false});
    if (back) obox(x, z, back, -.24, -.19, -.2, .2, .05, .55, M.oak, .015, {s: false}); }
  fan(-.75, 3.1, 4.7);
}
