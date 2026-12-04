import * as THREE from 'three';
import {LV, SL, scene} from './env.js';

// Builder state: the group new meshes go into, the current floor's level and clear height, and the collision lists.
const G = {};
['G', 'M', 'F2', 'F3', 'F4', 'R', 'shell', 'ctx', 'gnd'].forEach(k => { G[k] = new THREE.Group(); scene.add(G[k]); });
const walkable = [], solids = [], ptLights = [];
let cur = G.shell, LY = 0, LH = 2.65;
// ES module bindings are read-only for importers, so other modules change the state through these
function setCur(g, y = LY) { cur = g; LY = y; }
function setLH(h) { LH = h; }
function add(m, {w = false, s = true, sh = true} = {}) {
  cur.add(m); if (w) walkable.push(m); if (s) solids.push(m);
  m.castShadow = sh; m.receiveShadow = true; return m;
}
function level(k, i) { cur = G[k]; LY = LV[i]; LH = LV[i + 1] - LV[i] - SL; }

export {G, walkable, solids, ptLights, cur, LY, LH, setCur, setLH, add, level};
