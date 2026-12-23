// Game night content. Edit freely: questions, prompts, puzzles, timings.
window.GAME = {
  teams: [
    { id: 't1', name: 'Team 1', emoji: '🦌', members: ['Bingbing', 'Kathy', 'Toto', 'Me’an'] },
    { id: 't2', name: 'Team 2', emoji: '⛄', members: ['Johann', 'Bren', 'Bop', 'Joelle'] },
    { id: 't3', name: 'Team 3', emoji: '🎁', members: ['Maw', 'Kitan', 'Oshie', 'Yzzie'] },
    { id: 't4', name: 'Team 4', emoji: '🍪', members: ['Joseph', 'Paula', 'Paul', 'Lucas'] },
    { id: 't5', name: 'Team 5', emoji: '🔔', members: ['Nida', 'Tata', 'Mai Mai', 'Let Let', 'Micah'] },
    { id: 'judges', name: 'The Judges', emoji: '👑', members: ['Lolo', 'Benjo', 'Keila'] }
  ],

  categories: {
    seconds: 45,
    points: 500, // for an answer nobody else gave
    letters: 'ABCDEFGHIKLMNOPRSTW', // the screen picks one at random for each category
    prompts: [
      'Something you’d find at Noche Buena',
      'A Filipino food',
      'Something on a Christmas tree',
      'A Christmas gift',
      'A movie',
      'A Bible character',
      'An animal',
      'Something in the kitchen'
    ]
  },

  // Whack-a-mole on the phone, a race on the big screen.
  tapRace: { rounds: 2, seconds: 30, points: 1000 }, // points for the winner; everyone else gets a share by moles whacked

  mostLikely: {
    seconds: 20,
    points: 200, // for voting with the crowd
    prompts: [
      'Who’s most likely to fall asleep before midnight?',
      'Who’s most likely to cry during a Christmas movie?',
      'Who’s most likely to go back for thirds tonight?',
      'Who’s most likely to be late to their own party?',
      'Who’s most likely to take 100 selfies tonight?',
      'Who’s most likely to become famous?',
      'Who’s most likely to be first on the dance floor?'
    ]
  },

  spy: {
    rounds: 4,
    drawSeconds: 60,
    voteSeconds: 60,
    catchPoints: 500,  // for each person who votes for the spy
    escapePoints: 1000, // for a spy who isn't the top vote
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
      ['Santa Claus', 'Wise man']
    ]
  },

  // Everyone picks one when they join. It races for them on the big screen.
  avatars: ['🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐨', '🐷', '🐙', '🦄', '🐧', '🦉', '🦖', '🐳', '🦋', '🐝', '🐢', '🦩', '🦥', '🦦', '🐱', '🐶', '🐔', '🦀', '🍣', '🍙', '🍡', '🍓', '🍤', '🎅', '🤶', '🤖', '👻', '🚀']
};
