import * as THREE from 'three';
import {rep, texArt, texBrick, texDot, texFabric, texFlute, texGreige, texGrid, texHerr, texLat, texMOP, texMesh, texMosaic, texOak, texPaver, texPeg, texPegW, texPinkT, texPinkV, texPlank, texPlaster, texScallop, texStick, texStone, texSub, texTerr, texTerrW, texTerraF, texTerraW, texTile, texVg, texWalnut, texWood, texZel} from './textures.js';

// ---------- materials (palette taken from the renders) ----------
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .85}, o));
const M = {
  plaster: std(0xffffff, {map: rep(texPlaster, .35), roughness: .95}), shellP: std(0xf0f3ff, {map: texPlaster, roughness: .95}),   /* cool tint: matches the baked facade */
  wall: std(0xf2ede6, {roughness: .92}), ceil: std(0xf7f4ef), skirt: std(0xe9e2d8, {roughness: .6}),
  wood: std(0xffffff, {map: texWood, roughness: .5}), terr: std(0xffffff, {map: texTerr, roughness: .35, metalness: .02}),
  tile: std(0xffffff, {map: texTile, roughness: .25}), mosaic: std(0xffffff, {map: texMosaic, roughness: .25}), pinkT: std(0xffffff, {map: texPinkT, roughness: .3}),
  sub: std(0xffffff, {map: texSub, roughness: .25}), deck: std(0xc29d76, {map: rep(texWood, .8), roughness: .75}),
  oak: std(0xffffff, {map: texOak, roughness: .55}), walnut: std(0xffffff, {map: texWalnut, roughness: .5}), sage: std(0xa1ae8d, {roughness: .5}),
  white: std(0xf4f0ea, {roughness: .4}), dark: std(0x3a3734, {roughness: .65}), pink: std(0xe8cfc7), door: std(0xf0ebe3, {roughness: .5}),
  fabric: std(0xffffff, {map: texFabric, roughness: 1}), fabric2: std(0xb7a48f, {map: texFabric, roughness: 1}), linen: std(0xf6f1ea, {roughness: 1}), grey: std(0xb9b3ab, {roughness: 1}),
  glass: new THREE.MeshStandardMaterial({color: 0xd6eaee, transparent: true, opacity: .18, roughness: .03, metalness: .2, depthWrite: false, side: THREE.DoubleSide}),
  sheer: new THREE.MeshStandardMaterial({color: 0xfbf8f3, transparent: true, opacity: .62, roughness: 1, side: THREE.DoubleSide, depthWrite: false}),
  mirror: std(0xd4dcdf, {metalness: .55, roughness: .1}),
  black: std(0x262422, {metalness: .5, roughness: .45}), chrome: std(0xdadada, {metalness: .95, roughness: .15}), brass: std(0xc9a45a, {metalness: .85, roughness: .3}),
  leaf: std(0x5f8442, {roughness: .7, side: THREE.DoubleSide}), leaf2: std(0x84a456, {roughness: .7, side: THREE.DoubleSide}),
  flower: std(0xd7668f, {flatShading: true}), bark: std(0x7a6352), pot: std(0xd8c8b3), potT: std(0xc28e6c), soil: std(0x4f3d2f), cactus: std(0x6f8f55),
  conc: std(0xbdb7af, {roughness: 1}), paver: std(0xffffff, {map: texPaver, roughness: 1}), screen: std(0x121212, {roughness: .15, metalness: .3}),
  lamp: new THREE.MeshBasicMaterial({color: 0xfff4df}), led: new THREE.MeshBasicMaterial({color: 0xffe0b3}),
  shade: std(0xf3e9da, {emissive: 0xffd9a0, emissiveIntensity: .55, roughness: 1}),
  gate: std(0xbb9c7a, {alphaMap: texLat, alphaTest: .5, side: THREE.DoubleSide, roughness: .7}),
  art: std(0xffffff, {map: texArt, roughness: .9}),
  car: std(0x15161a, {metalness: .7, roughness: .25}), tint: std(0x22282d, {metalness: .4, roughness: .08}), red: std(0xa8322b, {roughness: .5})
};
M.glass.userData.noAO = M.sheer.userData.noAO = true;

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

export {std, M};
