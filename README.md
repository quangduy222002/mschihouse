# House MsChi 3D

A 3D model of a townhouse for viewing in the browser (three.js + Vite). It has two modes:

- **Đi bộ** (walk): first-person, with the floor-plan map in the corner.
- **3D**: orbit the whole house, or isolate one floor.

Live page: https://quangduy222002.github.io/mschihouse/

## Structure

| Path | Content |
|---|---|
| `index.html` | HTML, CSS and UI; loads `src/main.js` |
| `public/maps/` | Floor-plan images for the walk-mode map |
| `src/core/env.js` | Renderer, scene, camera, lights, sky, floor levels |
| `src/core/textures.js`, `src/core/materials.js` | Procedural textures and materials |
| `src/core/state.js` | Builder state (current group, floor level, height) and collision lists |
| `src/core/geometry.js` | Model-building helpers: walls, slabs, stairs, facades, shape cut-outs |
| `src/core/furniture.js`, `src/core/parts.js` | Furniture, and small builders shared by the upper floors |
| `src/model/*.js` | One `build…()` per part: shell, ground, mezzanine, floor 2–4 (+ roof), site; `house.js` runs them in order |
| `src/app/places.js` | Rooms, floor names, spawn points |
| `src/main.js` | Controls, HUD, mesh merging, post-processing, render loop; loads the baked facade |
| `blender/facade.py` | Front facade built and light-baked in Blender → `public/models/facade.glb` |

Open tasks: see `TODO.md`. To check a floor against its plan, run `node tools/topdown.js f2`. It writes
`out/top-f2.png`: the plan lines in red over a top-down cut of the model.

## Editing

```bash
npm install
npm run dev       # local server with hot reload
npm run build     # production build in dist/
npm run preview   # serve dist/
```

Pushing to `main` builds and deploys through `.github/workflows/pages.yml`
(repo Settings → Pages → Source must be **GitHub Actions**).

After changing `blender/facade.py`, rebuild the facade (Blender 5.3, ~1.5 min on a Mac GPU) and commit the GLB:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P blender/facade.py
```

Builder state (`cur`, `LY`, `LH`) is imported read-only; change it with `level()`, `setCur()` and `setLH()`.
The floors are built in a fixed order because textures and plants draw from one seeded random sequence;
changing the order changes their look.

Illustrative model; dimensions are approximate, taken from the concept drawings.
