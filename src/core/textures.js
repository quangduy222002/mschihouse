import * as THREE from 'three';

// ---------- procedural textures ----------
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function cv(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rep = (t, x, y = x) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
const texWood = cv(512, 512, (g, w, h) => {
  const n = 6, ph = h / n;
  for (let i = 0; i < n; i++) {
    const y = i * ph; let x = -rnd() * 200;
    while (x < w) {
      const len = 160 + rnd() * 240, c = 205 + rnd() * 20;
      g.fillStyle = `rgb(${c|0},${c*0.84|0},${c*0.67|0})`; g.fillRect(x, y, len, ph);
      g.strokeStyle = 'rgba(110,75,40,.11)'; g.lineWidth = 1.2;
      for (let k = 0; k < 8; k++) { const yy = y + rnd() * ph; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * .3, yy + 3, x + len * .6, yy - 3, x + len, yy); g.stroke(); }
      g.fillStyle = 'rgba(80,52,28,.35)'; g.fillRect(x, y, 2, ph); x += len;
    }
    g.fillStyle = 'rgba(80,52,28,.32)'; g.fillRect(0, y, w, 2);
  }
});
texWood.repeat.set(0.5, 0.5);
const grain = (base, dark) => cv(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = dark; g.lineWidth = 1;
  for (let i = 0; i < 60; i++) { const x = rnd() * w; g.globalAlpha = .08 + rnd() * .12; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * .3, x - 8, h * .6, x + 4, h); g.stroke(); }
  g.globalAlpha = 1;
});
const texOak = grain('#cfab80', '#7a5634'), texWalnut = grain('#8e6a4b', '#3e2716');
const noise = (base, spots, a, n = 3000, s = 3) => cv(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillStyle = spots[i % spots.length]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * s + .5, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const texPlaster = noise('#eadfd3', ['#ddd0c1', '#f3eadf', '#e2d5c6'], .14, 2500, 5);
const texFabric = cv(128, 128, (g, w, h) => { g.fillStyle = '#ddd3c6'; g.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 2) { g.fillStyle = i % 4 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.06)'; g.fillRect(0, i, w, 1); g.fillRect(i, 0, 1, h); } });
const texTerr = cv(512, 512, (g, w, h) => {
  g.fillStyle = '#e3ded6'; g.fillRect(0, 0, w, h);
  const cols = ['#bdb5a9', '#cfc5b6', '#a19a90', '#f1ece5', '#cdb79c'];
  for (let i = 0; i < 2600; i++) { g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 3 + .6, 0, 7); g.fill(); }
});
texTerr.repeat.set(0.4, 0.4);
const tileTex = (cols, nx, ny, grout, lw = 3) => cv(256, 256, (g, w, h) => {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = cols[(i + j) % cols.length]; g.fillRect(i * w / nx, j * h / ny, w / nx, h / ny); }
  g.strokeStyle = grout; g.lineWidth = lw;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * w / nx, 0); g.lineTo(i * w / nx, h); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * h / ny); g.lineTo(w, j * h / ny); g.stroke(); }
});
const texTile = tileTex(['#efece7', '#ebe7e1'], 4, 4, '#cbc4bb'); texTile.repeat.set(0.83, 0.83);
const texMosaic = tileTex(['#f2f0ec', '#f2f0ec', '#1f1f1f', '#f2f0ec'], 8, 8, '#d6d2cc', 2); texMosaic.repeat.set(1.6, 1.6);
const texPinkT = tileTex(['#e9cfc7', '#e4c7be'], 4, 8, '#f3e7e2', 3); texPinkT.repeat.set(1.2, 1.2);
const texSub = tileTex(['#f3f1ec', '#eeebe5'], 3, 9, '#d9d3cb', 3);
const texPaver = tileTex(['#a8a29a', '#b1aba3', '#9f9991'], 6, 6, '#7f7a73', 4); texPaver.repeat.set(.5, .5);
const texLat = cv(256, 512, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000';
  const cx = 3, cy = 7, pw = w / cx, ph = h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const x = i * pw + pw * .17, y = j * ph + ph * .17, sw = pw * .66, sh = ph * .66;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, sw, sh, 16); else g.rect(x, y, sw, sh); g.fill();
  }
}, false);
const texWin = cv(256, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    g.fillStyle = rnd() > .5 ? '#6f7d86' : '#8d9aa2'; g.fillRect(34 + i * 128, 30 + j * 128, 62, 64);
    g.fillStyle = '#e9e6e0'; g.fillRect(62 + i * 128, 30 + j * 128, 4, 64);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(28 + i * 128, 94 + j * 128, 74, 6);
    if (rnd() > .5) { g.fillStyle = '#3a3a3a'; for (let k = 0; k < 8; k++) g.fillRect(30 + i * 128 + k * 9, 100 + j * 128, 2, 14); }
  }
});
const texArt = cv(256, 320, (g, w, h) => {
  g.fillStyle = '#efe6da'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c98c6a'; g.beginPath(); g.arc(w * .62, h * .36, 48, 0, 7); g.fill();
  g.fillStyle = '#9aa88a'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .45, w * .55, h * .8); g.quadraticCurveTo(w * .8, h * .55, w, h * .75); g.lineTo(w, h); g.fill();
  g.fillStyle = '#d9c3a8'; g.fillRect(w * .18, h * .2, 54, 110);
});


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

export {seed, rnd, cv, rep, texWood, grain, texOak, texWalnut, noise, texPlaster, texFabric, texTerr, tileTex, texTile, texMosaic, texPinkT, texSub, texPaver, texLat, texWin, texArt, texStone, texPlank, texHerr, texStick, texGrid, texZel, texPinkV, texGreige, texDot, texMOP, texScallop, texMesh, texFlute, texVg, texTerraF, texTerraW, texPeg, texPegW, texTerrW, texBrick};
