# Christmas 2026

- `index.html`: the party night guide (the main link): Kyoto Christmas, outfit colors, Cooketition teams, Secret Santa rules, schedule.
- `tour.html`: the tour of the five Christmases. Swipe or tap to move through it.
- `party/`: redirects to the main link.
- `play/host.html`: game night on the projector. `play/`: the phone side (people get there from the QR code).

## Put it online (GitHub Pages)

1. Upload this folder's contents to the root of the repo.
2. Go to **Settings → Pages → Deploy from a branch → main / (root)**.
3. The site will be at `https://<your-username>.github.io/<repo>/`.

## Editing

- The tour’s words, menus and colors are in `tour.html`; the guide is `index.html`.
- Navigation and the snow and sparkle effects live in `_source/present.js`. After changing it, rebuild: `cd _source && npm install && npm run build`.
- When you change the script, bump the `?v=` number on its `<script>` tag so phones don't keep the old copy.

## Game night

- The lineup: Categories, Tap Race (whack-a-mole), Most Likely To, Spy (everyone draws, one person has a different word).
- Categories, prompts, spy words, avatars, teams, points and timings are all in `play/content.js`. Edit and push; bump its `?v=` number in `play/index.html` and `play/host.html` so phones pick it up.
- Until `play/config.js` has Firebase settings, it runs in demo mode on one computer: open `play/host.html`, press **Add pretend players**, and open `play/` in another tab to play along.
- Host controls: **Next** (or → / Space), **‹** (or ←), the jump menu (picking a round there replays it from scratch), **New game** (two taps, wipes scores). Press **f** for full screen.
- Firebase (when ready): create a project, add a Realtime Database, turn on Google sign-in, add your github.io domain to authorized domains, paste the web app settings into `play/config.js`, and paste `play/database.rules.json` into the database rules with your email in place of HOST_EMAIL.
