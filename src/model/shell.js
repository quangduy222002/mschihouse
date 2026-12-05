import * as THREE from 'three';
import {DEG, TOP} from '../core/env.js';
import {cv} from '../core/textures.js';
import {M, std} from '../core/materials.js';
import {G, add, setCur} from '../core/state.js';
import {arcW, box, bx, cyl, facadeWall, hArch, hCirc, hRect, sector, seg, vshape} from '../core/geometry.js';

export function buildShell() {
  // ================= SHELL: party walls, back wall, sculpted front facade, gate =================
  setCur(G.shell, 0);
  // the baked facade (main.js) tops out at the terrace parapet (12.5, permit section), so the party walls step down over
  // the terrace, and stop behind the facade above the gate (no flicker on its front)
  for (const [x0, x1, y1] of [[-.02, 10.45, TOP], [10.45, 13.99, 12.5], [13.99, 14.25, 2.8]]) {
    box(x0, x1, -.2, y1, -.2, .1, M.shellP).material = [M.shellP, M.shellP, M.shellP, M.shellP, M.wall, M.shellP];
    box(x0, x1, -.2, y1, 4.6, 4.9, M.shellP).material = [M.shellP, M.shellP, M.shellP, M.shellP, M.shellP, M.wall];
  }
  { // back wall: three tall arches over a wide white-framed glazing (kitchen), windows per floor above
    const o = new THREE.Shape(); o.moveTo(.1, -.2); o.lineTo(4.6, -.2); o.lineTo(4.6, TOP); o.lineTo(.1, TOP); o.closePath();
    facadeWall(o, [
      {p: hRect(.85, 2.05, .95, 3.2), glass: true}, {p: hRect(2.1, 4.48, .05, 3.2), glass: true},
      {p: hArch(.35, 1.55, 3.4, 5.2), glass: true}, {p: hArch(1.75, 2.95, 3.4, 5.2), glass: true}, {p: hArch(3.15, 4.35, 3.4, 5.2), glass: true},
      {p: hRect(1.7, 2.92, 6.25, 8.0), glass: true},   // F2 bedroom 03: 1.2 m sliding window (plan z 1.70-2.92), sill .85, head at the ceiling under the roman blind
      {p: hRect(.35, 1.2, 9.3, 10.6), glass: true}, {p: hArch(2.5, 4.2, 9.1, 11.05), glass: true},
      {p: hRect(.35, 1.2, 12.4, 13.9), glass: true}, {p: hArch(2.6, 4.2, 12.4, 14.45), glass: true}
    ], 0, .2, M.plaster, M.frameW);
    // back glazing (plan): a window over the hob counter, then sliding garden doors either side of a fixed pane
    for (const z of [1.45, 2.87, 3.68]) box(-.17, -.03, z < 2.2 ? .95 : .05, 3.2, z - .025, z + .025, M.frameW, {s: false});
    box(-.17, -.03, 2.075, 2.125, .85, 4.48, M.frameW, {s: false});
  }
  { // front facade: round window with an oak shutter, slot window, curved drum carrying the 3rd-floor balcony,
    // planted light well, arched balcony door, and a deep concave parapet between two fins at the top
    const cy = 14.44, r = 2.04, a = Math.atan2(15.4 - cy, 1.8);
    const o = new THREE.Shape(); o.moveTo(0, 2.8); o.lineTo(4.7, 2.8); o.lineTo(4.7, TOP); o.lineTo(4.15, TOP); o.absarc(2.35, cy, r, a, Math.PI - a, true); o.lineTo(0, TOP); o.closePath();
    const plate = facadeWall(o, [
      {p: hCirc(3.35, 4.28, .95), glass: true, ring: [3.35, 4.28, .95]},
      {p: hRect(.1, 2.3, 2.8, 5.25)},   // open recess under the 2nd floor, outside bedroom 01's curved wall (mezzanine plan)
      // 2nd and 3rd floors are open between the corner piers (concept plans): the curved WC 02 wall is the 'drum',
      // the planted light well beside it; on the 3rd floor the drum's top is the balcony
      {p: hRect(.3, 4.4, 5.55, 8.25)},
      {p: hRect(.3, 4.4, 8.55, 10.9)}
    ], 14.25, .25, M.plaster, M.bronze);
    // the plate is drawn by the Blender bake (blender/facade.py -> public/models/facade.glb); only its collision stays
    plate.removeFromParent();
    // the round window's glass reads dark from the street (renders p3-4): tinted, half see-through
    const tint = new THREE.MeshStandardMaterial({color: 0x232a2f, transparent: true, opacity: .6, roughness: .05, metalness: .5, depthWrite: false, side: THREE.DoubleSide});
    { const g = new THREE.CircleGeometry(.95, 48); g.rotateY(-Math.PI / 2); g.translate(14.125, 4.28, 3.35); add(new THREE.Mesh(g, tint), {sh: false});
      const r = new THREE.Mesh(new THREE.TorusGeometry(.95, .04, 8, 64), M.bronze); r.rotation.y = Math.PI / 2; r.position.set(14.2, 4.28, 3.35); add(r, {s: false});
    }
    // round window bars (permit elevation, renders p4): a transom low down, a mullion above it right of centre
    box(14.1, 14.15, 3.7, 3.75, 2.6, 4.1, M.bronze, {s: false}); box(14.1, 14.15, 3.75, 5.18, 3.62, 3.67, M.bronze, {s: false});
    { const s = new THREE.Shape(); s.moveTo(3.35, 3.38); s.absarc(3.35, 4.28, .9, -Math.PI / 2, Math.PI / 2, false); s.lineTo(3.35, 3.38); vshape(s, 'z', 13.99, .03, M.dkWood); }
    // 3rd-floor balcony on top of the drum (the 2nd floor's curved WC 02 wall, centre (11.03, 2.3)): a black bar railing
    // set back behind the drum's rounded lip (F3 plan: railing line r 2.85)
    { const cx = 11.03, cz = 2.3, r = 2.85, a0 = 86.7 * DEG, a1 = 128.8 * DEG, n = 22;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; cyl(cx + r * Math.sin(a), cz + r * Math.cos(a), .011, 8.4, 1.02, M.black, {s: false}, 6); }
      arcW(cx, cz, r, a0, a1, M.black, 9.4, .035, .045, {s: false});
      for (let i = 0; i < 8; i++) { const A = a0 + (a1 - a0) * i / 8, B = a0 + (a1 - a0) * (i + 1) / 8; const m = seg(cx + r * Math.sin(A), cz + r * Math.cos(A), cx + r * Math.sin(B), cz + r * Math.cos(B), 8.4, 1.0, M.glass, .05); m.visible = false; } }
    // gate: fine-mesh leaves (one folded open) and a door leaf with rounded-square holes, timber frame
    const texH = cv(256, 512, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#000'; for (let i = 0; i < 5; i++) for (let j = 0; j < 10; j++) { g.beginPath(); g.roundRect ? g.roundRect(i * 51.2 + 9, j * 51.2 + 9, 33, 33, 10) : g.rect(i * 51.2 + 9, j * 51.2 + 9, 33, 33); g.fill(); } }, false);
    const gateH = std(0xc6ad8f, {alphaMap: texH, alphaTest: .5, side: THREE.DoubleSide, roughness: .7}), frameG = std(0xc6ad8f, {roughness: .7});
    const leaf = (zc, wd, rot, x, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, 2.55), mat); m.position.set(x, 1.15, zc); m.rotation.y = rot; add(m); };
    // folding mesh gate (plan): five leaves folded back in a zigzag against the party wall; fixed panel with the parcel box
    for (let i = 0; i < 5; i++) leaf(.32 + i * .25, .5, i % 2 ? .52 : -.52, 14.365, M.mesh);
    leaf(3.72, 1.48, Math.PI / 2, 14.12, gateH);
    box(14.07, 14.17, -.15, 2.62, 2.92, 2.98, frameG); box(14.07, 14.17, -.15, 2.62, .2, .26, frameG); box(14.07, 14.17, -.15, 2.62, 4.42, 4.48, frameG);
    box(14.0, 14.25, 2.45, 2.8, .1, 4.6, M.plaster); box(14.0, 14.7, 2.8, 2.88, .1, 4.6, M.plaster);   // plaster fascia and canopy over the gate (renders p3-4)
    for (const z of [1.2, 3.4]) cyl(14.45, z, .05, 2.77, .02, M.lamp, {s: false, sh: false}, 16);
    // bench with a tiled base and a rounded timber seat, cactus bed at its end (as in the renders)
    // bench against the fixed panel (plan: z 2.9-4.1, 0.45 deep): tiled base, dark timber seat with a rounded end; cactus bed
    box(14.17, 14.58, -.15, .3, 3.12, 4.1, M.stick); sector(14.375, 3.12, 0, .205, Math.PI / 2, 1.5 * Math.PI, -.15, .3, M.stick);
    bx(14.16, 14.62, .3, .38, 3.1, 4.1, M.dkWood); sector(14.39, 3.1, 0, .23, Math.PI / 2, 1.5 * Math.PI, .3, .38, M.dkWood);
    box(14.17, 14.6, -.15, .2, 4.1, 4.6, M.stick); box(14.19, 14.58, .2, .22, 4.12, 4.58, M.soil, {s: false});
    for (const [z, h] of [[4.2, 1.2], [4.3, .8], [4.45, 1.0], [4.52, .55]]) cyl(14.3 + (z * 7 % .25), z, .05, .2, h, M.cactus, {s: false}, 10);
    for (const z of [4.25, 4.45]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), M.cactus); b.position.set(14.47, .3, z); add(b, {s: false}); }
  }
}
