import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {G, solids, walkable} from './state.js';

// The house, built and light-baked in Blender (blender/house/build.py): public/models/<group>.glb with its light map
// lm-<group>.jpg. Meshes draw unlit with the map (stored halved and sRGB, hence 2 pi); pieces named 'col|<w|s|ws>|n'
// are invisible raycast targets for walking (w: floor, s: wall).
function loadHouse(keys, done = () => {}) {
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('draco/')), tl = new THREE.TextureLoader();
  let left = keys.length;
  for (const k of keys) {
    const lm = tl.load(`models/lm-${k}.jpg`); lm.colorSpace = THREE.SRGBColorSpace; lm.channel = 1; lm.flipY = false;
    loader.load(`models/${k}.glb`, ({scene: s}) => {
      s.traverse(o => {
        if (!o.isMesh) return;
        const [kind, fl] = o.name.split('|');
        if (kind === 'col') { o.visible = false; if (fl.includes('s')) solids.push(o); if (fl.includes('w')) walkable.push(o); return; }
        const m0 = o.material;
        if (m0.transparent) { m0.depthWrite = false; m0.side = THREE.DoubleSide; o.renderOrder = 1; return; }   // glass keeps the scene lights
        const glow = m0.emissive && m0.emissive.getHex() && m0.emissiveIntensity > 0;
        o.material = glow ? new THREE.MeshBasicMaterial({color: m0.emissive})
          : new THREE.MeshBasicMaterial({color: m0.color, map: m0.map, side: m0.side, alphaTest: m0.alphaTest,
            lightMap: o.geometry.attributes.uv1 ? lm : null, lightMapIntensity: 2 * Math.PI});
      });
      G[k].add(s); G[k].updateMatrixWorld(true);
      if (--left === 0) done();
    });
  }
}

export {loadHouse};
