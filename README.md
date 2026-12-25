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

- Everyone plays for themselves: type a name, pick an avatar, one winner.
- The lineup: No Two Snowflakes (categories), Santa Smash (whack-a-Santa: easy, medium, hard), Dashing Through the Snow (the only team game: three relay races of twelve challenges), Naughty or Nice? (who’s most likely to), Undercover Elf (everyone draws, one person has a different word; pick **One elf** or **Two elves** on the game’s first screen or on any results screen), Checking It Twice (memorize a list of pictures, tap it back in order; miss and you’re out, last one standing wins; settings under `list` in `play/content.js`). The names are in `NAMES` in `_source/play/common.js`.
- The look: `play/theme.css` has the color for each game and the type (San Francisco on Apple devices, Inter from `fonts/` everywhere else). Phone text is never under 17px except very long names, and every phone screen is laid out for 280px and up.
- Sound plays from the projector only, made in code (`_source/play/sound.js`). It starts after the first click on the page. The 🔊 button or `m` mutes it, and the slider sets the volume. Animation follows the computer’s Reduce Motion setting.
- Categories, prompts, spy words, avatars, points and timings are all in `play/content.js`. After any change in `play/` or `_source/play/`, run `cd _source && npm install && npm run build` before pushing. It stamps a new version on every page, and open phones and projectors reload themselves within about 15 seconds.
- `play/config.js` points at the Christmas Game Night Firebase project. The host signs in with Google on the projector page; phones just join.
- Games play in any order. **🎮 Games** (or g) opens the picker; choose with a click or keys 1 to 6. **🏁 End game** stops at any round and shows the leaderboard, and a half-played game carries on where it stopped, and **Crown the winner** ends the night at any point. The top three stand on the stage with their prizes (`prizes` in `play/content.js`); Next then shows everyone’s scores. A tie for first, second or third goes to a tiebreaker race, or they share the place and split the prizes.
- Host controls: **Next** (or → / Space), **‹** (or ←), the jump menu (picking a round there replays it from scratch), and **+30 s**. To wipe every name, photo and score, open `play/host.html?newgame` and tap **New game** twice; the button isn’t on the normal page, so it can’t be hit by accident. Press **f** for full screen.
- The database rules are in `play/database.rules.json`. They're published in the Firebase console with the host's email in place of HOST_EMAIL; keep that email out of this repo.

- The look before the redesign is kept on the branch `game-night-before-redesign`.

## Keepsakes
`play/memories.html` makes Instagram pictures for every player (selfie and score, drawings, “most likely” titles, best answers, everyone together). Each phone draws its own from what’s saved in the game’s database, so the page only works until that’s cleared. The pictures are never uploaded.

## Crew game night
`crew/` is a separate game for the restaurant crew: Whack-a-Santa (3 rounds), Most Likely To (10) and Impostor Elf (10), in Taglish with Bisaya underneath. Projector: `crew/host.html`. Phones: `crew/`.

- Words, prompts, points, timings and the number of rounds are in `crew/content.js`. The code is in `_source/crew/`.
- After any change, run `cd _source && npm install && node build-crew.mjs`. It never touches the family game in `play/`, and the family build never touches this one.
- It uses the same Firebase project and host account, with its own data: `g/crew`, `g/ans/crew` and `g/draw/crew-*`. `crew/host.html?newgame` clears only the crew's data. The family's `play/host.html?newgame` clears everything, the crew's included.

## Game shows
`gameshow/` works for any party, any time of year. Projector: `gameshow/host.html`. Phones: `gameshow/`. Editing: `gameshow/edit.html`.

- **Lucky Twelve:** spin the fruit wheel, pick a letter, get paid. Anyone can type the whole answer at any time; a wrong guess sits out two turns.
- **Sabi-Sabi:** two teams find the top answers. Face-off, three misses, then the other team steals with its most common answer. If a good answer gets refused, press **That counts** and pick its number.
- Every party (its puzzles, questions, answers, team names and title) is saved in the database and changed on the edit page. Pick which one plays there, or on the game picker. `gameshow/decks.js` only holds the two starter parties, copied in the first time the host signs in.
- **New game**, in the lobby, clears names, photos and scores. It keeps the saved parties.
- `gameshow/host.html?demo` is a rehearsal: it stays in that one browser and can add pretend players.
- Timings and points are in `gameshow/content.js`. After any change to the code, run `cd _source && npm install && node build-gameshow.mjs`.
- Same Firebase project and host account as the other games, with its own data: `g/show`, `g/ans/show` and `g/draw/show-*`. The family game's `play/host.html?newgame` clears everything in the database, the saved parties included, so don't use it once you've written your own.
