# Last Seen In…

A family travel mystery, playable on the projector or on one phone. Ten bird thieves, 198 countries, one trail to follow. `lastseen/index.html` is one self-contained file. It never touches the game night scores, and an open case is saved in that browser only.

- `places.js`: the places with their own written clues. Add a country here to replace its basic clues. `family` holds clues from your own trips.
- `world.js`: every country and the facts its basic clues are made from (mledoze/countries, ODbL 1.0; GeoNames, CC BY 4.0).
- `birds.js`: the suspects. `scenes.js`: the posters. `game.js`: the rules, with stops, hours and difficulty at the top.
- After any change: `cd _source && node build-lastseen.mjs`. It writes only `lastseen/`.

## Phones

Optional. **Add phones** on the start screen shows a QR code for `lastseen/phone.html`. The first to join is the lead detective, whose phone runs the whole game. Everyone gets gadgets (Navigator, Informant, Profiler, Timekeeper) that move on at every city; up to four people split them, more than four share.

- `net.js`: each game uses its own room at `g/ans/ls-CODE` in the Christmas Firebase database. No sign-in, and nothing outside that room is touched. The family's `play/host.html?newgame` clears open rooms too.
- `phone.js`, `phone.css`: the phone. The phone half of the rules is under "phones" in `game.js`.
- `qr.js`: QR Code Generator by Kazuhiko Arase (MIT).
- Phones only work from the website, not from the private preview or a saved file.
