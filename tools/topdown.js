// Top-down cut of each floor with the floor plan overlaid: plan lines in red over the model.
// This is the check used to compare the model with the concept plans, room by room.
//
//   node tools/topdown.js [floors] [outDir]
//     floors  comma list of g,m,f2,f3,f4 (default all)
//     outDir  default out/
//   env SCALE=2     render size multiplier (1 = 1100 px wide, the size of maps/*.jpg)
//   env CUT=1.25    cut height above the floor (.9 shows furniture, 2.2 door and window heads)
//
// Needs `npm install` and Playwright with Chromium. Starts the Vite dev server, opens the page with ?debug (which
// exposes the renderer and scene), and writes out/top-<floor>.png.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
const {chromium} = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLOORS = ['g', 'm', 'f2', 'f3', 'f4'], LV = [0, 2.8, 5.4, 8.4, 11.4];
const want = (process.argv[2] || FLOORS.join(',')).split(',');
const out = path.resolve(process.argv[3] || path.join(ROOT, 'out'));
const SCALE = +(process.env.SCALE || 1), CUT = +(process.env.CUT || 1.25);

(async () => {
  fs.mkdirSync(out, {recursive: true});
  const server = await createServer({root: ROOT, logLevel: 'error', server: {port: 0}});
  await server.listen();
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  try {
    const p = await b.newPage({viewport: {width: 800, height: 400}});
    p.on('pageerror', e => console.log('pageerror:', e.message));
    await p.goto(server.resolvedUrls.local[0] + '?debug');
    await p.waitForFunction(() => !document.getElementById('go').disabled || document.getElementById('err').textContent, null, {timeout: 300000});
    const err = await p.$eval('#err', e => e.textContent); if (err) throw new Error(err);
    await p.waitForFunction(() => window.__T, null, {timeout: 60000});
    for (const f of want) {
      const li = FLOORS.indexOf(f); if (li < 0) throw new Error('unknown floor ' + f);
      const plan = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'public', 'maps', f + '.jpg')).toString('base64');
      const png = await p.evaluate(async ([li, lv, cut, scale, plan]) => {
        const {THREE, renderer, scene} = window.__T;
        const img = new Image(); img.src = plan; await img.decode();
        const W = Math.round(img.width * scale), H = Math.round(img.height * scale);
        // the plan images span x -2.4..14.45 and, in plan coordinates, 5.225 m above to .375 m below the house
        const cam = new THREE.OrthographicCamera(-2.4, 14.45, .525, -5.075, .1, 200);
        cam.position.set(0, 60, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
        const rt = new THREE.WebGLRenderTarget(W, H);
        renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), lv + cut), new THREE.Plane(new THREE.Vector3(0, 1, 0), -(lv - .25))];
        renderer.setRenderTarget(rt); renderer.render(scene, cam);
        const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
        renderer.setRenderTarget(null); renderer.clippingPlanes = []; rt.dispose();
        const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        const im = x.createImageData(W, H);
        for (let y = 0; y < H; y++) for (let i = 0; i < W * 4; i++) {
          const v = px[(H - 1 - y) * W * 4 + i];
          im.data[y * W * 4 + i] = i % 4 === 3 ? 255 : 255 - .8 * (255 - 255 * Math.pow(v / 255, 1 / 2.2));
        }
        // plan lines (dark pixels of the plan image) in red on top
        const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const px2 = pc.getContext('2d');
        px2.drawImage(img, 0, 0, W, H); const pd = px2.getImageData(0, 0, W, H).data;
        for (let k = 0; k < W * H; k++) if (pd[k * 4] * .3 + pd[k * 4 + 1] * .59 + pd[k * 4 + 2] * .11 < 150) im.data.set([230, 20, 20, 255], k * 4);
        x.putImageData(im, 0, 0); return c.toDataURL('image/png');
      }, [li, LV[li], CUT, SCALE, plan]);
      const file = path.join(out, `top-${f}.png`);
      fs.writeFileSync(file, Buffer.from(png.split(',')[1], 'base64')); console.log('wrote', file);
    }
  } finally { await b.close(); await server.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
