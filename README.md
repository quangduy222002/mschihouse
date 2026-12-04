# House MsChi 3D

A 3D model of a townhouse for viewing in the browser (three.js). It has two modes:

- **Đi bộ** (walk): first-person, with the floor-plan map in the corner.
- **3D**: orbit the whole house, or isolate one floor.

Live page: https://quangduy222002.github.io/mschihouse/

## Structure

| Path | Content |
|---|---|
| `index.html` | The finished page, built from `src/` (GitHub Pages serves this file) |
| `maps/` | Floor-plan images for the walk-mode map |
| `src/p1.html` | HTML, CSS and UI |
| `src/p2.js`, `src/p2b.js` | Renderer, procedural textures, materials, model-building helpers |
| `src/p3h.js` | Helpers shared by the upper floors |
| `src/p3s.js` | Shell: party walls, back wall, front facade, gate |
| `src/p3g.js`, `src/p3m.js` | Ground floor + back garden, mezzanine |
| `src/p3f2.js`, `src/p3f3.js`, `src/p3f4.js` | 2nd, 3rd, 4th floor (+ terrace, roof) |
| `src/p4.js` | Rooms, spawn points, controls, walk / 3D loop |

## Editing

Edit the files in `src/`, then run:

```bash
./build.sh
```

This rebuilds `index.html`. Commit and push to `main`; GitHub Pages updates itself.

three.js 0.164.1 loads from unpkg through an importmap, so there is no npm install or bundler. The model is built
in code; it ships no 3D files.

Illustrative model; dimensions are approximate, taken from the concept drawings.
