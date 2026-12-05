# Project notes for Claude

House MsChi 3D is a three.js model of a townhouse built with Vite, deployed to GitHub Pages by
`.github/workflows/pages.yml` on every push to `main`. The structure is in `README.md` and the open tasks in
`TODO.md`.

## Hard rules

- **This repository is public.** Never write the owner's name or the address anywhere: code, comments, commits or
  images. The house is only "House MsChi".
- The client's drawings (PDFs) and renders are not in the repo and must not be added. Ask Mikey to upload them to the
  session when they are needed.
- Two drawing sets exist:
  - the furnished **concept layout** (with furniture drawn) is what the model's plans are compared against;
  - the **construction-permit** set is only for heights.
- Where the renders and the concept plan disagree, follow the renders.

## Model conventions

- The house is modelled in Python and built by Blender: there is no JS model. `blender/house/build.py` builds every
  part, light-bakes it and writes `public/models/<group>.glb` + `lm-<group>.jpg`; `src/core/baked.js` loads them and
  draws them unlit. Collision comes from invisible pieces in the GLBs named `col|<w|s|ws>|n`.
- Each part of the house has its own builder in `blender/house/`:

  | File | Content | Groups |
  |---|---|---|
  | `shell.py` | party walls, back wall, facade glazing and collision, gate | `shell` |
  | `ground.py` | ground floor + back garden | `G` |
  | `mezzanine.py` | mezzanine | `M` |
  | `floor2.py`, `floor3.py` | 2nd, 3rd floor | `F2`, `F3` |
  | `floor4.py` | 4th floor + terrace + roof | `F4`, `R` |
  | `outside.py` | site around the house | `gnd` |

  `build.py` always builds all of them in this order: plants share one seeded random sequence (`lib.rnd`).
- A stair belongs to the floor it starts on. The slab hole it arrives through belongs to the floor above.
- Code coordinates:
  - x runs from the back wall (0) to the front facade (14.25);
  - z runs 0…4.7, increasing toward the top of the plan images;
  - y is up. In Blender a point is (x, −z, y); the glTF export turns it back.
- `src/main.js` mirrors every group (`scale.z = -1`, `position.z = 4.7`), so world z = 4.7 − code z.
  - SPOTS in `src/app/places.js` are written in code coordinates and converted there.
- Floor levels: `LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85]`.
  - Builder state (`S.group`, `S.LY`, `S.LH`) changes only through `level()`, `set_cur()` and `set_lh()`.
- Helpers are in `blender/house/lib.py` and `furniture.py`.
  - Materials are names from `materials.json`; `mat(name, …)` adds one.
  - `s=True` makes a piece solid for walking, `w=True` walkable; `collide(part)` adds an invisible one.
  - In `w(x1, z1, x2, z2, gaps)` a door's hinge is at the start of its gap.
  - In `sector`/`arcW`, x = cx + r·sin a and z = cz + r·cos a.
  - `lamps()` and `LIGHTS` are the light sources of the bake.
- The front facade's plaster is `blender/facade.py` (→ `public/models/facade.glb`, drawn unlit). Its shapes are drawn
  as (u, v) = (code z, height).
  - `shell.py` builds the facade plate only as collision.
  - All plaster pieces are boolean-unioned into one mass and bevelled, so the facade reads as one seamless body
    (renders); keep new plaster pieces closed meshes so the union works.
  - The facade tops out at 12.5 (permit section), so the party walls step down over the terrace.
  - After editing it, rebake (`Blender -b -P blender/facade.py`) and check it with the blender-asset-qa skill
    (no visible z-fighting); then rebake the house, which it shades.
- Only furniture drawn on the concept plan; shape it after the renders.
- `public/maps/*.jpg` are the concept plan crops used by the walk-mode map and by the overlay check.
  - They span x −2.4…14.45 and z 5.225 (top of the image) to −.375.

## Checks

- `npm run build` must pass.
- `node tools/topdown.js [g,m,f2,f3,f4]` writes `out/top-<floor>.png`: a top-down cut of each floor with the plan lines
  in red. Use it to compare a floor with its plan room by room.
  - `SCALE` and `CUT` are optional env vars.
  - The page exposes the renderer and scene only with `?debug`.
- Chromium in a cloud sandbox renders WebGL in software: judge layout and errors, not speed.
- Keep it lean:
  - meshes are merged per material per group (`build.py`), Draco-compressed;
  - no textures over 512 px (the baked light maps excepted);
  - few curve segments;
  - no per-frame work.
