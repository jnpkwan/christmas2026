// The two Santas in Santa Smash, for the phones and the projector.
// A big red hat means whack. No hat: bald, cross, and nothing red at all, so the two never look alike.
const HAT = '<path d="M14 40C18 14 46 -4 84 10c-9 5-6 17 2 30z" fill="#D8203A"/><rect x="8" y="34" width="84" height="16" rx="8" fill="#fff"/><circle cx="86" cy="13" r="11" fill="#fff"/>';
const BALD = '<path d="M27 30Q34 17 47 15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M26 46l18 7M74 46l-18 7" stroke="#6B5A4E" stroke-width="6" stroke-linecap="round"/>';
export const santa = (hat) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M17 104V42a33 ${hat ? 33 : 36} 0 0 1 66 0v62z" fill="#F2BF9B"/><path d="M12 58q11 9 26 5q12-5 24 0q15 4 26-5v46H12z" fill="#fff"/><path d="M12 72q8 16 18 8q10 14 20 5q10 9 20-5q10 8 18-8v32H12z" fill="#DDE3E6"/><circle cx="37" cy="57" r="5" fill="#2A211D"/><circle cx="63" cy="57" r="5" fill="#2A211D"/><circle cx="50" cy="64" r="7" fill="#E58F7B"/><path d="${hat ? 'M41 78q9 9 18 0' : 'M41 83q9 -8 18 0'}" fill="none" stroke="#6B3A32" stroke-width="4" stroke-linecap="round"/>${hat ? HAT : BALD}</svg>`;
// The hat on its own, for the moment a Santa whips it off.
export const flyingHat = `<svg class="off" viewBox="0 0 100 100" aria-hidden="true">${HAT}</svg>`;
