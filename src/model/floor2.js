import * as THREE from 'three';
import {DEG} from '../core/env.js';
import {cv, tileTex} from '../core/textures.js';
import {M, std} from '../core/materials.js';
import {LH, LY, add, level} from '../core/state.js';
import {A, P, R, arcW, bx, circP, cyl, glassW, holes, lamps, patch, poly, rb, rectP, sector, seg, skin, slab, stair, vshape, w} from '../core/geometry.js';
import {bed2, chair, lampT, monitor, obox, plant, shower, standW, toilet, tree, wardrobe} from '../core/furniture.js';
import {mould, vaultEdges} from '../core/parts.js';

export function buildFloor2() {
  // ================= 2ND FLOOR (+5.40) =================
  level('F2', 2);
  // helpers for this floor only
  const f2M = {vst: std(0xffffff, {map: tileTex(['#f5f4f1', '#f0efeb', '#f3f2ee'], 12, 4, '#d9d5cf', 2), roughness: .3}), gfl: std(0xb4b1ac, {roughness: .45}),
    disp: std(0xffffff, {map: cv(64, 96, (g, w, h) => { g.fillStyle = '#e8c98f'; g.fillRect(0, 0, w, h); const c = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#e67e22', '#8e44ad', '#ecf0f1', '#34495e']; for (let y = 2; y < h - 4; y += 6) for (let x = 2; x < w - 4; x += 8) { g.fillStyle = c[(x * 7 + y * 3) % c.length]; g.fillRect(x, y + 1, 6, 3); } }), emissive: 0x3a2a10, roughness: .4}),
    wd: std(0xdcd8d2, {roughness: .55}), wdG: std(0x55575a, {roughness: .5}), flute: std(0xffffff, {map: cv(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, '#d9d2c8'); gr.addColorStop(.5, '#f6f2ec'); gr.addColorStop(1, '#d4ccc1'); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, h); } }), roughness: .6})};
  function f2_prism(pts, y0, y1, mat, o) { const g = new THREE.ExtrudeGeometry(poly(pts), {depth: y1 - y0, bevelEnabled: false, curveSegments: 1}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o); }
  // concave ceiling coves: along x at the z edges (vaultEdges) and along z at the x edges
  function f2_coveZ(x, z0, z1, r, end) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1 - z0, 20, 1, true, end ? Math.PI / 2 : Math.PI, Math.PI / 2), M.wallD); m.rotation.x = Math.PI / 2; m.position.set(end ? x - r : x + r, LY + LH - r, (z0 + z1) / 2); add(m, {s: false, sh: false}); }
  // a flat panel with a round knob (hidden cupboard door) on a wall face along z
  function f2_knobPanel(x, z0, z1, f) { const d = f === '+x' ? 1 : -1; for (const [a, b, c, e] of [[z0, z1, .12, .14], [z0, z1, 2.18, 2.2], [z0, z0 + .02, .12, 2.2], [z1 - .02, z1, .12, 2.2]]) bx(d > 0 ? x : x - .015, d > 0 ? x + .015 : x, c, e, a, b, M.white, {s: false, sh: false}); const k = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .03, 20), M.white); k.rotation.z = Math.PI / 2; k.position.set(x + d * .02, LY + 1.05, z1 - .12); add(k, {s: false}); }
  // arched infill over a doorway in a wall along z (fills the corners between the lintel line and a round arch)
  function f2_archTop(x, z0, z1, ys, t, mat = M.wall) { const r = (z1 - z0) / 2, s = new THREE.Shape(); s.moveTo(z0, LY + ys); s.lineTo(z0, LY + LH); s.lineTo(z1, LY + LH); s.lineTo(z1, LY + ys); s.absarc((z0 + z1) / 2, LY + ys, r, 0, Math.PI, false); vshape(s, 'z', x + t / 2, t, mat, {}); }

  // slab: the S2 hole keeps its rectangle (contract with the mezzanine stair); the WC 03 floor inside the curved wall is
  // laid back over the hole's corner (plan); the light well stays open
  // the slab's front edge follows the drum (WC 02 wall, outer face r 2.97), so the cove under it shows from the street
  const f2a0 = 86.7 * DEG, f2Drum = [...circP(11.03, 2.3, 2.97, 12, 128.8 * DEG, f2a0), [11.03 + 2.97 * Math.sin(f2a0), 2.3 + 2.97 * Math.cos(f2a0)]];
  slab(5.4, [[0, 0], [14, 0], [14, .15], ...f2Drum, [14, 4.7], [0, 4.7]], [rectP(3.3, 6.2, 2.45, 4.55), rectP(6.3, 10.3, .12, 1.35)], M.wood);
  slab(5.4, [[3.3, 4.55], [3.45, 4.55], ...circP(4.5, 3.58, 1.05, 12, -Math.PI / 2, -Math.PI), [4.5, 2.53], [4.5, 2.45], [3.3, 2.45]], [], f2M.gfl);
  patch(0, 2.4, .1, 4.6, M.gwood); patch(2.4, 6.25, .1, 1.5, M.gwood); patch(4.6, 6.25, 1.5, 2.55, M.gwood);
  patch(2.44, 3.45, 1.58, 4.57, f2M.gfl); patch(3.45, 4.55, 1.58, 2.55, f2M.gfl);
  patch(7.38, 12.72, 1.38, 4.57, M.herr); patch(10.42, 12.72, .1, 1.28, M.dot, .009); patch(12.82, 13.97, .5, 2.48, M.dot, .009); patch(12.82, 14.0, 2.48, 4.57, M.tile);

  // ---------- walls (positions from the plan) ----------
  // bedroom 03 | closet + WC 03 (the 3rd-floor stair's outer edge stops at x 2.55, so this wall stays full height)
  w(2.4, 1.48, 2.4, 4.6);
  // WC 03: doorway from the closet with a sliding leaf parked inside, side wall, wall to the stair hole
  w(2.4, 1.53, 4.6, 1.53, [[.49, 1.29, 0]]); w(4.6, 1.48, 4.6, 2.6); w(4.55, 2.55, 6.25, 2.55);
  rb(3.7, 4.5, .01, 2.08, 1.62, 1.66, M.white, .01, {s: false}); bx(2.89, 4.52, 2.1, 2.13, 1.61, 1.68, M.black, {s: false});
  // WC 03 curved wall against the stair well (low where the upper flight passes), frosted panel between shower and stair
  arcW(4.5, 3.58, 1.05, -Math.PI / 2, -.67 * Math.PI, M.wall, LY, 2.1, .1); arcW(4.5, 3.58, 1.05, -.67 * Math.PI, -Math.PI, M.wall, LY, LH, .1);
  arcW(4.5, 3.58, 1.105, -Math.PI / 2, -Math.PI, f2M.vst, LY, 1.95, .012);
  seg(3.48, 3.58, 3.48, 4.57, LY, 1.85, M.frost, .03); for (const z of [3.6, 4.55]) bx(3.45, 3.51, 0, 1.85, z - .02, z + .02, M.black, {s: false}); bx(3.45, 3.51, 1.82, 1.86, 3.58, 4.57, M.black, {s: false});
  // closet door from the hall: hinged at the far end, opening into the closet
  w(6.25, .1, 6.25, 1.48); w(6.25, 2.55, 6.25, 1.48, [[.1, 1.0, -1]]);
  // hall end: wall with a pill-shaped window onto the light well; rounded corner at the party wall
  vshape(holes(R(6.3, 7.3, 0, LH), [P(6.55, 7.05, .45, 2.35)]), 'x', 1.28, .1, M.wall, {});
  vshape(P(6.55, 7.05, .45, 2.35), 'x', 1.325, .01, M.glass, {s: false, sh: false});
  arcW(6.61, 3.85, .75, 0, Math.PI / 2, M.wall, LY, LH, .1);
  // balustrade wall carried from the stair into the hall, rounded end
  seg(6.2, 3.62, 6.78, 3.62, LY, .95, M.wall, .08); cyl(6.78, 3.62, .04, LY, .95, M.wall, {}, 12);
  // light-well side: closet wall, sliding glass, bedroom wall
  w(7.35, 1.33, 8.0, 1.33); glassW(8.0, 1.33, 8.83, 1.33, .42); w(8.83, 1.33, 10.37, 1.33);
  // master closet | hall: door hinged at the party-wall end, opening into the closet
  w(7.35, 1.33, 7.35, 2.51); w(7.35, 3.47, 7.35, 2.51, [[0, .96, 1]]); vshape(holes(A(2.47, 3.51, 0, 2.62), [A(2.53, 3.45, .02, 2.56)]), 'z', 7.3, .012, M.white, {}); w(7.35, 3.47, 7.35, 4.6);
  // master closet | bedroom 02: partition with an arched opening and two hidden cupboard doors
  w(9.36, 1.33, 9.36, 2.45); w(9.36, 3.45, 9.36, 4.6); f2_archTop(9.36, 2.45, 3.45, 2.0, .1);
  for (const [x, f] of [[9.31, '-x'], [9.41, '+x']]) { f2_knobPanel(x, 1.5, 2.3, f); f2_knobPanel(x, 3.62, 4.42, f); }
  // bedroom 02 | WC 02: sliding door (plan), the leaf parked on the bathroom side over the wall, black track
  vshape(holes(R(.1, 1.33, 0, LH), [A(.6, 1.2, 1.2, 2.3)]), 'z', 10.42, .1, M.wall, {}); vshape(A(.6, 1.2, 1.2, 2.3), 'z', 10.375, .01, M.frost, {s: false, sh: false}); w(12.77, 1.33, 10.37, 1.33, [[.09, .82, 0]]); rb(11.2, 11.97, .01, 2.08, 1.22, 1.26, M.white, .01, {s: false}); bx(11.1, 12.7, 2.1, 2.13, 1.2, 1.28, M.black, {s: false});
  // front: French doors onto the planted balcony, wall between bedroom and shower, the bathroom's front corner
  w(12.77, 1.27, 12.77, 2.49); w(12.77, 4.3, 12.77, 4.6); w(12.77, .1, 12.77, .55);
  seg(12.77, 2.49, 12.77, 4.3, LY, 2.4, M.glass, .02, {sh: false}); seg(12.77, 2.49, 12.77, 4.3, LY + 2.4, LH - 2.4, M.wall, .1);
  for (const z of [2.52, 3.395, 4.27]) bx(12.74, 12.8, 0, 2.4, z - .03, z + .03, M.frameW, {s: false});
  for (const y of [0, .75, 1.55, 2.36]) bx(12.74, 12.8, y, y + .04, 2.49, 4.3, M.frameW, {s: false});
  f2_prism([[12.82, .1], [12.82, .5], [13.31, .5], [14.0, .15], [14.0, .1]], 0, LH, M.wall);
  // shower: the curved front wall of the bathroom, tiled inside; sliding glass onto the balcony
  arcW(11.03, 2.3, 2.92, 86.7 * DEG, 128.8 * DEG, M.wall, LY, LH, .11); arcW(11.03, 2.3, 2.855, 87.5 * DEG, 128 * DEG, f2M.vst, LY, 2.3, .012);
  glassW(12.82, 2.48, 13.97, 2.48, .6);
  // balcony: curved fin by the party wall
  seg(12.82, 4.4, 13.1, 4.39, LY, LH, M.wall, .1); seg(13.1, 4.39, 13.4, 4.47, LY, LH, M.wall, .1); seg(13.4, 4.47, 13.72, 4.62, LY, LH, M.wall, .1);

  // ---------- stair to the 3rd floor (S3), as the 2nd- and 3rd-floor plans draw it: 8 treads up the hall flight, then
  // 9 winders round (4.45, 2.6) (inner edge r 1.0, outer 1.9) over WC 03, arriving at z 2.6 between x 2.55 and 3.45;
  // the winders' soffit is the curved ceiling over the WC 03 shower (renders p46-47)
  stair([{a: [6.2, 4.05], b: [4.45, 4.05], n: 8}, {c: [4.45, 2.6], r: 1.45, a0: 0, a1: -Math.PI / 2, n: 9}], .9, 5.4, 3.0 / 17, 17, 'l', {solid: true, wall: 'r', slat: 'r', foot: .3});

  // ---------- bedroom 03: graphite greys, low grey bed against the back wall, grey desk with a white return ----------
  skin(.1, 2.35, 4.55, 4.6, LH, M.g1); skin(.1, 2.35, .1, .15, LH, M.g1);
  skin(2.32, 2.35, 1.48, 4.55, LH, M.g1);
  skin(.1, .12, .15, 4.55, .85, M.dark);
  bed2(.1, 2.33, 2.93, 4.55, '-x', M.g2, M.g3, .85);
  // desk (plan): grey top on a white frame along z, grey pedestal, white return toward the back wall
  rb(1.04, 1.54, .72, .8, .12, 1.68, M.g3, .015); bx(1.06, 1.52, .69, .72, .14, 1.66, M.white); bx(1.06, 1.52, 0, .69, .14, .18, M.white);
  rb(1.08, 1.5, 0, .69, 1.2, 1.64, M.g2, .015); rb(.12, 1.04, .7, .74, 1.16, 1.68, M.white, .01); bx(.12, .15, 0, .7, 1.16, 1.68, M.white);
  chair(.62, .72, '+x', M.dark); monitor(1.4, .9, '-x');
  // pegboard in a lit recess on the party wall, open grey shelves beside it
  skin(.55, 1.85, .15, .17, 1.15, M.peg, 1.0); bx(.55, 1.85, 2.15, 2.18, .15, .3, M.g1, {s: false}); bx(.6, 1.8, 2.13, 2.15, .16, .2, M.led, {s: false, sh: false});
  for (const [x, y, c] of [[.75, 1.75, M.white], [1.05, 1.45, M.dark], [1.35, 1.85, M.white], [1.65, 1.5, M.red]]) rb(x - .07, x + .07, y, y + .14, .17, .25, c, .03, {s: false});
  bx(1.9, 2.3, 0, 2.3, .15, .17, M.g2, {s: false}); for (const y of [.4, .85, 1.3, 1.75, 2.2]) bx(1.9, 2.3, y, y + .03, .15, .45, M.g2, {s: false});
  bx(.95, 1.65, 1.15, 2.05, 4.51, 4.55, M.black); bx(1.0, 1.6, 1.2, 2.0, 4.5, 4.51, f2M.disp, {s: false, sh: false});
  // roman blind over the back window
  bx(.12, .2, 2.25, 2.55, 1.7, 2.92, M.g3, {s: false});

  // ---------- WC 03: white grid tiles, curved shower wall, black vanity ----------
  skin(2.44, 2.47, 1.58, 4.57, 2.4, f2M.vst); skin(2.44, 3.45, 4.54, 4.57, 2.4, f2M.vst); skin(4.52, 4.55, 1.58, 2.5, 2.3, f2M.vst); skin(2.44, 2.89, 1.58, 1.61, 2.1, f2M.vst); skin(3.69, 4.55, 1.58, 1.61, 2.1, f2M.vst);
  // render: a curved ceiling over the shower where it meets the party wall and the bedroom wall
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.0, 16, 1, true, 0, Math.PI / 2), M.wallD); m.rotation.z = Math.PI / 2; m.position.set(2.95, LY + LH - .35, 4.57 - .35); add(m, {s: false, sh: false}); }
  f2_coveZ(2.44, 3.75, 4.57, .35, false);
  // vanity along the bedroom wall, basin and tap, mirror; shower kerb, open glass door, drain, head on the party wall
  rb(2.44, 2.84, .3, .8, 1.6, 3.03, M.dark, .02); rb(2.43, 2.86, .8, .83, 1.59, 3.04, M.dark, .01);
  rb(2.52, 2.9, .83, .95, 1.83, 2.35, M.dark, .05); bx(2.47, 2.86, .45, .6, 2.45, 2.95, M.black); for (const y of [1.3, 1.6]) bx(2.47, 2.68, y, y + .025, 2.5, 3.0, M.black, {s: false}); cyl(2.48, 2.09, .012, LY + .83, .22, M.chrome, {s: false}, 8);
  bx(2.44, 2.47, 1.05, 1.85, 1.75, 2.45, M.mirror, {s: false}); bx(2.44, 2.48, 1.85, 1.88, 1.73, 2.47, M.black, {s: false});
  bx(2.44, 3.45, 0, .04, 3.03, 3.07, M.white, {s: false}); seg(3.45, 3.06, 2.93, 3.37, LY + .04, 1.9, M.glass, .015, {sh: false});
  patch(2.84, 3.0, 3.98, 4.14, M.black, .01); shower(2.92, 4.3);
  toilet(4.17, 2.05, '-x');

  // ---------- closet: flush wardrobes along the party wall round a service shaft, shelf unit by the door ----------
  wardrobe(3.05, 3.69, .1, .64, 2.75, f2M.wd, '+z', 1.0, 0);
  rb(2.45, 3.05, 0, 2.75, .1, .64, f2M.wdG, .015); bx(2.72, 3.0, .95, 2.2, .14, .645, M.oak, {s: false}); for (const y of [1.25, 1.55, 1.85]) bx(2.72, 3.0, y, y + .02, .14, .6, M.black, {s: false}); bx(2.5, 2.7, .3, .32, .64, .75, M.black, {s: false}); wardrobe(4.42, 6.2, .1, .64, 2.75, f2M.wd, '+z', 1.0, 0);
  bx(3.69, 4.42, 0, LH, .1, .44, M.wall); wardrobe(3.69, 4.42, .44, .64, 2.75, f2M.wd, '+z', 1.0, 0);
  wardrobe(4.65, 5.03, 1.6, 2.5, 2.75, f2M.wd, '+x', 1.0, 0);

  // ---------- master closet: wardrobes either side of the door, desk with shelves at the party wall,
  // dressing table with an oval mirror in front of the light-well window ----------
  wardrobe(7.4, 8.0, 3.5, 4.57, 2.75, M.cream, '+x', 1.0, 0); wardrobe(7.4, 8.0, 1.38, 2.45, 2.75, M.cream, '+x', 1.0, 0);
  skin(8.0, 9.31, 4.55, 4.57, LH - .3, f2M.flute); rb(8.1, 9.2, .72, .76, 4.12, 4.57, M.cream, .03); bx(8.15, 8.19, 0, .72, 4.2, 4.55, M.cream); bx(9.11, 9.15, 0, .72, 4.2, 4.55, M.cream);
  for (const y of [1.35, 1.7, 2.05]) bx(8.35, 8.95, y, y + .03, 4.37, 4.55, M.cream, {s: false});
  chair(8.65, 3.92, '+z', M.boucle);
  sector(8.42, 1.38, 0, .42, -Math.PI / 2, Math.PI / 2, .72, .76, M.cream); cyl(8.42, 1.6, .03, LY, .72, M.black, {s: false}, 8);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(.3, 32), M.mirror); m.scale.set(1, 1.35, 1); m.position.set(8.42, LY + 1.62, 1.56); add(m, {s: false}); const r = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 6, 40), M.brass); r.scale.set(1, 1.35, 1); r.position.copy(m.position); add(r, {s: false}); }
  chair(8.42, 2.05, '-z', M.boucle);
  skin(8.83, 8.87, 1.38, 1.95, LH - .1, f2M.flute); skin(7.98, 8.02, 1.38, 1.95, LH - .1, f2M.flute);

  // ---------- master bedroom 02: white wall mouldings, dark herringbone, vaulted edges, wing bed, wave nightstand ----------
  vaultEdges(9.41, 12.72, 1.38, 4.6, .45); f2_coveZ(9.41, 1.38, 4.6, .45, false); f2_coveZ(12.72, 1.38, 4.6, .45, true);
  for (const [a, b] of [[9.5, 9.95], [10.1, 11.8]]) { mould(a, b, .25, 1.0, 1.4); mould(a, b, 1.1, LH - .6, 1.4); }
  // the bed's head is on the WC 02 wall (plan); the TV wall faces it from the party wall
  bed2(10.05, 11.86, 1.4, 3.44, '-z', M.boucle, M.linen, 1.25);
  for (const s of [-1, 1]) obox(10.955 + s * .93, 1.43, '+z', 0, .35, -.08, .08, .3, 1.15, M.boucle, .05);
  standW(9.65, 1.72); lampT(9.65, 1.72, .6);
  // TV wall: built-out white panel between two round pilasters, recessed niche with an oak shelf, TV
  bx(10.15, 12.35, 0, .38, 4.2, 4.57, M.white); bx(10.15, 12.35, .38, .62, 4.5, 4.57, M.white); bx(10.15, 12.35, .62, 2.25, 4.2, 4.57, M.white);
  bx(10.2, 12.3, .38, .41, 4.24, 4.5, M.oak, {s: false}); bx(10.8, 11.7, .41, .48, 4.3, 4.4, M.black, {s: false});
  bx(10.55, 11.95, 1.05, 1.85, 4.17, 4.2, M.screen, {s: false});
  for (const x of [10.0, 12.5]) cyl(x, 4.38, .2, LY, 2.25, M.white, {}, 20);
  for (const [x0, x1, z0, z1] of [[9.41, 12.72, 4.58, 4.6], [9.41, 12.72, 1.38, 1.4], [9.41, 9.43, 1.38, 4.6], [12.7, 12.72, 1.38, 4.6]]) skin(x0, x1, z0, z1, .13, f2M.flute, LH - .58);
  for (const [x, z, a] of [[9.72, 4.18, 'z'], [12.6, 1.43, 'x']]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.lamp); l.rotation.x = Math.PI / 2; l.position.set(x, LY + 1.6, z); add(l, {s: false, sh: false}); }
  chair(12.3, 3.92, '+z', M.boucle);
  // roman blinds over the French doors, arched niche with a wall light beside them
  for (const [z0, z1] of [[2.55, 3.37], [3.42, 4.25]]) { bx(12.62, 12.72, 2.0, 2.4, z0, z1, M.linen, {s: false}); for (const y of [2.05, 2.15, 2.25]) bx(12.61, 12.63, y, y + .02, z0, z1, M.white, {s: false}); }
  vshape(holes(R(1.6, 2.35, 0, 2.3), [A(1.68, 2.27, .1, 2.2)]), 'z', 12.72, .02, M.white, {});
  cyl(12.69, 1.975, .07, LY + 1.55, .03, M.lamp, {s: false, sh: false}, 16);

  // ---------- planted balcony: curved low planter wall, tree and palm ----------
  { const pl = [[12.82, 2.5], ...circP(12.63, 2.52, 1.31, 14, 92 * DEG, 8.1 * DEG), [12.82, 3.82]];
    arcW(12.63, 2.52, 1.34, 8.1 * DEG, 92 * DEG, M.wall, LY, .55, .07); f2_prism(pl, 0, .45, M.plaster); f2_prism(pl, .45, .47, M.soil, {s: false}); }
  tree(13.32, 2.89, LY + .47, 2.4); plant(13.1, 3.45, LY + .47, .9); plant(13.75, 2.75, LY + .47, .7);

  // ---------- WC 02: long white vanity with a mother-of-pearl front, LED mirror, octagon-dot floor; shower in the
  // curved front bay with the mixer on the side wall ----------
  skin(10.42, 12.72, .1, .14, 2.3, M.grid);
  rb(10.42, 12.72, .78, .86, .12, .47, M.white, .02); skin(10.45, 12.7, .45, .47, .2, M.mop, .58); bx(10.45, 12.7, .25, .28, .14, .45, M.white, {s: false});
  rb(11.66, 12.14, .86, .96, .16, .5, M.white, .06); cyl(11.9, .17, .012, LY + .86, .22, M.chrome, {s: false}, 8);
  bx(10.8, 12.34, 1.05, 2.3, .12, .14, M.mirror, {s: false}); bx(10.8, 12.34, 2.3, 2.33, .12, .2, M.led, {s: false, sh: false});
  toilet(10.8, .92, '+x');
  for (const [a, b] of [[10.45, 10.78], [12.36, 12.69]]) { bx(a, b, .86, 2.5, .12, .14, M.white, {s: false}); for (const y of [.86, 1.25, 1.65, 2.05, 2.46]) bx(a, b, y, y + .04, .12, .45, M.white, {s: false}); bx(a, a + .03, .86, 2.5, .12, .45, M.white, {s: false}); bx(b - .03, b, .86, 2.5, .12, .45, M.white, {s: false}); }
  seg(12.77, .57, 12.77, 1.25, LY, 2.0, M.glass, .015, {sh: false}); bx(12.74, 12.8, .9, 1.4, 1.1, 1.13, M.chrome, {s: false});
  skin(12.82, 12.85, .55, 2.45, 2.3, f2M.vst); bx(12.82, 12.86, 1.0, 1.15, 1.83, 1.97, M.chrome, {s: false}); shower(13.1, 1.9); patch(13.22, 13.4, 1.81, 2.0, M.black, .012);

  lamps([[1.2, 3.7], [.9, 1.0], [3.4, 2.0], [3.2, 1.0], [5.2, 1.0], [5.4, 2.0], [6.8, 2.9], [6.8, 1.9], [8.6, 2.9], [11.0, 2.6], [11.5, .75], [13.2, 1.4], [13.4, 3.9]], [[1.2, 2.6], [11.0, 2.6], [6.8, 2.6, 2]]);
}
