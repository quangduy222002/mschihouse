
// ---------- palette from the 20/11/2026 interior renders ----------
const texStone = cv(512, 512, (g, w, h) => {
  g.fillStyle = '#bab9b4'; g.fillRect(0, 0, w, h);
  const c = ['#a8a7a2', '#cac9c4', '#9e9c97', '#d4d2cd', '#b1aca4'];
  for (let i = 0; i < 7000; i++) { g.globalAlpha = .25 + rnd() * .4; g.fillStyle = c[i % 5]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 2.2 + .4, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = 'rgba(140,138,133,.55)'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
});
const texPlank = cv(512, 512, (g, w, h) => {
  for (let r = 0; r < 8; r++) { let x = -rnd() * 300; while (x < w) { const len = 220 + rnd() * 200, c = 226 + rnd() * 12; g.fillStyle = `rgb(${c|0},${c*.97|0},${c*.92|0})`; g.fillRect(x, r * 64, len, 64); g.fillStyle = 'rgba(160,145,125,.35)'; g.fillRect(x, r * 64, 2, 64); x += len; } g.fillStyle = 'rgba(170,155,135,.4)'; g.fillRect(0, r * 64, w, 2); }
});
const texHerr = cv(512, 512, (g, w, h) => {
  const B = 512 / 6, P = 32, cols = ['#8e7058', '#7f6450', '#977a61', '#846852', '#8a6c54'];
  for (let b = 0; b < 6; b++) { const d = b % 2 ? 1 : -1, x0 = b * B, x1 = x0 + B;
    for (let y = -2 * B; y < h + 2 * B; y += P) { g.fillStyle = cols[(rnd() * 5) | 0]; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + d * B); g.lineTo(x1, y + d * B + P); g.lineTo(x0, y + P); g.closePath(); g.fill(); g.strokeStyle = 'rgba(50,35,25,.35)'; g.lineWidth = 1.5; g.stroke(); } }
});
const texStick = tileTex(['#e9dfd2', '#e4d9cb', '#ede5da'], 16, 3, '#d3c7b8', 2);
const texGrid = tileTex(['#f5f4f1', '#f1f0ec'], 12, 12, '#d6d2cc', 2);
const texZel = tileTex(['#efe8dc', '#e6dccb', '#f3ede3', '#ded2bf', '#ebe2d3'], 6, 3, '#f6f2ea', 3);
const texPinkV = tileTex(['#e8c6c3', '#e3bfbc', '#eccdca'], 6, 3, '#f6eae8', 3);
const texGreige = tileTex(['#e2dbd2', '#ddd5cb', '#e6e0d8'], 6, 6, '#cfc7bc', 2);
const texDot = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#f3f2ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d6d2cc'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
  g.fillStyle = '#151515'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(i * 64, j * 64 - 9); g.lineTo(i * 64 + 9, j * 64); g.lineTo(i * 64, j * 64 + 9); g.lineTo(i * 64 - 9, j * 64); g.fill(); }
});
const texMOP = tileTex(['#efe9df', '#e4dccf', '#f6f1ea', '#ddd4c7', '#ebe5dd', '#e9e1d8', '#f1ece6'], 16, 16, '#d9d1c6', 1);
const texScallop = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#e9eee4'; g.fillRect(0, 0, w, h); const c = ['#b7c4aa', '#aebc9f', '#bfcab3', '#b3c0a5'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const x = i * 32 + 2, y = r * 64 + 2; g.fillStyle = c[(i + r) % 4]; g.beginPath(); g.moveTo(x, y + 62); g.lineTo(x, y + 14); g.arc(x + 14, y + 14, 14, Math.PI, 0); g.lineTo(x + 28, y + 62); g.fill(); }
});
const texMesh = cv(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 256; i += 16) { g.fillRect(i, 0, 5, h); g.fillRect(0, i, w, 5); } }, false);
const texFlute = cv(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, '#6f5543'); gr.addColorStop(.5, '#a3866d'); gr.addColorStop(1, '#6a5141'); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, h); } });
const texVg = cv(256, 64, (g, w, h) => { g.fillStyle = '#e9ddd6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,120,110,.35)'; for (let i = 0; i < 12; i++) g.fillRect(i * 256 / 12, 0, 2, h); });
const texTerraF = tileTex(['#c98f6e', '#c58a69', '#cd9573', '#c08767'], 8, 8, '#b48060', 2);
const texTerraW = tileTex(['#c58a69', '#be8262', '#cc9373', '#c48a6d'], 16, 2, '#a97457', 2);
const texPeg = cv(128, 128, (g, w, h) => { g.fillStyle = '#2d2e30'; g.fillRect(0, 0, w, h); g.fillStyle = '#121212'; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) { g.beginPath(); g.arc(i, j, 2.6, 0, 7); g.fill(); } });
const texPegW = cv(128, 128, (g, w, h) => { g.fillStyle = '#efebe4'; g.fillRect(0, 0, w, h); g.fillStyle = '#bdb4a8'; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) { g.beginPath(); g.arc(i, j, 2.6, 0, 7); g.fill(); } });
const texTerrW = noise('#efe9e1', ['#c9a48a', '#b9b1a6', '#d8cfc3', '#a88f7d', '#e1b9a0'], .9, 1800, 3);
const texBrick = tileTex(['#a9adb0', '#b4b8ba', '#9fa3a6', '#bcbfc1'], 3, 12, '#c9cbcc', 2);
Object.assign(M, {
  stone: std(0xffffff, {map: rep(texStone, .42), roughness: .55}), plank: std(0xffffff, {map: rep(texPlank, .83), roughness: .5}),
  dwood: std(0x6d5848, {map: texWood, roughness: .45}), gwood: std(0x8f8d8b, {map: texWood, roughness: .5}), herr: std(0xffffff, {map: rep(texHerr, .62), roughness: .45}),
  stick: std(0xffffff, {map: texStick, roughness: .3}), grid: std(0xffffff, {map: texGrid, roughness: .25}), zel: std(0xffffff, {map: texZel, roughness: .12}),
  pinkV: std(0xffffff, {map: texPinkV, roughness: .15}), greT: std(0xffffff, {map: texGreige, roughness: .35}), dot: std(0xffffff, {map: rep(texDot, .83), roughness: .25}),
  mop: std(0xffffff, {map: texMOP, roughness: .2, metalness: .1}), scallop: std(0xffffff, {map: texScallop, roughness: .2}),
  mesh: std(0xc8b195, {alphaMap: texMesh, alphaTest: .5, side: THREE.DoubleSide, roughness: .7}),
  flute: std(0xffffff, {map: texFlute, roughness: .6}), vg: std(0xffffff, {map: texVg, roughness: .7}),
  terraF: std(0xffffff, {map: rep(texTerraF, .83), roughness: .85}), terraW: std(0xffffff, {map: texTerraW, roughness: .85}),
  peg: std(0xffffff, {map: texPeg, roughness: .7}), pegW: std(0xffffff, {map: texPegW, roughness: .7}), terrW: std(0xffffff, {map: texTerrW, roughness: .4}),
  brick: std(0xffffff, {map: texBrick, roughness: .9}),
  greige: std(0xe6ddd1, {roughness: .9}), cream: std(0xf3eee6, {roughness: .5}), blush: std(0xe9cdc8, {roughness: .8}), pinkW: std(0xf2e1dd, {roughness: .9}),
  g1: std(0x5d5f62, {roughness: .9}), g2: std(0x7c7e80, {map: texFabric, roughness: 1}), g3: std(0x9a9c9e, {roughness: .7}),
  boucle: std(0xf1ece4, {map: texFabric, roughness: 1}), brownB: std(0x76665a, {map: texFabric, roughness: 1}), rust: std(0xb5654a, {roughness: .8}),
  mint: std(0xd3dccd, {roughness: .5}), frameW: std(0xe7e0d6, {roughness: .5}), bronze: std(0x5e4b3d, {metalness: .4, roughness: .45}),
  jute: std(0xd8c9b2, {map: texFabric, roughness: 1}), dkWood: std(0x8a6a50, {roughness: .55}),
  wallD: std(0xf2ede6, {roughness: .92, side: THREE.DoubleSide}), oakD: std(0xffffff, {map: texOak, roughness: .55, side: THREE.DoubleSide}),
  fluteD: std(0xffffff, {map: texFlute, roughness: .6, side: THREE.DoubleSide}),
  bubble: new THREE.MeshStandardMaterial({color: 0xf8f5f0, emissive: 0xfff0d8, emissiveIntensity: .55, transparent: true, opacity: .82, roughness: .12}),
  frost: std(0xf7f6f2, {emissive: 0xfbf6ec, emissiveIntensity: .35, roughness: .3})
});
M.sage.color.set(0xa9b59f); M.gate.color.set(0xc6ad8f); M.bubble.userData.noAO = true;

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
