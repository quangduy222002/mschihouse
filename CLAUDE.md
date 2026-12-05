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

- Each part of the house has its own builder in `src/model/`:

  | File | Content |
  |---|---|
  | `shell.js` | party walls, back wall, facade, gate |
  | `ground.js` | ground floor + back garden |
  | `mezzanine.js` | mezzanine |
  | `floor2.js`, `floor3.js` | 2nd, 3rd floor |
  | `floor4.js` | 4th floor + terrace + roof |
  | `site.js` | site around the house |

  `house.js` runs them in a fixed order: textures and plants share one seeded random sequence.
- A stair belongs to the floor it starts on. The slab hole it arrives through belongs to the floor above.
- Code coordinates:
  - x runs from the back wall (0) to the front facade (14.25);
  - z runs 0…4.7, increasing toward the top of the plan images.
- `src/main.js` mirrors every group (`scale.z = -1`, `position.z = 4.7`), so world z = 4.7 − code z.
  - SPOTS in `src/app/places.js` are written in code coordinates and converted there.
- Floor levels: `LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85]`.
  - Builder state (`cur`, `LY`, `LH`) changes only through `level()`, `setCur()` and `setLH()`.
- Helpers are in `src/core/geometry.js`, `furniture.js` and `parts.js`.
  - In `w(x1, z1, x2, z2, gaps)` a door's hinge is at the start of its gap.
  - In `sector`/`arcW`, x = cx + r·sin a and z = cz + r·cos a.
- The front facade is not JS: `blender/facade.py` builds it in Blender, bakes the lighting and writes
  `public/models/facade.glb`, which `main.js` draws unlit. Its shapes are drawn as (u, v) = (code z, height).
  - `shell.js` still builds the JS facade plate, but only for collision; it is removed from the scene.
  - All plaster pieces are boolean-unioned into one mass and bevelled, so the facade reads as one seamless body
    (renders); keep new plaster pieces closed meshes so the union works.
  - The facade tops out at 12.5 (permit section), so the party walls step down over the terrace.
  - After editing it, rebake (`Blender -b -P blender/facade.py`) and check it with the blender-asset-qa skill
    (no visible z-fighting).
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
  - meshes are merged per material per floor;
  - no textures over 512 px;
  - few curve segments;
  - no per-frame work.
