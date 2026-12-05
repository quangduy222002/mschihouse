import * as THREE from 'three';
import {scene} from './env.js';

// One group per part of the house (blender/house/build.py writes a GLB for each), and the walking raycast targets.
const G = {};
['shell', 'G', 'M', 'F2', 'F3', 'F4', 'R', 'gnd'].forEach(k => { G[k] = new THREE.Group(); scene.add(G[k]); });
const walkable = [], solids = [];

export {G, walkable, solids};
