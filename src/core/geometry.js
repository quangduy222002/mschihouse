import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {DEG, LITE, SL} from './env.js';
import {M} from './materials.js';
import {LH, LY, add, cur, ptLights} from './state.js';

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
  return m;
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

// ---------- shape helpers: annular sectors, vertical cut-outs, pill outlines ----------
function sector(cx, cz, r0, r1, a0, a1, y0, y1, mat, o) {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r1 / .1)), pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r1 * Math.sin(a), cz + r1 * Math.cos(a)]); }
  if (r0 > 0) for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r0 * Math.sin(a), cz + r0 * Math.cos(a)]); } else pts.push([cx, cz]);
  const g = new THREE.ExtrudeGeometry(poly(pts), {depth: y1 - y0, bevelEnabled: false}); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.y = LY + y0; return add(m, o);
}
const pillS = (u0, u1, y0, y1) => { const r = (u1 - u0) / 2, c = u0 + r, p = new THREE.Shape(); p.moveTo(u0, y0 + r); p.lineTo(u0, y1 - r); p.absarc(c, y1 - r, r, Math.PI, 0, true); p.lineTo(u1, y0 + r); p.absarc(c, y0 + r, r, 0, Math.PI, true); return p; };
const R = (u0, u1, y0, y1) => hRect(u0, u1, LY + y0, LY + y1), A = (u0, u1, y0, y1) => hArch(u0, u1, LY + y0, LY + y1), C = (cu, cy, r) => hCirc(cu, LY + cy, r), P = (u0, u1, y0, y1) => pillS(u0, u1, LY + y0, LY + y1);
// a flat cut-out standing upright: axis 'x' spans x and sits at z = at..at+t; axis 'z' spans z and sits at x = at-t..at
function vshape(shape, axis, at, t, mat, o = {s: false}) {
  const g = new THREE.ExtrudeGeometry(shape, {depth: t, bevelEnabled: false, curveSegments: 28});
  if (axis === 'z') g.rotateY(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); if (axis === 'z') m.position.x = at; else m.position.z = at; return add(m, o);
}
const holes = (s, list) => { for (const h of list) s.holes.push(h); return s; };

export {box, bx, rb, cyl, seg, w, lintel, arcW, glassW, rail, railArc, poly, rectP, circP, slab, patch, skin, lamps, cove, tag, hRect, hArch, hCirc, facadeWall, ribbon, stair, sector, pillS, R, A, C, P, vshape, holes};
