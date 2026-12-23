# Fluid — website preview

One-page site for the Fluid coffee brand. Plain HTML, CSS and JavaScript with no build step.

- `index.html`: all page content. Drinks are the `#drink-list` items; `data-mix` is coffee, milk, foam, water (%).
- `assets/css/fluid.css`: styles. Colours and fonts are variables at the top.
- `assets/js/main.js`: navigation, scroll choreography, drink picker and mixer.
- `assets/js/cup.js`: the 3D cup, fully procedural (no model files).
- `assets/vendor`, `assets/fonts`: three.js (MIT) and open-licensed fonts, hosted locally.

Run locally: `python -m http.server 8000`, then open http://localhost:8000. Opening the file directly will not load the scripts.

## Before launch

- Fill in address, hours and Instagram in the `#visit` section.
- Replace the preview text in `privacy.html` and `terms.html`.
- Remove the `noindex` line from each page.
- Update the `og:image` address to the final domain.
