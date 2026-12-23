# Fluid

Preview website for the Fluid coffee brand. Static HTML, CSS and JavaScript, served by GitHub Pages from `main`.

All drinks, prices, branches, articles and rewards are sample content. Checkout and booking are demos and send nothing.

## Editing

- Drinks, beans, moods, branches and brew recipes: `assets/js/data.js`
- Page text and layout: `build.mjs`, then run `node build.mjs` to rewrite the HTML files
- Colours and type: `assets/css/fluid.css`

## Images

The cup, glasses, bags, pastries and coffee beans are original 3D models rendered with Blender. The scripts are in `tools/render` (Python 3.13, `bpy`, `pillow`). They need `d.json` (the exported data), a `fin` folder, and the two fonts converted to `bagel.ttf` and `fig.ttf` beside them.

## Before launch

Replace the sample content, connect ordering and booking, supply final legal text, and remove the `noindex` line in `build.mjs`.
