import {M} from '../core/materials.js';
import {G, setCur} from '../core/state.js';
import {box} from '../core/geometry.js';

export function buildSite() {
  // ================= ground: a plain plinth around the house only =================
  setCur(G.gnd, 0);
  box(-2.8, 19.0, -.35, -.15, -.7, 5.4, M.conc, {w: true, s: false});
  box(14.25, 19.0, -.16, -.15, -.2, 4.9, M.paver, {w: true, s: false});
}
