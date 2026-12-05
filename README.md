# House MsChi 3D

A 3D model of a townhouse for viewing in the browser (three.js + Vite). It has two modes:

- **Đi bộ** (walk): first-person, with the floor-plan map in the corner.
- **3D**: orbit the whole house, or isolate one floor.

Live page: https://quangduy222002.github.io/mschihouse/

## Structure

The house is modelled in Python and built, light-baked and exported by Blender; the page only loads the GLBs.

| Path | Content |
|---|---|
| `index.html` | HTML, CSS and UI; loads `src/main.js` |
| `blender/house/lib.py` | Modelling library in the app's code coordinates: walls, slabs, stairs, cut-out shapes, lamps |
| `blender/house/furniture.py` | Furniture |
| `blender/house/<part>.py` | One `build()` per part: `shell`, `ground`, `mezzanine`, `floor2`, `floor3`, `floor4` (+ roof), `outside` |
| `blender/house/materials.json`, `tex/` | Material palette and textures |
| `blender/house/build.py` | Builds the house, bakes the light, writes `public/models/<group>.glb` + `lm-<group>.jpg` |
| `blender/facade.py` | Front facade, built and light-baked in Blender → `public/models/facade.glb` |
| `public/maps/` | Floor-plan images for the walk-mode map |
| `src/core/env.js` | Renderer, scene, camera, sky, floor levels |
| `src/core/state.js`, `src/core/baked.js` | The groups and collision lists; loads the GLBs (collision from their `col|…` pieces) |
| `src/app/places.js` | Rooms, floor names, spawn points |
| `src/main.js` | Controls, HUD, render loop |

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

After changing the house (`blender/house/*.py`), rebuild and rebake it (Blender 5.3 on a Mac GPU, about 10 min a
floor) and commit the GLBs and JPGs. `--groups` limits the bake to some groups (the whole house is still built, so
they are lit as they sit in it); `--nobake` only rebuilds the geometry (seconds, for checking shapes):

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P blender/house/build.py -- --groups G,M
```

After changing `blender/facade.py`, rebuild the facade (~1.5 min), then rebake the house (the facade shades it):

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P blender/facade.py
```

The parts are built in a fixed order because the plants draw from one seeded random sequence; changing the order
changes their look.

Illustrative model; dimensions are approximate, taken from the concept drawings.
