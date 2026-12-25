// Crew game content. Edit freely: prompts, words, timings, number of rounds.
// b = Bisaya, t = Tagalog. Both show on screen, the Bisaya first and bigger.
window.GAME = {
  // The restaurant. Shows on the welcome screen, the lobby and the phones. sign = the short name over the door in the welcome picture.
  place: { name: 'Bayfront Noodle House', sign: 'BAYFRONT' },

  // true: votes and drawings show on the big screen the moment they're sent. false: they wait for the reveal.
  showLive: false,

  // The screen that greets everyone before the lobby. One line shows at a time.
  welcome: {
    title: 'Bayfront Noodle House',
    hello: 'Malipayong Pasko! Maligayang Pasko!',
    seconds: 9, // how long each line stays
    lines: [
      'I-charge na ang phone. Kinahanglan na nimo unya.',
      'Tulo ka games. Usa ra ka champion.',
      'Walay order karon. Dula lang ta!',
      'Naa’y impostor sa crew. May impostor dito!',
      'Service crew, kitchen, cashier: kinsa’y best?',
      'I-stretch ang tudlo. Paspas kaayo si Santa.',
      'Kaon sa ta, unya dula. Kain muna, saka laro.'
    ]
  },

  // The line under each game's name.
  intros: {
    tap: { t: 'Hampasin si Santa sa phone mo! Mas marami, mas mabilis ang takbo mo sa big screen.', b: 'Hapaka si Santa sa imong phone! Mas daghan, mas paspas ka sa big screen.' },
    mlt: { t: 'Pumili ng pangalan sa phone. Kapag pareho kayo ng karamihan, may points ka!', b: 'Pili og ngalan sa phone. Kung pareho mo sa kadaghanan, naa kay points!' },
    spy: { t: 'Pareho ang word ng lahat, maliban sa impostor. Mag-drawing, tapos hulihin siya!', b: 'Pareho og word ang tanan, gawas sa impostor. Drawing, unya dakpa siya!' },
    spy2: { t: 'Pareho ang word ng lahat, maliban sa dalawang impostor. Mag-drawing, tapos hulihin sila!', b: 'Pareho og word ang tanan, gawas sa duha ka impostor. Drawing, unya dakpa sila!' }
  },

  // Whack-a-Santa on the phone, a race on the big screen.
  tapRace: {
    // One entry per round: 0 = Easy, 1 = Medium, 2 = Hard. Add or remove entries to change the number of rounds.
    rounds: [0, 1, 2],
    seconds: 30,
    points: 1000,       // for the winner of each round; everyone else gets a share by Santas whacked
    penalty: 2,         // whacks lost for hitting a Santa with no hat
    tieSeconds: 20,     // the tiebreaker, on the last round's level
    // hats = Santas worth whacking that are up at once, bare = Santas with no hat, upMs = how long a Santa stays
    levels: [
      { name: 'Easy', across: 3, hats: 2, bare: 0, upMs: 1100, rule: { t: 'Hampasin lahat ng Santa!', b: 'Hapaka tanang Santa!' } },
      { name: 'Medium', across: 3, hats: 2, bare: 1, upMs: 1100, rule: { t: 'Yung may sumbrero lang. Walang sumbrero? Bawas 2!', b: 'Kadto lang naay kalo. Walay kalo? Kuhaan og 2!' } },
      // fakes = when a Santa pops up in a hat and then whips it off, as a share of the race. Everyone gets the same ones.
      { name: 'Hard', across: 4, hats: 2, bare: 2, upMs: 700, fakes: [.5, .58, .66, .73, .79, .85, .9, .95], rule: { t: 'Walang sumbrero? Bawas 2! Ingat, may nagtatanggal ng sumbrero.', b: 'Walay kalo? Kuhaan og 2! Bantay, naay motangtang sa kalo.' } }
    ]
  },

  mostLikely: {
    rounds: 10, // plays this many prompts, from the top
    seconds: 30,
    points: 300, // for picking the same person as most people
    prompts: [
      { t: 'Sino’ng malamang na mag-text ng “on the way na” pero naliligo pa lang?', b: 'Kinsa’y mo-text og “on the way na” pero naligo pa diay?' },
      { t: 'Sino’ng malamang na “titikim lang” ng sabaw pero ubos ang isang bowl?', b: 'Kinsa’y “motilaw lang” sa sabaw pero mahurot ang usa ka bowl?' },
      { t: 'Sino’ng pinakamalakas humigop ng sabaw?', b: 'Kinsa’y pinakakusog mohigop og sabaw?' },
      { t: 'Sino’ng malamang na kumanta sa kusina na parang may concert?', b: 'Kinsa’y mokanta sa kusina nga murag naay concert?' },
      { t: 'Sino’ng unang tutulong kapag tambak na ang hugasin?', b: 'Kinsa’y unang motabang kung daghan na kaayo’g hugasan?' },
      { t: 'Sino’ng kayang umubos ng limang siopao sa isang upuan?', b: 'Kinsa’y makahurot og lima ka siopao sa usa ka lingkuran?' },
      { t: 'Sino’ng malamang na mag-serve ng mami na walang noodles?', b: 'Kinsa’y mo-serve og mami nga walay noodles?' },
      { t: 'Sino’ng malamang na manlibre sa buong crew pagka-sweldo?', b: 'Kinsa’y manlibre sa tibuok crew inig sweldo?' },
      { t: 'Sino’ng malamang na magkaroon ng sariling noodle house balang araw?', b: 'Kinsa’y makabaton og kaugalingong noodle house puhon?' },
      { t: 'Sino’ng kayang magpatawa sa ’yo kahit pagod na pagod ka na?', b: 'Kinsa’y makapakatawa nimo bisan kapoy na kaayo ka?' }
    ]
  },

  spy: {
    rounds: 10, // stop whenever you like with End game
    drawSeconds: 60,
    voteSeconds: 60,   // add more during the game with the +30 s button
    catchPoints: 300,  // for each person who votes for the impostor
    escapePoints: 500, // for an impostor who isn't the top vote
    twoElvesFrom: 6,   // players needed before the host can pick 2 impostors
    mustPlay: ['Siopao'], // the first word of a pair that has to come up; it lands in one of the first 4 rounds
    // Two things that look alike when drawn. Everyone gets one, the impostor gets the other. Picked at random, no repeats.
    words: [
      ['Frying pan', 'Ping-pong paddle'],
      ['Kaldero', 'Drum'],
      ['Luwag (Sandok)', 'Microphone'],
      ['Tinidor', 'Sudlay (Suklay)'],
      ['Chopsticks', 'Drumsticks'],
      ['Siomai', 'Cupcake'],
      ['Mami', 'Halo-halo'],
      ['Meatball', 'Basketball'],
      ['Siopao', 'Sibuyas'],
      ['Sunny side up', 'Sombrero'],
      ['Dumpling', 'Half moon'],
      ['Lumpia', 'Hotdog'],
      ['Pancit', 'Bird’s nest'],
      ['Parol', 'Starfish'],
      ['Christmas tree', 'Mayon Volcano']
    ]
  },

  // Only for pretend players. Everyone else takes a selfie.
  avatars: ['🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐻', '🐨', '🐷', '🐙', '🦄', '🐧', '🦉', '🦖', '🐳', '🦋', '🐝', '🐢', '🐬']
};
