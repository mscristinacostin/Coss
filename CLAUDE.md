# Coss

Static landing page for Utilities One. Plain HTML + CSS, no build step or dependencies.

## Run
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000`.

## Layout
- `index.html` — the page: header/nav, hero, services, about + stats, contact, footer.
- `styles.css` — all styles; colors and sizes are CSS variables in `:root`.

## Conventions
- Text in `[square brackets]` is placeholder copy; replace it only with real, confirmed company content.
- Keep it dependency-free: no frameworks, CDNs, or build tooling unless agreed.
- Use semantic HTML, keep it responsive (mobile breakpoint at 700px), and reuse the `:root` variables rather than hard-coding colors.

## Test
No automated tests. Check the page at desktop and mobile widths before committing.
