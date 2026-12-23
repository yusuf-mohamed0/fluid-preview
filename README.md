# Fluid — website preview

One-page site for the Fluid coffee brand. Plain HTML, CSS and JavaScript with no build step.

- `index.html`: all page content. Drinks are the `#drink-list` items; `data-mix` is coffee, milk, foam, water (%).
- `assets/css/fluid.css`: styles. Colours and fonts are variables at the top.
- `assets/js/nav.js`: header and phone menu, used on every page.
- `assets/js/main.js`: scroll choreography, drink picker and mixer.
- `assets/js/cup.js`: the 3D cup, fully procedural (no model files).
- `assets/vendor`, `assets/fonts`: three.js (MIT) and open-licensed fonts, hosted locally.

Run locally: `python -m http.server 8000`, then open http://localhost:8000. Opening the file directly will not load the scripts.

## WordPress theme

`wordpress/fluid` is the theme. It shares `assets/` with this page, so run `wordpress/build.sh` to pack both into `wordpress/fluid.zip`, then upload that in Appearance > Themes. Needs WordPress 6.5 and PHP 7.4 or newer.

- Texts, address, hours and Instagram: Appearance > Customize > Fluid. Put `*stars*` around words for the accent style.
- Drinks, prices and what the cup shows: Drinks.
- Header and footer links: Appearance > Menus. Without a menu, the header links to the page sections.
- Raise `Version` in `wordpress/fluid/style.css` with each release so browsers fetch the new files.

## Before launch (static preview)

- Fill in address, hours and Instagram in the `#visit` section.
- Replace the preview text in `privacy.html` and `terms.html`.
- Remove the `noindex` line from each page.
- Update the `og:image` address to the final domain.
