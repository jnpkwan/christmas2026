// Game night content. Edit freely: questions, prompts, puzzles, timings.
window.GAME = {
  // true: answers, votes and drawings show on the big screen the moment they're sent.
  // false: only the avatar pops in, and the answer waits for the reveal. The host can also flip this on the night.
  showLive: false,

  // The screen that greets everyone before the lobby. One line shows at a time.
  welcome: {
    title: 'Christmas 2026',
    hello: 'Welcome, everyone! Merry Christmas!',
    seconds: 9, // how long each line stays
    lines: [
      'Charge your phones. You’ll need them.',
      'Six games. One champion. Zero mercy.',
      'Family first. Except during games.',
      'Someone here is an undercover elf.',
      'Stretch your thumbs. Santa’s fast.',
      'Be nice. The naughty votes are coming.',
      'Eat now. Compete later.'
    ]
  },

  categories: {
    seconds: 30,
    points: 300, // for an answer nobody else gave
    // Each category has its own letter, picked for its obvious answers so people clash.
    prompts: [
      { letter: 'H', prompt: 'Something you’d find at Noche Buena' },
      { letter: 'A', prompt: 'A Filipino food' },
      { letter: 'S', prompt: 'Something on a Christmas tree' },
      { letter: 'P', prompt: 'Something you’d pack for a trip' },
      { letter: 'T', prompt: 'Something you’d see in Japan' },
      { letter: 'J', prompt: 'A Bible character' },
      { letter: 'C', prompt: 'An animal' },
      { letter: 'K', prompt: 'Something in the kitchen' },
      { letter: 'B', prompt: 'A place in the Philippines' },
      { letter: 'M', prompt: 'A fruit or vegetable' },
      { letter: 'B', prompt: 'Something at a birthday party' },
      { letter: 'F', prompt: 'Something that flies' },
      { letter: 'C', prompt: 'Something sweet' },
      { letter: 'G', prompt: 'Something in a garden' },
      { letter: 'R', prompt: 'A place' }
    ]
  },

  // Whack-a-Santa on the phone, a race on the big screen.
  // What first, second and third win. People who share a place split the prizes for the places they take up.
  prizes: { sign: '₱', places: [1500, 1000, 500] },

  tapRace: {
    seconds: 30, points: 1000,
    penalty: 2,         // whacks lost for hitting a Santa with no hat
    tieSeconds: 20,     // the tiebreaker, on the last level below
    // hats = Santas worth whacking that are up at once, bare = Santas with no hat, upMs = how long a Santa stays
    levels: [
      { name: 'Easy', across: 3, hats: 2, bare: 0, upMs: 1100, rule: 'Whack every Santa you see.' },
      { name: 'Medium', across: 3, hats: 2, bare: 1, upMs: 1100, rule: 'Only whack Santas with a hat. No hat? You lose 2!' },
      // fakes = when a Santa pops up in a hat and then whips it off, as a share of the race. Everyone gets the same ones.
      { name: 'Hard', across: 4, hats: 2, bare: 2, upMs: 700, fakes: [.5, .58, .66, .73, .79, .85, .9, .95], rule: 'No hat? You lose 2! Watch out: some Santas take off their hats.' }
    ]
  }, // points for the winner; everyone else gets a share by Santas whacked

  // The only team game. One sleigh per team; only one person can move it at a time.
  relay: {
    points: [500, 400, 300, 200, 100], // for everyone on the team that finishes 1st, 2nd, 3rd…
    // Everyone picks a team on their phone. Whoever hasn't when the race starts joins the smallest one. Empty teams don't race.
    teams: [
      { name: 'Team 1', color: '#94283A' },
      { name: 'Team 2', color: '#C48A4A' },
      { name: 'Team 3', color: '#2E4A3A' },
      { name: 'Team 4', color: '#E3D8C3' },
      { name: 'Team 5', color: '#5A3E3A' }
    ],
    passAfter: 30, // seconds on one challenge before a teammate can pass the baton for a runner who's gone missing
    // Three races. Each has the same twelve challenges, harder every time, with its own words and puzzles. need = how many it takes.
    // Every team gets the same race. words: each team gets a different one, and every entry in a list has the same length.
    skipAfter: 25, // seconds on one puzzle before "Skip" shows up
    skipCosts: 5, // seconds the runner waits after skipping
    levels: [
      {
        name: 'Easy',
        maxSeconds: 360,
        rule: 'Short words, small puzzles.',
        legs: [
          { do: 'whack', need: 10, bare: 0, upMs: 1300, icon: '🎅', say: 'Whack 10 Santas' },
          { do: 'word', need: 4, list: 0, icon: '🔤', say: 'Unscramble the word' },
          { do: 'tree', need: 5, icon: '🎄', say: 'Fix the tree' },
          { do: 'odd', need: 3, set: 0, across: 4, down: 4, icon: '👀', say: 'Spot the odd one out' },
          { do: 'gifts', need: 4, icon: '🎁', say: 'Line up the gifts' },
          { do: 'maze', need: 12, size: 5, icon: '🌀', say: 'Get through the maze' },
          { do: 'lights', need: 4, icon: '💡', say: 'Connect the lights' },
          { do: 'pairs', need: 3, icon: '🃏', say: 'Match the pairs' },
          { do: 'word', need: 5, list: 1, icon: '🔠', say: 'Unscramble a longer word' },
          { do: 'jigsaw', need: 6, across: 2, scene: 0, icon: '🧩', say: 'Solve the puzzle' },
          { do: 'word', need: 4, list: 2, icon: '🎵', say: 'Put the song in order' },
          { do: 'order', need: 8, icon: '🏁', say: 'Pop the ornaments in order' }
        ],
        words: [
          ['TREE', 'GIFT', 'BELL', 'SLED', 'SNOW', 'NOEL', 'TOYS'],
          ['HOLLY', 'CANDY', 'MERRY', 'ELVES', 'PARTY', 'SCARF', 'CHEER'],
          ['JOY TO THE WORLD', 'AWAY IN A MANGER', 'WHAT CHILD IS THIS', 'UP ON THE HOUSETOP', 'ANG PASKO AY SUMAPIT']
        ]
      },
      {
        name: 'Medium',
        maxSeconds: 480,
        rule: 'Longer words, bigger puzzles. Santas with no hat are back!',
        legs: [
          { do: 'whack', need: 14, bare: 1, upMs: 1100, icon: '🎅', say: 'Whack 14 Santas' },
          { do: 'word', need: 5, list: 0, icon: '🔤', say: 'Unscramble the word' },
          { do: 'tree', need: 7, icon: '🎄', say: 'Fix the tree' },
          { do: 'odd', need: 4, set: 1, across: 4, down: 5, icon: '👀', say: 'Spot the odd one out' },
          { do: 'gifts', need: 5, icon: '🎁', say: 'Line up the gifts' },
          { do: 'maze', need: 12, size: 7, icon: '🌀', say: 'Get through the maze' },
          { do: 'lights', need: 6, icon: '💡', say: 'Connect the lights' },
          { do: 'pairs', need: 4, icon: '🃏', say: 'Match the pairs' },
          { do: 'word', need: 6, list: 1, icon: '🔠', say: 'Unscramble a longer word' },
          { do: 'jigsaw', need: 9, across: 3, scene: 1, icon: '🧩', say: 'Solve the puzzle' },
          { do: 'word', need: 6, list: 2, icon: '🎵', say: 'Put the song in order' },
          { do: 'order', need: 12, icon: '🏁', say: 'Pop the ornaments in order' }
        ],
        words: [
          ['SANTA', 'JOLLY', 'COCOA', 'FEAST', 'STARS', 'LIGHT', 'CAROL'],
          ['SLEIGH', 'CANDLE', 'TINSEL', 'WINTER', 'FROSTY', 'RIBBON', 'WREATH'],
          ['WE WISH YOU A MERRY CHRISTMAS', 'JINGLE BELLS JINGLE ALL THE WAY', 'ON THE FIRST DAY OF CHRISTMAS', 'DASHING THROUGH THE SNOW IN A', 'O COME ALL YE FAITHFUL JOYFUL']
        ]
      },
      {
        name: 'Hard',
        maxSeconds: 600,
        rule: 'The longest words and the biggest maze.',
        legs: [
          { do: 'whack', need: 18, bare: 2, upMs: 850, icon: '🎅', say: 'Whack 18 Santas' },
          { do: 'word', need: 7, list: 0, icon: '🔤', say: 'Unscramble the word' },
          { do: 'tree', need: 9, icon: '🎄', say: 'Fix the tree' },
          { do: 'odd', need: 5, set: 2, across: 5, down: 6, icon: '👀', say: 'Spot the odd one out' },
          { do: 'gifts', need: 6, icon: '🎁', say: 'Line up the gifts' },
          { do: 'maze', need: 12, size: 9, icon: '🌀', say: 'Get through the maze' },
          { do: 'lights', need: 8, icon: '💡', say: 'Connect the lights' },
          { do: 'pairs', need: 6, icon: '🃏', say: 'Match the pairs' },
          { do: 'word', need: 8, list: 1, icon: '🔠', say: 'Unscramble a longer word' },
          { do: 'jigsaw', need: 12, across: 3, scene: 2, icon: '🧩', say: 'Solve the puzzle' },
          { do: 'word', need: 7, list: 2, icon: '🎵', say: 'Put the song in order' },
          { do: 'order', need: 16, icon: '🏁', say: 'Pop the ornaments in order' }
        ],
        words: [
          ['RUDOLPH', 'SNOWMAN', 'CHIMNEY', 'COOKIES', 'HOLIDAY', 'LANTERN', 'PRESENT'],
          ['REINDEER', 'STOCKING', 'ORNAMENT', 'GREETING', 'MIDNIGHT', 'SNOWBALL', 'DECEMBER'],
          ['SILENT NIGHT HOLY NIGHT ALL IS CALM', 'DECK THE HALLS WITH BOUGHS OF HOLLY', 'OH WHAT FUN IT IS TO RIDE', 'THE FIRST NOEL THE ANGELS DID SAY', 'O LITTLE TOWN OF BETHLEHEM HOW STILL']
        ]
      }
    ]
  },

  mostLikely: {
    seconds: 30,
    points: 300, // for picking the same person as most people
    prompts: [
      'Who’s most likely to fall asleep before midnight?',
      'Who’s most likely to cry during a Christmas movie?',
      'Who’s most likely to give the best hugs?',
      'Who’s most likely to drop everything to help you?',
      'Who’s most likely to say “on the way” while still in the shower?',
      'Who’s most likely to remember everyone’s birthday?',
      'Who’s most likely to pray for everyone by name?',
      'Who’s most likely to laugh at their own joke before finishing it?',
      'Who’s most likely to give you the last piece of lechon?',
      'Who’s most likely to ask for the Wi-Fi password first?',
      'Who’s most likely to make a guest feel at home?',
      'Who’s most likely to sing karaoke until the neighbors complain?',
      'Who’s most likely to keep the family together?',
      'Who’s most likely to wrap leftovers to take home before dinner is over?',
      'Who’s most likely to make you laugh on your worst day?'
    ]
  },

  // Checking It Twice: remember the pictures. Miss one and you're out.
  list: {
    start: 3,       // pictures in the first list. Each new list has one more
    longest: 12,    // whoever is left after a list this long shares the win
    lookEach: 1.5,  // seconds on the big screen per picture, for the first list
    lookStep: .1,   // and this much less per picture each time the list grows
    lookLeast: .8,  // but never less than this
    answerBase: 8, answerEach: 1.5, // seconds to tap it back: 8, plus 1.5 for each picture
    points: 100,    // for every list you get right while you're in
    lastPoints: 500 // for the last one standing
  },

  spy: {
    rounds: 15, // stop whenever you like with End game
    drawSeconds: 60,
    voteSeconds: 60,  // add more during the game with the +30 s button
    secretSeconds: 30, // to look at your word and find out if you’re the spy
    catchPoints: 500,  // for each person who votes for the spy
    escapePoints: 500, // for a spy who isn't the top vote
    twoElvesFrom: 6,   // players needed before the host can pick Two elves
    // Two things that look alike when drawn. Everyone gets one, the spy gets the other. Picked at random.
    words: [
      ['Christmas tree', 'Mount Fuji'],
      ['Parol', 'Snowflake'],
      ['Snowman', 'Teddy bear'],
      ['Candy cane', 'Umbrella'],
      ['Reindeer', 'Cow'],
      ['Onigiri', 'Christmas bell'],
      ['Lechon', 'Crocodile'],
      ['Candle', 'Rocket'],
      ['Gift box', 'Bento box'],
      ['Santa Claus', 'Wise man'],
      ['Angel', 'Butterfly'],
      ['Jeepney', 'Fire truck'],
      ['Bibingka', 'Pizza'],
      ['Christmas stocking', 'Rain boot'],
      ['Halo-halo', 'Ice cream sundae']
    ]
  },

  // Only for pretend players. Everyone else takes a selfie.
  avatars: ['🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐨', '🐷', '🐙', '🦄', '🐧', '🦉', '🦖', '🐳', '🦋', '🐝', '🐢', '🐬', '🐮', '🐞', '🐱', '🐶', '🐔', '🦀', '🍣', '🍙', '🍡', '🍓', '🍤', '🎅', '🤶', '🤖', '👻', '🚀']
};

// Restarted every phone: 25 Dec, 12:47 AM
window.RESTART = 1;
