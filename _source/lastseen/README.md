# Last Seen In…

A family travel mystery, playable on the projector or on one phone. Ten bird thieves, 198 countries, one trail to follow. `lastseen/index.html` is one self-contained file. It uses no Firebase and never touches the game night scores; an open case is saved in that browser only.

- `places.js`: the places with their own written clues. Add a country here to replace its basic clues. `family` holds clues from your own trips.
- `world.js`: every country and the facts its basic clues are made from (mledoze/countries, ODbL 1.0; GeoNames, CC BY 4.0).
- `birds.js`: the suspects. `scenes.js`: the posters. `game.js`: the rules, with stops, hours and difficulty at the top.
- After any change: `cd _source && node build-lastseen.mjs`. It writes only `lastseen/index.html`.
