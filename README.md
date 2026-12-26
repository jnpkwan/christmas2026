# Christmas 2026

- `index.html`: the party night guide (the main link): Kyoto Christmas, outfit colors, Cooketition teams, Secret Santa rules, schedule.
- `tour.html`: the tour of the five Christmases. Swipe or tap to move through it.
- `party/`: redirects to the main link.
- `play/host.html`: host a game night, on a computer or a phone. `play/tv`: show a game on a projector while a phone runs it. `play/`: the players' side (people get there from the QR code).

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
- The lineup: No Two Snowflakes (categories), Santa Smash (whack-a-Santa: easy, medium, hard), Dashing Through the Snow (the only team game: three relay races of twelve challenges), Naughty or Nice? (who’s most likely to), Undercover Elf (everyone draws, one person has a different word), Checking It Twice (memorize a list of pictures, tap it back in order; miss and you’re out, last one standing wins; settings under `list` in `play/content.js`). The names are in `NAMES` in `_source/play/common.js`.
- The look: `play/theme.css` has the color for each game and the type (San Francisco on Apple devices, Inter from `fonts/` everywhere else). Phone text is never under 17px except very long names, and every phone screen is laid out for 280px and up.
- Sound plays from the projector only, made in code (`_source/play/sound.js`). It’s on unless you mute it. If the browser blocks autoplay, it starts with the first click, tap or key anywhere on the page. The 🔊 button or `m` mutes it, and the slider sets the volume. Animation follows the computer’s Reduce Motion setting.
- Categories, prompts, spy words, avatars, points and timings are all in `play/content.js`. After any change in `play/` or `_source/play/`, run `cd _source && npm install && npm run build` before pushing. It stamps a new version on every page, and open phones and projectors reload themselves within about 15 seconds.
- `play/config.js` points at the Christmas Game Night Firebase project. Nobody signs in: whoever opens `play/host.html` gets a room of their own with a four-letter code (`_source/play/room.js`), and only that device can run it. A room nobody has had open for three days is deleted.
- Games play in any order. **🎮 Games** (or g) opens the picker; choose with a click or keys 1 to 6. **🏁 End game** stops at any round and shows the leaderboard, and a half-played game carries on where it stopped, and **Crown the winner** ends the night at any point. The top three stand on the stage; Next then shows everyone’s scores. A tie for first, second or third goes to a tiebreaker race, or they share the place. The big screen shows each tied player’s board live while they play it.
- Host controls: **Next** (or → / Space), **‹** (or ←), the jump menu (picking a round there replays it from scratch), and **+30 s**. **•••** holds the rest: show the game on a projector, share the keepsakes, and, last, **Clear all scores and start over**, which asks on a screen of its own first and only clears that room. Press **f** for full screen.
- On a phone, **Host** shows the big screen with its controls and **Play** is the host's own player screen; the game keeps running under both. For a projector, open `play/tv` on the computer and type the projector code. That screen only shows the game, sound included; the phone moves it along. If the host's phone locks or leaves the page, the game waits until it's back.
- Links opened inside Viber, Messenger and other apps hand themselves to Safari or the phone’s browser (`_source/play/outside.js`), room code included. Facebook’s apps on an iPhone need a tap, and every phone gets written steps and a link to copy.
- Next asks before it cuts off a race, a vote or people still answering: press it twice to mean it.
- The database rules are in `play/database.rules.json`. They also need **Anonymous** sign-in turned on in Firebase (Authentication → Sign-in method). They're published in the Firebase console with the host's email in place of HOST_EMAIL; keep that email out of this repo.

- The look before the redesign is kept on the branch `game-night-before-redesign`.

## Keepsakes
`play/memories.html` makes Instagram pictures for every player (selfie and score, drawings, “most likely” titles, best answers, everyone together). Each phone draws its own from what’s saved in the game’s database, so the page only works until that’s cleared, or three days after the game was last open. The link carries the room's code (`?c=CODE`). The pictures are never uploaded.

## Crew game night
`crew/` is a separate game for the restaurant crew: Whack-a-Santa (3 rounds), Most Likely To (10) and Impostor Elf (10), in Taglish with Bisaya underneath. Projector: `crew/host.html`. Phones: `crew/`.

- Words, prompts, points, timings and the number of rounds are in `crew/content.js`. The code is in `_source/crew/`.
- After any change, run `cd _source && npm install && node build-crew.mjs`. It never touches the family game in `play/`, and the family build never touches this one.
- It uses the same Firebase project and host account, with its own data: `g/crew`, `g/ans/crew` and `g/draw/crew-*`. `crew/host.html?newgame` clears only the crew's data. The games in `play/` live in `rooms/` and can't touch it.
- Links opened inside Viber, Messenger and other apps hand themselves to Safari or the phone’s browser (`_source/crew/outside.js`). Facebook’s apps on an iPhone need a tap, and every phone gets written steps and a link to copy.
