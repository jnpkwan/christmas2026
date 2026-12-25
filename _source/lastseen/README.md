# Last Seen In…

A family travel mystery, playable on the projector or on one phone. Ten bird thieves, 198 countries, one trail to follow. `lastseen/index.html` is one self-contained file. It never touches the game night scores, and an open case is saved in that browser only.

- `places.js`: the places with their own written clues. Add a country here to replace its basic clues. `family` holds clues from your own trips.
- `world.js`: every country and the facts its basic clues are made from (mledoze/countries, ODbL 1.0; GeoNames, CC BY 4.0).
- `birds.js`: the suspects. `scenes.js`: the posters. `game.js`: the rules, with stops, hours and difficulty at the top.
- After any change: `cd _source && node build-lastseen.mjs`. It writes only `lastseen/`.

## Phones

Optional. **Each on our own phone**: the device you start on is the lead detective's, and the others scan its code. **Big screen and phones**: the projector shows a QR code for `lastseen/phone.html`, and the first to join leads, running the whole game from their phone. Everyone gets gadgets (Navigator, Informant, Profiler, Timekeeper) that move on at every city; up to four people split them, more than four share.

- `net.js`: each game uses its own room at `g/ans/ls-CODE` in the Christmas Firebase database. No sign-in, and nothing outside that room is touched. The family's `play/host.html?newgame` clears open rooms too.
- `phone.js`, `phone.css`: the phone. The phone half of the rules is under "phones" in `game.js`.
- `qr.js`: QR Code Generator by Kazuhiko Arase (MIT).
- Phones only work from the website, not from the private preview or a saved file.

## Characters, countries and roles

- `cast.js`: the twelve witnesses, with their costumes, moods, voices and lines. Add one by copying an entry.
- `worlds.js`: what each country feels like (colors, pattern, greeting, what is in the air, who goes past, music). The 24 written places have their own; the rest follow their landscape.
- Roles are kept in `G.roles` in `game.js`. A role nobody was given moves round the team.
- `chaos.js`: the emergencies (jammed gate, fake postcard, ticking hatbox, spilled passports) and the standoff clock. Seconds for easy, medium and hard are in `EVENTS` and `STANDOFF`; the hours won and lost are `PRIZE`, `PRICE` and `SLIP` in `game.js`.
