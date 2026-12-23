// Game night content. Edit freely: questions, prompts, puzzles, timings.
window.GAME = {
  // true: answers, votes and drawings show on the big screen the moment they're sent.
  // false: only the avatar pops in, and the answer waits for the reveal. The host can also flip this on the night.
  showLive: false,

  categories: {
    seconds: 45,
    points: 300, // for an answer nobody else gave
    // Each category has its own letter, picked for its obvious answers so people clash.
    prompts: [
      { letter: 'H', prompt: 'Something you’d find at Noche Buena' },
      { letter: 'A', prompt: 'A Filipino food' },
      { letter: 'S', prompt: 'Something on a Christmas tree' },
      { letter: 'P', prompt: 'A Christmas gift' },
      { letter: 'T', prompt: 'A movie' },
      { letter: 'J', prompt: 'A Bible character' },
      { letter: 'C', prompt: 'An animal' },
      { letter: 'K', prompt: 'Something in the kitchen' },
      { letter: 'B', prompt: 'A place in the Philippines' },
      { letter: 'M', prompt: 'A fruit or vegetable' },
      { letter: 'B', prompt: 'A singer or a band' },
      { letter: 'W', prompt: 'Something in a handbag' },
      { letter: 'N', prompt: 'A brand everyone knows' },
      { letter: 'D', prompt: 'A job' },
      { letter: 'S', prompt: 'Something you’d bring to the beach' }
    ]
  },

  // Whack-a-mole on the phone, a race on the big screen.
  tapRace: {
    seconds: 30, points: 1000,
    penalty: 2,         // whacks lost for hitting a mole with no hat
    tieSeconds: 20,     // the tiebreaker, on the last level below
    // hats = moles worth whacking that are up at once, bare = moles with no hat, upMs = how long a mole stays
    levels: [
      { name: 'Easy', across: 3, hats: 2, bare: 0, upMs: 1100, rule: 'Whack every mole you see.' },
      { name: 'Medium', across: 3, hats: 2, bare: 1, upMs: 1100, rule: 'Only whack moles with a hat. No hat? You lose 2!' },
      { name: 'Hard', across: 4, hats: 2, bare: 2, upMs: 700, rule: 'More holes, faster moles. No hat? You lose 2!' }
    ]
  }, // points for the winner; everyone else gets a share by moles whacked

  // The only team game. One sleigh per team; only one person can move it at a time.
  relay: {
    points: [500, 400, 300, 200, 100], // for everyone on the team that finishes 1st, 2nd, 3rd…
    maxSeconds: 240,
    // Names are matched to what people typed, even with small spelling mistakes. Anyone can switch on their phone before the start.
    teams: [
      { name: 'Team 1', color: '#94283A', who: ['Bingbing', 'Kathy', 'Toto', 'Me’an'] },
      { name: 'Team 2', color: '#C48A4A', who: ['Johann', 'Bren', 'Bop', 'Joelle'] },
      { name: 'Team 3', color: '#2E4A3A', who: ['Maw', 'Kitan', 'Oshie', 'Yzzie', 'Benjo'] },
      { name: 'Team 4', color: '#E3D8C3', who: ['Joseph', 'Paula', 'Paul', 'Lucas', 'Keila'] },
      { name: 'Team 5', color: '#5A3E3A', who: ['Nida', 'Tata', 'Mai Mai', 'Let Let', 'Micah'] }
    ],
    sitOut: ['Lolo'],
    // Five legs. need = how many it takes (79 at most).
    legs: [
      { do: 'whack', need: 10, icon: '🔨', say: 'Whack 10 moles' },
      { do: 'mash', need: 40, icon: '👆', say: 'Tap 40 times' },
      { do: 'word', need: 5, icon: '🔤', say: 'Unscramble the word' },
      { do: 'order', need: 8, icon: '🎄', say: 'Pop the ornaments in order' },
      { do: 'mash', need: 60, icon: '🏁', say: 'Mad tap to the finish' }
    ],
    words: ['HOLLY', 'GIFTS', 'CANDY', 'BELLS', 'MERRY', 'ELVES', 'SNOWY'] // five letters each
  },

  mostLikely: {
    seconds: 30,
    points: 300, // for naming the same person as the crowd
    prompts: [
      'Who’s most likely to fall asleep before midnight?',
      'Who’s most likely to cry during a Christmas movie?',
      'Who’s most likely to give the best hugs?',
      'Who’s most likely to go back for thirds tonight?',
      'Who’s most likely to drop everything to help you?',
      'Who’s most likely to say “on the way” while still in the shower?',
      'Who’s most likely to remember everyone’s birthday?',
      'Who’s most likely to take 100 selfies tonight?',
      'Who’s most likely to pray for everyone by name?',
      'Who’s most likely to laugh at their own joke before finishing it?',
      'Who’s most likely to give you the last piece of lechon?',
      'Who’s most likely to ask for the Wi-Fi password first?',
      'Who’s most likely to make a guest feel at home?',
      'Who’s most likely to sing karaoke until the neighbors complain?',
      'Who’s most likely to keep the family together?',
      'Who’s most likely to wrap leftovers to take home before dinner is over?',
      'Who’s most likely to be late to their own party?',
      'Who’s most likely to become famous?',
      'Who’s most likely to be first on the dance floor?',
      'Who’s most likely to make you laugh on your worst day?'
    ]
  },

  spy: {
    rounds: 15, // stop whenever you like with End game
    drawSeconds: 60,
    voteSeconds: 90,  // add more during the game with the +30 s button
    secretSeconds: 30, // to look at your word and find out if you’re the spy
    catchPoints: 500,  // for each person who votes for the spy
    escapePoints: 500, // for a spy who isn't the top vote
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

  // Everyone picks one when they join. It races for them on the big screen.
  avatars: ['🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐨', '🐷', '🐙', '🦄', '🐧', '🦉', '🦖', '🐳', '🦋', '🐝', '🐢', '🦩', '🦥', '🦦', '🐱', '🐶', '🐔', '🦀', '🍣', '🍙', '🍡', '🍓', '🍤', '🎅', '🤶', '🤖', '👻', '🚀']
};
