import * as THREE from 'three';
import {M, std} from '../core/materials.js';
import {LH, LY, add, level} from '../core/state.js';
import {A, P, R, arcW, bx, circP, cyl, holes, lamps, patch, poly, rb, rectP, sector, seg, skin, slab, stair, vshape, w} from '../core/geometry.js';
import {bed2, chair, cloud, curtain, lampT, monitor, plant, shower, standA, toilet, wardrobe, wardrobeShaker} from '../core/furniture.js';
import {cap, parapet, win} from '../core/parts.js';

export function buildFloor3() {
  // ================= 3RD FLOOR (+8.40) =================
  level('F3', 3);
  // f3 helpers: an extruded floor-plan outline (solid fills behind curved walls, counters); a white-framed glass sliding
  // leaf with a 3 x 5 grid; a cove fillet where a round wall meets the ceiling; a wall piece along z with an arched hole
  function f3_fill(pts, y0, y1, mat = M.wall, o) { const g = new THREE.ExtrudeGeometry(poly(pts), {depth: y1 - y0, bevelEnabled: false, curveSegments: 1}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o); }
  function f3_slide(x0, x1, z, h = 2.1) {
    seg(x0, z, x1, z, LY + .02, h - .02, M.glass, .012, {sh: false});
    const fr = (a, b, y0, y1) => bx(a, b, y0, y1, z - .022, z + .022, M.white, {s: false});
    fr(x0, x0 + .045, .02, h); fr(x1 - .045, x1, .02, h); fr(x0, x1, .02, .11); fr(x0, x1, h - .045, h);
    for (let i = 1; i < 3; i++) { const x = x0 + (x1 - x0) * i / 3; fr(x - .012, x + .012, .11, h - .045); }
    for (let j = 1; j < 5; j++) { const y = .11 + (h - .155) * j / 5; fr(x0 + .045, x1 - .045, y - .012, y + .012); }
  }
  const f3M = {cove: std(0xf7f4ef, {side: THREE.DoubleSide}), basin: std(0xe4e1dc, {roughness: .3})};
  function f3_cove(cx, cz, R, a0, a1, f = .45) {
    const pts = []; for (let i = 0; i <= 8; i++) { const p = i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(R - f + f * Math.cos(p), LH - f + f * Math.sin(p))); }
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, Math.max(8, Math.ceil(Math.abs(a1 - a0) * R / .12)), a0, a1 - a0), f3M.cove);
    m.position.set(cx, LY, cz); return add(m, {s: false, sh: false});
  }
  function f3_archZ(x, z0, z1, a0, a1, top, t = .1, mat = M.wall) { vshape(holes(R(z0, z1, 0, LH), [A(a0, a1, 0, top)]), 'z', x + t / 2, t, mat, {}); }
  // S3 arrives from the 2nd floor. Both plans draw its turn as winders round (4.45, 2.6), r 1.0-1.9, landing at z 2.6;
  // set f3_S3plan = true once the 2nd floor's S3 is rebuilt that way (the hole and guards below follow the flag)
  const f3_S3plan = true;
  const s3Hole = f3_S3plan ? [[6.2, 4.55], [4.45, 4.55], ...circP(4.45, 2.6, 1.95, 12, 0, -Math.PI / 2).slice(1), [2.5, 2.6], [3.45, 2.6], ...circP(4.45, 2.6, 1.0, 10, -Math.PI / 2, 0).slice(1), [4.45, 3.6], [6.2, 3.6]]
    : [[6.2, 4.55], [3.7, 4.55], ...circP(3.7, 3.05, 1.5, 10, 0, -Math.PI / 2).slice(1), [2.2, 3.05], [2.2, 2.55], [3.15, 2.55], [3.15, 3.05], ...circP(3.7, 3.05, .55, 8, -Math.PI / 2, 0).slice(1), [3.7, 3.6], [6.2, 3.6]];
  // the plan's dashed area at the front: open onto the planted light well (the tree grows up through it), from the
  // closet's glazed wall to the facade and from the balcony to the wedge planter, so no slab edge shows in the facade opening
  const f3Void = [[14, 2.62], [12.82, 2.62], [12.82, 4.33], [14, 4.33]];   // a notch in the slab's front edge
  // the slab stops at the curved railing on top of the drum (shell.js: centre (11.03, 2.3), r 2.97, 86.7°-128.8°)
  const f3a0 = 86.7 * Math.PI / 180, f3Rail = [...circP(11.03, 2.3, 2.97, 12, 128.8 * Math.PI / 180, f3a0), [11.03 + 2.97 * Math.sin(f3a0), 2.3 + 2.97 * Math.cos(f3a0)]];
  slab(8.4, [[0, 0], [14, 0], [14, .18], ...f3Rail, ...f3Void, [14, 4.7], [0, 4.7]], [s3Hole, rectP(6.3, 10.3, .12, 1.35)], M.wood);
  patch(10.45, 12.75, .1, 1.4, M.tile);
  if (f3_S3plan) { parapet(4.45, 3.6, 6.15, 3.6); arcW(4.45, 2.6, 1.0, -Math.PI / 2, 0, M.wall, LY, 1.0, .08); arcW(4.45, 2.6, 1.97, -Math.PI / 2, 0, M.wall, LY - .15, LH + .15, .1); }
  else { parapet(3.7, 3.6, 6.15, 3.6); arcW(3.7, 3.05, .55, -Math.PI / 2, 0, M.wall, LY, 1.0, .08); parapet(3.15, 2.6, 3.15, 3.05);
    arcW(3.7, 3.05, 1.52, -Math.PI / 2, 0, M.wall, LY - .15, LH + .15, .1); } // curved wall outside the arriving flight's turn
  // laundry | hall (plan): plaster under the stair's flight, then glass-grid sliding doors from the spine to the study wall
  w(0, 1.4, .28, 1.4); seg(.28, 1.4, 1.2, 1.4, LY, 1.72, M.wall, .1);
  seg(1.31, 1.4, 2.23, 1.4, LY + 2.12, .16, M.wall, .1); seg(2.23, 1.4, 3.7, 1.4, LY + 2.12, LH - 2.12, M.wall, .1);
  bx(1.31, 3.7, 2.1, 2.12, 1.36, 1.44, M.white, {s: false});
  f3_slide(1.33, 2.53, 1.37); f3_slide(1.42, 2.62, 1.43); bx(2.56, 2.58, .9, 1.2, 1.445, 1.46, M.black, {s: false, sh: false});
  // study | hall + laundry: the study door (plan: hinged at the stair end, opening into the study) between plain wall runs
  w(3.8, .1, 3.8, 1.42); w(3.8, 2.4, 3.8, 2.55); w(3.8, 2.55, 6.25, 2.55);
  // bedroom 04 walls (plan): solid wall to the stair hall (the room is entered through the study), a rounded corner
  // between the party wall and the closet wall, an arched opening into the closet, a glass sliding wall onto the light well
  w(6.25, 2.55, 6.25, 4.6); arcW(7.93, 3.42, 1.13, 0, Math.PI / 2);
  w(9.06, 1.42, 9.06, 2.29); f3_archZ(9.06, 2.29, 3.42, 2.29, 3.42, 2.5); w(9.06, 3.42, 9.06, 4.6);
  seg(6.3, 1.42, 9.0, 1.42, LY + 2.4, LH - 2.4, M.wall, .12); bx(6.3, 9.0, 2.37, 2.4, 1.36, 1.48, M.white, {s: false});
  for (const [x0, x1, z] of [[6.33, 7.7, 1.39], [7.62, 8.99, 1.45]]) { seg(x0, z, x1, z, LY + .02, 2.36, M.glass, .012, {sh: false});
    for (const [a, b, y0, y1] of [[x0, x0 + .05, 0, 2.38], [x1 - .05, x1, 0, 2.38], [x0, x1, 0, .06], [x0, x1, 2.33, 2.38]]) bx(a, b, y0, y1, z - .025, z + .025, M.white, {s: false}); }
  bx(8.88, 8.9, .9, 1.25, 1.475, 1.49, M.black, {s: false, sh: false});
  // closet | light well, then the WC 04 walls: window onto the light well, closet wall, door from the closet (hinged at
  // the closet's end, opening into the WC), the front wall with a narrow door out to the loggia
  w(9.06, 1.42, 10.4, 1.42); w(10.4, .1, 10.4, .5); win(10.4, .5, 10.4, 1.25, .95, 2.1); w(10.4, 1.25, 10.4, 1.53);
  w(10.35, 1.53, 11.5, 1.53); w(11.5, 1.53, 11.5, 2.6); vshape(holes(R(11.45, 12.45, 0, LH), [A(11.6, 12.35, 0, 2.3)]), 'x', 2.55, .1, M.wall, {}); w(12.45, 2.6, 13.82, 2.6);
  vshape(holes(A(1.78, 2.52, 0, 2.26), [P(1.98, 2.32, .55, 2.0)]), 'z', 11.67, .04, M.white, {}); vshape(P(1.98, 2.32, .55, 2.0), 'z', 11.652, .01, M.frost);
  seg(11.6, 1.84, 11.74, 1.84, LY + 1.02, .02, M.black, .02, {s: false, sh: false}); arcW(12.46, 2.6, 1.36, Math.PI / 2, Math.PI);
  w(12.5, .1, 12.5, 1.25, [[.41, 1.05, -1, M.bronze]]); w(12.5, 1.25, 12.5, 1.32);
  // stair to the 4th floor, as both plans draw it: up the right-hand flight, a half turn at the back, down along the back
  // wall, a second half turn above the laundry and up again to the 4th-floor hall (16 oak steps + the floor = 17 risers)
  stair([{a: [1.77, 2.59], b: [1.77, 3.53], n: 2}, {c: [1.255, 3.53], r: .515, a0: Math.PI / 2, a1: -Math.PI / 2, n: 2},
    {a: [.74, 3.53], b: [.74, 1.2], n: 8}, {c: [1.255, 1.2], r: .515, a0: -Math.PI / 2, a1: -1.5 * Math.PI, n: 2},
    {a: [1.77, 1.2], b: [1.77, 1.97], n: 2}], .92, 8.4, 3.0 / 17, 16, 'r', {solid: true, slat: 'l', arrive: 11.4, foot: .3});
  // spine wall between the flights, rounded at both ends; on the 4th floor it is the guard beside the hole
  bx(1.2, 1.31, 0, 3.95, 1.2, 3.06, M.wall); bx(1.2, 1.31, 0, LH, 3.06, 3.53, M.wall);
  cyl(1.255, 1.2, .055, LY, 3.95, M.wall, {}, 16); cyl(1.255, 3.53, .055, LY, LH, M.wall, {}, 16); cap([[1.255, 1.2], [1.255, 3.06]], LY + 3.95, .055);
  arcW(1.255, 3.53, 1.08, Math.PI / 2, -Math.PI / 2, M.wall, LY, LH, .1); // curved wall round the back turn
  // laundry (plan + renders 59-62): white base units and the sink by the back window, washer + dryer under one counter,
  // a tall cabinet at the hall end (the plan's crossed box), zellige up to the stair soffit, oak open shelves under the
  // stair on the hall wall, black hanging rail over the machines
  wardrobe(.12, 1.76, .12, .7, .86, M.white, '+z', .7, 0); rb(.1, 3.0, .86, .9, .1, .72, M.white, .008);
  bx(.55, 1.05, .87, .905, .2, .6, f3M.basin, {s: false, sh: false});
  cyl(.8, .16, .014, LY + .9, .32, M.chrome, {s: false}, 8); seg(.8, .16, .8, .36, LY + 1.2, .025, M.chrome, .025, {s: false, sh: false}); cyl(.8, .36, .012, LY + 1.12, .09, M.chrome, {s: false}, 8);
  for (const x of [2.08, 2.7]) { rb(x - .3, x + .3, 0, .85, .12, .7, M.white, .03); bx(x - .27, x - .12, .73, .8, .7, .705, M.screen, {s: false, sh: false});
    const d = new THREE.Mesh(new THREE.TorusGeometry(.22, .035, 10, 28), M.chrome); d.position.set(x, LY + .42, .71); add(d, {s: false});
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.21, 24), M.screen); gl.position.set(x, LY + .42, .705); add(gl, {s: false, sh: false}); }
  wardrobe(3.0, 3.7, .1, .76, LH - .02, M.white, '-x', 1.0, 0);
  skin(.12, 2.25, .1, .12, 1.12, M.zel, .9); skin(2.25, 3.0, .1, .12, LH - .9, M.zel, .9);
  bx(1.88, 2.97, 1.76, 1.79, .44, .47, M.black, {s: false}); bx(1.88, 1.91, 1.76, 2.05, .44, .47, M.black, {s: false}); bx(2.97, 3.0, 1.76, 1.79, .1, .47, M.black, {s: false});
  for (const x of [2.25, 2.5]) rb(x - .2, x + .2, 1.05, 1.75, .44, .47, M.linen, .02, {s: false});
  bx(.12, .14, 0, 1.68, 1.02, 1.35, M.oak); bx(.58, .6, 0, 1.68, 1.02, 1.35, M.oak); rb(.6, 1.18, 0, 1.68, 1.02, 1.35, M.oak, .01);
  for (const y of [0, .42, .84, 1.26, 1.66]) bx(.14, .58, y, y + .02, 1.04, 1.35, M.oak, {s: false});
  cyl(.32, 1.18, .05, LY + .86, .14, M.potT, {s: false}, 12); rb(.22, .5, 1.28, 1.36, 1.1, 1.3, M.linen, .03, {s: false});
  // study (plan + renders 63-65): a round-ended room (half circle on the party-wall side, plaster filled behind it), the
  // arched blush door from the hall parked open against the north wall, an arched opening into bedroom 04, blush
  // V-groove wainscot with a white cap all round the curve, three curved floating shelves, a cove where the curve meets
  // the ceiling, white sit-stand desk, sage chair facing it from the curve side, screen facing the chair
  { const cx = 5.08, cz = 1.37, r = 1.2, arc = (a0, a1, n = 12) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.sin(a), cz + r * Math.cos(a)]; });
    f3_fill([[3.8, cz], ...arc(1.5 * Math.PI, Math.PI), [cx, .1], [3.8, .1]], 0, LH);
    f3_fill([[cx, .1], ...arc(Math.PI, Math.PI / 2), [6.3, cz], [6.3, .1]], 0, LH);
    sector(cx, cz, r - .02, r, Math.PI / 2, 1.5 * Math.PI, 0, 1.0, M.vg, {s: false}); sector(cx, cz, r - .045, r, Math.PI / 2, 1.5 * Math.PI, 1.0, 1.03, M.white, {s: false});
    sector(cx, cz, r - .03, r, Math.PI / 2, 1.5 * Math.PI, 0, .08, M.skirt, {s: false, sh: false});
    for (const y of [1.4, 1.75, 2.1]) sector(cx, cz, r - .22, r, Math.PI + .5, 1.5 * Math.PI - .02, y, y + .035, M.white, {s: false});
    cyl(cx - r * .78, cz - r * .52, .05, LY + 1.785, .14, M.cream, {s: false}, 12); cyl(cx - r * .86, cz - r * .38, .035, LY + 1.035, .1, M.cream, {s: false}, 10);
    f3_cove(cx, cz, r, Math.PI / 2, 1.5 * Math.PI, .4);
    skin(4.75, 6.2, 2.47, 2.5, 1.0, M.vg); bx(4.75, 6.2, 1.0, 1.03, 2.455, 2.5, M.white, {s: false}); }
  f3_archZ(3.8, 1.42, 2.4, 1.5, 2.36, 2.3); vshape(A(3.86, 4.66, 0, 2.27), 'x', 2.29, .04, M.blush, {});
  seg(4.55, 2.26, 4.55, 2.37, LY + 1.02, .02, M.black, .02, {s: false, sh: false});
  f3_archZ(6.25, 1.37, 2.55, 1.46, 2.3, 2.35);
  rb(4.47, 5.67, .72, .75, .85, 1.47, M.white, .01);
  for (const x of [4.58, 5.56]) { bx(x - .025, x + .025, 0, .72, 1.13, 1.19, M.white); bx(x - .03, x + .03, 0, .03, .9, 1.42, M.white); }
  chair(5.07, .55, '+z', M.sage); monitor(5.07, 1.32, '-z'); bx(4.78, 5.36, .95, 1.29, 1.33, 1.345, M.chrome, {s: false, sh: false});
  // bedroom 04: arched headboard niche, rounded boucle bed, cloud pendant
  vshape(A(6.33, 7.93, 0, 2.5), 'x', 4.53, .02, M.blush); skin(6.36, 7.9, 4.49, 4.53, 1.05, M.vg);
  vshape(holes(A(6.3, 8.0, 0, 2.57), [A(6.33, 7.93, 0, 2.5)]), 'x', 4.51, .04, M.pinkW);
  bed2(6.35, 7.91, 2.5, 4.5, '+z', M.boucle, M.blush, 1.0);
  cloud(7.13, 3.45, LY + 2.25);
  vshape(holes(A(2.7, 4.3, .02, 2.42), [A(2.74, 4.26, .04, 2.38)]), 'z', 6.32, .02, M.white); skin(6.3, 6.31, 2.74, 4.26, 1.0, M.vg, .05);
  for (const y of [1.2, 1.5]) bx(6.3, 6.45, y, y + .025, 2.78, 4.22, M.white, {s: false}); cyl(6.38, 3.1, .04, LY + 1.525, .12, M.cream, {s: false}, 10);
  standA(8.13, 4.35, '-z'); lampT(8.13, 4.16, .58);
  // closet (plan + renders 70-72): blush shaker wardrobes on both long walls, a wall fin, the sage settee in the corner
  // by the arched glazed wall onto the loggia, cloud pendant over the middle (the plan's circle)
  wardrobeShaker(10.15, 12.45, 3.93, 4.55, 2.45, M.pinkW, '-z');
  vshape(P(9.35, 9.95, .15, 2.2), 'x', 4.58, .015, M.mirror); vshape(holes(P(9.31, 9.99, .11, 2.24), [P(9.35, 9.95, .15, 2.2)]), 'x', 4.575, .025, M.pinkW);
  rb(9.75, 10.8, 0, .42, 1.6, 2.1, M.sage, .08); rb(9.75, 10.8, .42, .78, 1.58, 1.72, M.sage, .06);
  for (const [x, c] of [[9.95, M.pinkW], [10.55, M.blush]]) rb(x - .14, x + .14, .42, .66, 1.72, 1.86, c, .07, {s: false});
  vshape(holes(R(10.85, 11.5, 0, LH), [A(10.95, 11.4, 0, 2.3)]), 'x', 2.5, .1, M.wall, {}); bx(10.85, 11.5, 0, LH, 1.58, 1.6, M.blush, {s: false});
  for (const x of [10.85, 11.42]) bx(x, x + .08, 0, LH, 1.58, 2.5, M.wall);
  rb(10.95, 11.4, 0, .8, 1.62, 2.12, M.blush, .02); for (let x = 10.99; x < 11.38; x += .04) bx(x - .005, x + .005, .05, .78, 2.12, 2.125, M.pinkW, {s: false, sh: false});
  bx(10.95, 11.4, 1.85, 1.87, 1.85, 1.87, M.chrome, {s: false}); rb(11.07, 11.27, 1.15, 1.82, 1.8, 1.92, M.linen, .03, {s: false});
  f3_archZ(12.58, 2.6, 4.6, 2.72, 4.3, 2.6); vshape(A(2.72, 4.3, 0, 2.6), 'z', 12.585, .012, M.glass, {sh: false});
  vshape(holes(A(2.72, 4.3, 0, 2.6), [A(2.77, 4.25, .05, 2.55)]), 'z', 12.6, .05, M.white);
  bx(12.555, 12.6, 0, 2.6, 3.49, 3.53, M.white, {s: false}); for (const y of [.9, 1.81]) bx(12.555, 12.6, y - .02, y + .02, 2.75, 4.27, M.white, {s: false});
  curtain(12.48, 2.75, 3.15, .05, LH - .1); curtain(12.48, 3.9, 4.3, .05, LH - .1); cloud(10.27, 3.11, LY + 2.25);
  curtain(1.52, 8.05, 8.95, .05, 2.3, 'x');
  // WC 04 (plan + renders 73-75): pink vertical tiles, a long mint vanity on the party wall with the basin at the far
  // end, the toilet in front of the window onto the light well, a D-shaped shower in a curved tiled wall with a glass
  // front and an open glass door, a narrow door out to the loggia
  patch(10.45, 12.45, .1, 1.53, M.tile); patch(11.55, 12.45, 1.53, 2.55, M.tile);
  skin(10.45, 12.45, .1, .13, 2.3, M.pinkV); for (const [z0, z1, h] of [[.13, .5, 2.3], [.5, 1.25, .95], [1.25, 1.48, 2.3]]) skin(10.45, 10.48, z0, z1, h, M.pinkV);
  f3_fill([[11.200, 0.120], [12.420, 0.120], [12.420, 0.270], [12.410, 0.342], [12.382, 0.410], [12.338, 0.468], [12.280, 0.512], [12.212, 0.540], [12.140, 0.550], [11.200, 0.550]], .08, .82, M.mint); f3_fill([[11.180, 0.100], [12.440, 0.100], [12.440, 0.270], [12.430, 0.348], [12.400, 0.420], [12.352, 0.482], [12.290, 0.530], [12.218, 0.560], [12.140, 0.570], [11.180, 0.570]], .82, .86, M.cream);
  for (const x of [11.6, 12.0]) bx(x - .003, x + .003, .12, .78, .55, .554, M.grey, {s: false, sh: false});
  bx(11.55, 12.1, .845, .868, .2, .46, f3M.basin, {s: false, sh: false}); seg(11.82, .13, 11.82, .26, LY + 1.02, .022, M.chrome, .022, {s: false, sh: false});
  bx(11.5, 12.1, 1.05, 2.05, .13, .15, M.mirror, {s: false}); bx(11.2, 12.42, LH - .22, LH, .58, .62, M.wall, {s: false}); bx(11.2, 12.42, LH - .012, LH - .005, .13, .58, M.led, {s: false, sh: false});
  for (const [x0, x1] of [[11.22, 11.47], [12.13, 12.38]]) { vshape(holes(R(x0, x1, 1.0, 2.3), [A(x0 + .02, x1 - .02, 1.0, 2.28)]), 'x', .12, .2, M.white); bx(x0, x1, 1.0, 2.28, .12, .13, M.pinkW, {s: false});
    for (const y of [1.0, 1.4, 1.8]) bx(x0 + .02, x1 - .02, y, y + .02, .13, .32, M.white, {s: false}); cyl((x0 + x1) / 2, .22, .035, LY + 1.42, .12, M.white, {s: false}, 10); }
  skin(10.45, 11.45, 1.48, 1.5, 2.3, M.pinkV); skin(11.55, 11.58, 1.55, 2.5, 2.3, M.pinkV);
  toilet(10.8, .93, '+x');
  sector(12.46, 2.6, 0, 1.31, Math.PI / 2, Math.PI, 0, .012, M.grid, {s: false, sh: false}); sector(12.46, 2.6, 1.29, 1.31, Math.PI / 2, Math.PI, 0, 2.3, M.grid, {s: false, sh: false});
  seg(12.5, 1.32, 12.5, 2.0, LY, 2.0, M.glass, .012, {sh: false}); seg(12.52, 2.0, 12.98, 2.32, LY, 2.0, M.glass, .012, {sh: false});
  for (const [a, b] of [[1.32, 1.34], [1.98, 2.0]]) bx(12.49, 12.51, 0, 2.0, a, b, M.chrome, {s: false, sh: false});
  bx(12.85, 12.97, .012, .016, 1.94, 2.06, M.chrome, {s: false, sh: false}); shower(13.0, 1.95); cyl(13.3, 1.72, .03, LY + 1.0, .12, M.chrome, {s: false}, 10);
  // loggia between the closet / WC and the front: tiled floor, a planter on the party wall with a curved end, a wedge
  // planter on the other party wall
  { const g = new THREE.ShapeGeometry(poly([[12.55, .1], [14, .1], [14, .18], ...f3Rail, [14, 2.62], [12.55, 2.62]])); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, M.tile); m.position.y = LY + .004; add(m, {s: false, sh: false}); } patch(12.55, 12.82, 2.62, 4.6, M.tile, .004);
  seg(12.82, 2.62, 14.0, 2.62, LY, 1.0, M.glass, .02, {sh: false});   // frameless glass guard along the light well
  f3_fill([[12.55, 4.6], [13.85, 4.6], [13.85, 4.52], [13.6, 4.4], [13.2, 4.33], [12.55, 4.33]], 0, .9);
  f3_fill([[12.65, 4.55], [13.8, 4.55], [13.55, 4.45], [13.2, 4.39], [12.65, 4.39]], .82, .86, M.soil, {s: false});
  f3_fill([[12.42, .1], [14.0, .1], [14.0, .18], [12.82, .46], [12.42, .46]], 0, .9);
  f3_fill([[12.48, .15], [13.95, .15], [12.82, .4], [12.48, .4]], .82, .86, M.soil, {s: false});
  for (const [x, z] of [[12.8, 4.47], [13.3, 4.45], [12.65, .28], [13.1, .24]]) plant(x, z, LY + .86, .55);
  lamps([[1.5, .75], [3.0, 2.0], [5.08, 1.55], [7.6, 1.95], [8.5, 3.3], [10.9, 2.9], [11.0, .9], [12.0, 2.05], [13.2, 1.3]], [[5.08, 1.5], [7.6, 2.2], [10.3, 3.0]]);
}
