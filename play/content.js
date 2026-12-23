// Game night content. Edit freely: questions, prompts, puzzles, timings.
// "answer" is the position of the right option, counting from 0.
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

  tapRace: { seconds: 15 },

  mostLikely: {
    seconds: 20,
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

  trivia: {
    seconds: 20,
    questions: [
      { q: 'In Japan, what’s a hugely popular Christmas Eve dinner?', options: ['Sushi', 'KFC fried chicken', 'Ramen', 'Roast turkey'], answer: 1 },
      { q: 'What fruit tops a classic Japanese Christmas cake?', options: ['Mango', 'Cherries', 'Strawberries', 'Oranges'], answer: 2 },
      { q: 'Which stop on our tour gave us Noche Buena?', options: ['Bethlehem', 'Seville', 'Kyoto', 'Pampanga'], answer: 1 },
      { q: 'In which town was Jesus born?', options: ['Nazareth', 'Jerusalem', 'Bethlehem', 'Jericho'], answer: 2 },
      { q: 'Which angel told Mary she would have a son?', options: ['Michael', 'Gabriel', 'Raphael', 'Uriel'], answer: 1 },
      { q: 'What gifts did the wise men bring?', options: ['Gold, silver, bronze', 'Bread, wine, oil', 'Gold, frankincense, myrrh', 'Lambs, doves, wool'], answer: 2 },
      { q: 'What do you call the Filipino star-shaped Christmas lantern?', options: ['Parol', 'Belen', 'Puto', 'Sabit'], answer: 0 },
      { q: 'Takoyaki balls have what inside?', options: ['Shrimp', 'Octopus', 'Cheese', 'Pork'], answer: 1 },
      { q: 'What was General Santos City called before?', options: ['Dadiangas', 'Koronadal', 'Polomolok', 'Marbel'], answer: 0 },
      { q: 'Which king tried to find baby Jesus?', options: ['Solomon', 'David', 'Herod', 'Saul'], answer: 2 }
    ]
  },

  emoji: {
    seconds: 20,
    puzzles: [
      { emoji: '🏠👦😱', options: ['Home Alone', 'The Grinch', 'Elf', 'Jingle All the Way'], answer: 0 },
      { emoji: '🤫🌃', options: ['Joy to the World', 'Silent Night', 'O Holy Night', 'Last Christmas'], answer: 1 },
      { emoji: '💚😠🎄', options: ['Frosty the Snowman', 'Elf', 'The Grinch', 'Shrek'], answer: 2 },
      { emoji: '🦌🔴👃', options: ['Rudolph the Red-Nosed Reindeer', 'Jingle Bells', 'Deck the Halls', 'Here Comes Santa Claus'], answer: 0 },
      { emoji: '🚂🎅❄️', options: ['Frozen', 'The Polar Express', 'Arthur Christmas', 'Klaus'], answer: 1 },
      { emoji: '👑👑👑⭐', options: ['O Little Town of Bethlehem', 'Away in a Manger', 'Hark! The Herald Angels Sing', 'We Three Kings'], answer: 3 }
    ]
  },

  guessWho: {
    writeSeconds: 75,
    guessSeconds: 20,
    show: 6, // how many answers to reveal per prompt
    prompts: [
      'What’s the best Christmas gift you ever got?',
      'What’s one thing nobody here knows about you?'
    ]
  }
};
