import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const DEG = Math.PI / 180;
// Floor levels from the permit section: ground, mezzanine, 2nd, 3rd, 4th, roof slab
const LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85];
const SL = 0.15, TOP = 15.4;
const touch = matchMedia('(pointer: coarse)').matches;
const LITE = touch || (navigator.hardwareConcurrency || 8) <= 4;   // phones and weak machines start in "Nhanh" quality
if (touch) { document.body.classList.add('touch'); $('keysDesk').hidden = true; $('keysTouch').hidden = false; }

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdfe7ea, 50, 140);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 300);
camera.rotation.order = 'YXZ';
scene.add(new THREE.HemisphereLight(0xfff7ec, 0xe6dccd, 0.95));
const sun = new THREE.DirectionalLight(0xffeed6, 2.8);
sun.position.set(36, 32, -12); sun.target.position.set(6, 5, 2.35);
scene.add(sun, sun.target);
sun.castShadow = true;
{ const c = sun.shadow.camera; c.left = -17; c.right = 17; c.top = 17; c.bottom = -17; c.near = 1; c.far = 100; }
sun.shadow.mapSize.set(LITE ? 1024 : 4096, LITE ? 1024 : 4096);
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
{ // gradient sky dome
  const g = new THREE.SphereGeometry(200, 32, 16);
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color(0x7fa9c9)}, mid: {value: new THREE.Color(0xc9dce6)}, bot: {value: new THREE.Color(0xeee6da)}},
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, mid, bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.6)) : mix(mid, bot, pow(-h, 0.5)); gl_FragColor = vec4(c, 1.0); }'});
  const sky = new THREE.Mesh(g, m); sky.position.set(7, 0, 2); sky.renderOrder = -1; sky.userData.noAO = true; sky.frustumCulled = false; scene.add(sky);
}

export {$, DEG, LV, SL, TOP, touch, LITE, canvas, renderer, scene, pmrem, camera, sun};
