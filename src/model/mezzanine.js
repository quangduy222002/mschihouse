import * as THREE from 'three';
import {DEG} from '../core/env.js';
import {M} from '../core/materials.js';
import {LH, LY, add, level} from '../core/state.js';
import {A, C, P, R, arcW, bx, circP, cyl, holes, lamps, patch, poly, rail, rb, seg, skin, slab, stair, vshape, w} from '../core/geometry.js';
import {bed2, curtain, plant, shower, toilet} from '../core/furniture.js';
import {win} from '../core/parts.js';

export function buildMezzanine() {
  // ================= MEZZANINE (+2.80): light oak hall, dark oak in bedroom 01 =================
  level('M', 1);
  // local builders: a flat outline extruded upright, a floor patch of any outline, a D-shaped (flat top, round foot) cut-out
  const m_prism = (pts, y0, y1, mat, o) => { const g = new THREE.ExtrudeGeometry(poly(pts), {depth: y1 - y0, bevelEnabled: false, curveSegments: 2}); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o); };
  const m_floor = (pts, mat, dy = .007) => { const g = new THREE.ShapeGeometry(poly(pts)); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = LY + dy; return add(m, {s: false, sh: false}); };
  const m_D = (u0, u1, y0, y1) => { const r = (u1 - u0) / 2, c = u0 + r, p = new THREE.Shape(); p.moveTo(u0, LY + y1); p.lineTo(u1, LY + y1); p.lineTo(u1, LY + y0 + r); p.absarc(c, LY + y0 + r, r, 0, Math.PI, true); p.lineTo(u0, LY + y1); return p; };
  const m_arc = (cx, cz, r, a0, a1, n = 12) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.sin(a), cz + r * Math.cos(a)]; });

  // ---- slab: the mezzanine stops at the storage wall (x 4.7); behind it the kitchen is double height (plan: dashed X).
  // A ledge carries the service shaft by the party wall. The spiral's hole also takes the corner between its lower half
  // and the hall guard (plan: the corner is crossed out, open to the floor below).
  const spiralHole = [[8.97, 1.43], ...circP(8.97, 1.43, 1.45, 36, -5 * DEG, 168 * DEG), [9.25, .005], [7.6, .005], [7.6, 1.43], [8.97 + 1.45 * Math.sin(272 * DEG), 1.43 + 1.45 * Math.cos(272 * DEG)]];
  slab(2.8, [[3.71, 0], [14, 0], [14, 4.7], [4.7, 4.7], [4.7, .33], [3.71, .33]], [spiralHole], M.wood);
  // service shaft (plan: boxed riser with a cross), full height
  m_prism([[3.71, .1], [4.72, .1], [4.72, .33], [3.71, .33]], 0, LH, M.wall); bx(3.71, 4.72, LH - .02, LH, .33, .335, M.skirt, {s: false});

  // ---- stair S2 up to the 2nd floor: a U over the kitchen void; solid white balustrades both sides
  // as both plans draw it: the platform is step 1, steps 2-8 run back along the party wall, step 9 is a half-round
  // landing inside the curved wall of WC 03 above (centre (4.5, 3.58), r <= 1.05), steps 10-16 come forward and the
  // 17th riser is the 2nd-floor slab edge at x 6.2; a solid white balustrade on both sides (the inner pair forms the spine)
  stair([{a: [6.2, 4.07], b: [4.5, 4.07], n: 7}, {c: [4.5, 3.575], r: .495, a0: 0, a1: -Math.PI, n: 1}, {a: [4.5, 3.08], b: [6.2, 3.08], n: 7}], .9, 2.8 + 2.6 / 17, 2.6 / 17, 15, 'lr', {solid: true, foot: .3, arrive: 5.4});
  // low plaster wall closing the slab edge under the flights
  seg(4.75, 3.53, 4.75, 4.6, LY, .82, M.wall, .1); seg(4.75, 2.52, 4.75, 3.53, LY, 1.28, M.wall, .1);
  // platform at the foot of the stair (plan: the step's edge runs on from the flights' divider and sweeps into the wall)
  { const pts = [[6.2, 3.57], [6.81, 3.57], ...m_arc(6.81, 3.01, .56, 0, Math.PI / 2, 10).slice(1), [7.4, 3.01], [7.4, 4.6], [6.2, 4.6]];
    m_prism(pts, 0, 2.6 / 17 - .03, M.white); m_prism(pts, 2.6 / 17 - .03, 2.6 / 17, M.oak, {w: true, s: false}); }

  // oak ceiling over the platform with the same outline (renders), glowing spheres on the platform and a step
  { const pts = [[6.2, 3.57], [6.81, 3.57], ...m_arc(6.81, 3.01, .56, 0, Math.PI / 2, 10).slice(1), [7.4, 3.01], [7.4, 4.6], [6.2, 4.6]]; m_prism(pts, LH - .03, LH, M.oak, {s: false}); }
  for (const [x, z, y, r] of [[6.62, 4.25, .153, .17], [5.1, 4.3, 6 * 2.6 / 17, .11]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M.lamp); b.position.set(x, LY + y + r * .9, z); add(b, {s: false, sh: false}); }

  // ---- storage (Kho): walls, door hinged at the stair end, opening into the room (plan)
  w(4.75, .1, 4.75, 2.42);
  seg(4.7, 2.47, 6.3, 2.47, LY, LH, M.wall, .1);
  // front: plain wall behind the altar, then three white sliding panels with a slim grid (renders); header above
  w(6.25, .1, 6.25, .66); seg(6.25, .66, 6.25, 2.42, LY + 2.35, LH - 2.35, M.wall, .12);
  [[.66, 1.27, 6.28], [1.24, 1.85, 6.23], [1.82, 2.43, 6.28]].forEach(([z0, z1, x]) => {
    rb(x - .02, x + .02, .01, 2.34, z0, z1, M.white, .006);
    for (const y of [.01, .78, 1.56, 2.31]) bx(x + .021, x + .024, y, y + .025, z0 + .01, z1 - .01, M.skirt, {s: false, sh: false});
    for (const z of [z0 + .01, z1 - .035]) bx(x + .021, x + .024, .01, 2.34, z, z + .025, M.skirt, {s: false, sh: false}); });
  bx(6.18, 6.32, 2.33, 2.36, .66, 2.42, M.skirt, {s: false});
  for (const y of [0, .55, 1.1, 1.65]) { bx(4.85, 6.17, y, y + .03, .12, .5, M.oak, {s: false}); for (const x of [5.1, 5.55, 6.0]) rb(x - .18, x + .18, y + .03, y + .3, .15, .45, M.cream, .02, {s: false}); }
  bx(4.85, 6.17, 0, 2.2, .12, .13, M.oak); skin(6.17, 6.2, .3, 1.3, 1.6, M.pegW, .4);

  // ---- hall: altar on the party wall at the end of the hall (plan 1.2 x 0.6): arched niche, D-shaped wall cabinet
  vshape(holes(R(6.31, 7.5, 0, LH), [A(6.5, 7.31, .25, 2.3)]), 'x', .1, .12, M.wall, {});
  vshape(A(6.5, 7.31, .25, 2.3), 'x', .1, .005, M.greige);
  vshape(m_D(6.56, 7.25, .32, 1.3), 'x', .1, .45, M.cream, {}); rb(6.54, 7.27, 1.3, 1.33, .1, .57, M.oak, .01);
  for (const y of [.62, .95]) bx(6.6, 7.21, y, y + .008, .55, .552, M.grey, {s: false});
  rb(6.62, 7.19, 1.72, 1.75, .1, .3, M.oak, .012); cyl(6.9, .2, .05, LY + 1.75, .2, M.white, {s: false}, 12, .03); { const h = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), M.white); h.position.set(6.9, LY + 1.99, .2); add(h, {s: false}); }
  // guard between the hall and the open stair well: glass with an oak handrail (plan: thin line x 7.51-7.6)
  rail(7.555, .1, 7.555, 1.42);
  // guard along the step-1 radius of the spiral
  rail(8.97 + .35 * Math.sin(-5 * DEG), 1.43 + .35 * Math.cos(-5 * DEG), 8.97 + 1.45 * Math.sin(-5 * DEG), 1.43 + 1.45 * Math.cos(-5 * DEG));

  // ---- spiral well: full-height curved wall on the bedroom / WC side (plan hatch), from the bedroom door jamb round
  arcW(8.97, 1.43, 1.5, -1.5 * DEG, Math.PI, M.wall, LY - .15, LH + .15);
  // oak wainscot on its inner face at the landing (renders: oak panel beside the bedroom door)
  arcW(8.97, 1.43, 1.44, -1.5 * DEG, 100 * DEG, M.oak, LY, 1.0, .02, {s: false});

  // ---- bedroom 01 entrance: the wall with a filleted inside corner (plan), door from the hall at x 8.04-8.9
  seg(7.455, 3.0, 7.455, 4.6, LY, LH, M.wall, .11); seg(7.4, 2.915, 8.03, 2.915, LY, LH, M.wall, .17);
  m_prism([[7.51, 3.47], ...m_arc(8.02, 3.47, .5, -Math.PI / 2, -Math.PI, 10), [8.03, 2.99], [7.51, 2.99]], 0, LH, M.wall);
  w(8.0, 2.92, 8.93, 2.92, [[.04, .89, 1]]);
  // bedroom wardrobe zone on the party wall (plan: hanging space x 7.5-9.3, closed bay to x 10.2)
  // renders: fluted walnut chest with a tea set under an arched mirror niche, then a tall handleless greige wardrobe
  rb(7.52, 8.45, .02, .86, 4.12, 4.58, M.walnut, .015); skin(7.54, 8.43, 4.1, 4.12, .82, M.flute, .03);
  for (const y of [.31, .59]) bx(7.54, 8.43, y, y + .01, 4.095, 4.1, M.black, {s: false, sh: false});
  bx(7.62, 8.1, .86, .88, 4.25, 4.5, M.black, {s: false}); for (const x of [7.75, 8.0]) { cyl(x, 4.38, .06, LY + .88, .1, M.black, {s: false}, 12); }
  vshape(A(7.6, 8.42, .9, 2.25), 'x', 4.55, .05, M.greige, {}); vshape(holes(A(7.63, 8.39, .93, 2.22), [A(7.66, 8.36, .96, 2.19)]), 'x', 4.53, .02, M.black, {}); vshape(A(7.66, 8.36, .96, 2.19), 'x', 4.535, .01, M.mirror, {});
  rb(8.45, 10.18, 0, 2.38, 3.98, 4.58, M.greige, .012);
  for (const x of [8.88, 9.32, 9.75]) bx(x - .004, x + .004, .03, 2.35, 3.975, 3.98, M.black, {s: false, sh: false});
  { const e = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.38, 16, 1, false, 0, Math.PI), M.wall); e.position.set(10.18, LY + 1.19, 4.28); e.scale.set(1, 1, 5); add(e); }

  // ---- bedroom 01: bed head on the party wall, TV on the WC wall, round window in a deep reveal, curved front wall
  patch(7.52, 12.7, 2.99, 4.6, M.dwood); m_floor([...m_arc(8.97, 1.43, 1.5, -1.5 * DEG, 85 * DEG, 12), [10.5, 1.56], [10.5, 2.99], [8.93, 2.99]], M.dwood); m_floor([[10.47, 1.6], [12.7, 1.6], [12.7, 2.99], [10.47, 2.99]], M.dwood);
  m_floor([[12.7, 1.0], ...m_arc(12.5, 2.37, 1.45, 168 * DEG, 88 * DEG, 14), [14.0, 4.6], [12.7, 4.6]], M.dwood, .006);
  skin(10.26, 13.5, 4.55, 4.6, 1.05, M.flute); bx(10.26, 13.5, 1.05, 1.07, 4.53, 4.6, M.led, {s: false, sh: false});
  bed2(11.22, 12.8, 2.5, 4.55, '+z', M.boucle, M.fabric2, .85);
  rb(11.29, 12.74, 0, 2.2, 1.58, 1.7, M.wall, .02); bx(11.4, 12.63, .5, .62, 1.6, 1.701, M.wallD, {s: false});
  bx(11.42, 12.62, 1.08, 1.78, 1.7, 1.73, M.screen, {s: false}); rb(12.74, 13.2, .5, .53, 1.6, 1.85, M.white, .01);
  cyl(13.0, 1.72, .06, LY + .53, .16, M.dark, {s: false}, 12); plant(13.0, 1.72, LY + .6, .55);
  // curved front wall (plan: r 1.39-1.5 about (12.5, 2.37)), from the window wall down to the WC wall
  arcW(12.5, 2.37, 1.445, 88 * DEG, 168 * DEG, M.wall, LY, LH, .11);
  // round window in a deep reveal (plan: reveal x 13.5-14.0): plaster wall with the round hole, oak lining, window seat
  { const cz = 3.35, cy = 4.35 - LY, r = 1.0;
    vshape(holes(R(2.37, 4.6, 0, LH + .15), [C(cz, cy, r)]), 'z', 14.0, .5, M.wall, {});
    vshape(holes(C(cz, cy, r + .001), [C(cz, cy, r - .04)]), 'z', 14.0, .5, M.oak, {});
    rb(13.52, 13.98, .62, .82, cz - .6, cz + .6, M.boucle, .05);
    for (const z of [cz - .38, cz + .3]) rb(13.72, 13.92, .82, 1.08, z - .19, z + .19, M.linen, .06, {s: false}); }
  curtain(13.42, 3.95, 4.55, .05, LH - .37);
  // ceiling bulkhead along the window wall and the curved wall (plan: thin line x 13.5, then r 0.95 about (12.56, 2.37))
  m_prism([[13.5, 4.6], [13.5, 2.37], ...m_arc(12.56, 2.37, .95, 90 * DEG, 168 * DEG, 12).slice(1), ...m_arc(12.5, 2.37, 1.39, 168 * DEG, 88 * DEG, 12), [14.0, 4.6]], LH - .3, LH, M.wall, {s: false});

  // ---- WC PN01: entered from the bedroom, door hinged by the spiral wall, opening into the WC (plan)
  w(10.47, 1.53, 12.8, 1.53, [[.05, .78, -1, M.dkWood]]);
  w(12.75, .1, 12.75, .66); win(12.75, .66, 12.75, .9, .3, 2.2); w(12.75, .9, 12.75, 1.58);
  m_floor([[12.7, .1], [12.7, 1.48], [10.47, 1.48], ...m_arc(8.97, 1.43, 1.5, 88 * DEG, 166 * DEG, 10)], M.greT);
  skin(10.9, 12.7, .1, .115, 2.3, M.stick); toilet(11.31, .42, '+z');
  // round walnut vanity in the corner pocket by the spiral wall, white top, pill mirror on the party wall
  cyl(10.45, .37, .24, LY + .42, .36, M.walnut, {}, 32); cyl(10.45, .37, .25, LY + .78, .03, M.white, {s: false}, 32);
  { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.white); b.rotation.x = Math.PI; b.scale.set(1, .5, 1); b.position.set(10.45, LY + .85, .37); add(b, {s: false}); }
  cyl(10.45, .15, .012, LY + .81, .2, M.chrome, {s: false}, 8);
  vshape(P(10.23, 10.67, 1.15, 2.0), 'x', .1, .02, M.mirror); vshape(holes(P(10.2, 10.7, 1.12, 2.03), [P(10.23, 10.67, 1.15, 2.0)]), 'x', .1, .03, M.black);
  for (const y of [1.2, 1.5, 1.8]) bx(11.15, 11.6, y, y + .02, .2, .36, M.cream, {s: false});
  // shower: fixed glass panel, glass door hinged at the WC wall and standing open into the shower, drain, rain head
  patch(11.74, 12.7, .12, 1.48, M.grey, .012);
  seg(11.72, .1, 11.72, .85, LY, 2.0, M.glass, .02, {sh: false}); bx(11.71, 11.73, 2.0, 2.03, .1, .85, M.black, {s: false});
  seg(11.76, 1.45, 12.06, .95, LY + .02, 1.98, M.glass, .02, {sh: false}); seg(11.76, 1.45, 12.06, .95, LY + 1.98, .03, M.black, .025, {s: false});
  bx(12.04, 12.24, 0, .014, .43, .63, M.chrome, {s: false}); shower(12.15, .3); bx(12.08, 12.22, 1.0, 1.18, .1, .13, M.chrome, {s: false});

  // ---- recess in the front facade below the 2nd-floor drum (outside the curved wall): wedge-shaped shaft by the
  // party wall (plan: diagonal wall with the riser symbol), plaster floor
  m_prism([[12.8, .1], [14.0, .1], [12.8, .31]], 0, LH, M.wall);
  m_floor([[12.8, .31], [14.0, .1], [14.0, 2.4], ...m_arc(12.5, 2.37, 1.5, 88 * DEG, 168 * DEG, 14), [12.8, .96]], M.conc, .008);

  lamps([[6.9, 1.6], [6.8, 4.0], [5.5, 1.2], [8.9, 3.45], [12.0, 3.0], [11.3, .9], [10.6, 2.3]], [[7.0, 1.8], [12.0, 3.0]]);
}
