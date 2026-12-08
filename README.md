# Christmas 2026

- `index.html`: the party night guide (the main link): Kyoto Christmas, outfit colors, Cooketition teams, Secret Santa rules, schedule.
- `tour.html`: the tour of the five Christmases. Swipe or tap to move through it.
- `party/`: redirects to the main link.

## Put it online (GitHub Pages)

1. Upload this folder's contents to the root of the repo.
2. Go to **Settings → Pages → Deploy from a branch → main / (root)**.
3. The site will be at `https://<your-username>.github.io/<repo>/`.

## Editing

- The tour’s words, menus and colors are in `tour.html`; the guide is `index.html`.
- Navigation and the snow and sparkle effects live in `_source/present.js`. After changing it, rebuild: `cd _source && npm install && npm run build`.
- When you change the script, bump the `?v=` number on its `<script>` tag so phones don't keep the old copy.
