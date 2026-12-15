// Visuals for the explainer shots: setting (template in cards.mjs), characters and big text.
// Characters stand on the ground line (y 900); bigX moves the big text left when characters are present.
const SC = 0.7; // character scale (drawn 300x520 -> 210x364)
const S = 'cast-scholar.png', M = 'cast-merchant.png', G = 'cast-girl.png';
const c = (img, x) => ({ img, x, s: SC });

export const CARDS = {
  s004: { tpl: 'hall', chars: [c(S, 1450)], big: { text: '1922', size: 260 } },
  s005: { tpl: 'desert', chars: [c(M, 1380), c(G, 1620)], big: { text: '?', size: 420 } },
  s006: { tpl: 'hall', chars: [c(S, 1500)], big: { text: '?', size: 420 } },
  s007: { tpl: 'market', chars: [c(M, 1330), c(S, 1600)], big: { text: '?', size: 420 } },
  s008: { tpl: 'desert', chars: [c(S, 1450)] },
  s010: { tpl: 'walls', chars: [c(S, 1520)], big: { text: 'THE FRONTIER', size: 120 }, bigX: 0.22 },
  s015: { tpl: 'hall', chars: [c(M, 1450)], big: { text: 'BEY', size: 260 } },
  s017: { tpl: 'desert', chars: [c(S, 1450)], big: { text: 'OSMAN', size: 220 } },
  s018: { tpl: 'library', chars: [c(S, 960)] },
  s019: { tpl: 'library', chars: [c(M, 960)] },
  s020: { tpl: 'desert', chars: [c(S, 1300), c(M, 1560)] },
  s022: { tpl: 'market', chars: [c(M, 1330), c(G, 1600)], big: { text: 'THE KEY', size: 200 } },
  s023: { tpl: 'gears', chars: [], big: { text: 'MACHINE', size: 220 } },
  s024: { tpl: 'desert', chars: [c(S, 1400), c(G, 1640)] },
  s025: { tpl: 'market', chars: [c(M, 1330), c(G, 1600)] },
  s026: { tpl: 'market', chars: [c(M, 1400)], big: { text: 'GREW', size: 240 } },
  s027: { tpl: 'walls', chars: [c(S, 1520)] },
  s028: { tpl: 'hall', chars: [c(S, 1450)], big: { text: '1323 – 1324', size: 200 } },
  s029: { tpl: 'library', chars: [c(S, 1350), c(G, 1620)] },
  s031: { tpl: 'desert', chars: [c(S, 1400)] },
  s032: { tpl: 'walls', chars: [], big: { text: 'BURSA', size: 240 } },
  s033: { tpl: 'market', chars: [c(M, 1330), c(G, 1600)] },
  s034: { tpl: 'desert', chars: [c(S, 1450)], big: { text: '?', size: 420 } },
  s035: { tpl: 'hall', chars: [c(M, 1400), c(G, 1640)], big: { text: '?', size: 420 } },
  s036: { tpl: 'library', chars: [c(S, 1400)] },
  s037: { tpl: 'market', chars: [c(S, 1300), c(M, 1560)], big: { text: 'ALLIANCES', size: 180 } },
  s038: { tpl: 'desert', chars: [c(M, 1350), c(G, 1600)] },
  s039: { tpl: 'market', chars: [c(S, 1200), c(M, 1450), c(G, 1680)] },
  s040: { tpl: 'fields', chars: [c(S, 1450)], big: { text: 'TIMAR', size: 240 } },
};
