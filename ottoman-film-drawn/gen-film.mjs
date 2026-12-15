// Full film (316 shots) in the drawn style. Shots 1-40 use hand-set visuals; the rest are set by keyword rules. Generates:
//   - map backdrops (Natural Earth II raster, public domain) with Ottoman shading and patches
//   - paper card backgrounds for explainer shots (big text, no map)
//   - scenes.js with word-by-word captions, map drift and drawn scholar pointing where needed
import { createRequire } from 'module';
import fs from 'fs';

const DIR = '/home/user/stickman-kino/videos/ottoman-film-drawn';
const req = createRequire('/root/.claude/skills/directing-stickman-videos/package.json');
const { createCanvas, loadImage } = req('@napi-rs/canvas');
const sharp = req('sharp');
const reqData = createRequire('/home/user/ottoman-b2-16x9/art/mapdata/package.json');
const topojson = reqData('topojson-client');
const topo = JSON.parse(fs.readFileSync(reqData.resolve('world-atlas/countries-50m.json'), 'utf8'));
const countries = topojson.feature(topo, topo.objects.countries).features;
const film = JSON.parse(fs.readFileSync(`${DIR}/film.json`, 'utf8'));
import { drawCard } from './cards.mjs';
import { CARDS } from './cards-spec.mjs';

const TIF = '/home/user/refs/ne/NE1_50M_SR_W/NE1_50M_SR_W.tif';
const PX = 30; // raster pixels per degree
const GROUND = 900;
const W = 1920, H = 1080, PAPER = '#EFE9DC', INK = '#2B2622', TERRA = 'rgba(192,122,90,0.62)';
const OTTOMAN = new Set(['Turkey', 'Greece', 'Bulgaria', 'Macedonia', 'Albania', 'Serbia', 'Bosnia and Herz.',
  'Montenegro', 'Hungary', 'Romania', 'Cyprus', 'Syria', 'Lebanon', 'Israel', 'Jordan', 'Iraq', 'Saudi Arabia',
  'Yemen', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Eritrea']);

const view = (c, lat, span) => { const ls = span * 16 / 9; return { lon0: c - ls / 2, lon1: c + ls / 2, lat0: lat - span / 2, lat1: lat + span / 2 }; };
const VIEWS = { world: view(27, 31, 54), anat: view(30, 38.5, 10), nw: view(30, 38, 10) };

// patches: [centre lon, centre lat, radius lon, radius lat]
const PATCH = {
  soguet: [30.4, 40.0, 0.6, 0.42], nicaea: [29.72, 40.43, 0.35, 0.25], bursa: [29.06, 40.19, 0.4, 0.3],
  karasi: [28.0, 39.6, 0.45, 0.3], germiyan: [29.5, 39.3, 0.45, 0.3], karaman: [33.3, 37.2, 0.5, 0.35],
  aydin: [27.8, 37.9, 0.4, 0.28], mentese: [28.0, 37.2, 0.35, 0.25],
  raid1: [28.7, 40.2, 0.3, 0.2], raid2: [29.2, 39.9, 0.3, 0.2], raid3: [30.0, 40.6, 0.3, 0.2],
};
const MARK = { constantinople: [28.98, 41.01], bursa: [29.06, 40.19], nicaea: [29.72, 40.43] };

// drawn scholar: hand at (252,174) of a 300x520 image, drawn at scale 0.6
const S = 0.6, CW = 300 * S, CH = 520 * S, HAND = [252 * S, 174 * S];
const FLIP_HAND = [(300 - 252) * S, 174 * S];

function blob(lon, lat, rx, ry, n = 16) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, j = 0.85 + ((i * 37) % 7) / 25;
    pts.push([lon + Math.cos(a) * rx * j, lat + Math.sin(a) * ry * j]);
  }
  return pts;
}
const toPx = (v, lon, lat) => [(lon - v.lon0) / (v.lon1 - v.lon0) * W, (v.lat1 - lat) / (v.lat1 - v.lat0) * H];

async function drawMap(name, v, shade, patches, marks) {
  const left = Math.round((v.lon0 + 180) * PX), top = Math.round((90 - v.lat1) * PX);
  const width = Math.round((v.lon1 - v.lon0) * PX), height = Math.round((v.lat1 - v.lat0) * PX);
  const base = await sharp(TIF, { limitInputPixels: false })
    .extract({ left, top, width, height }).resize(W, H, { fit: 'fill' }).png().toBuffer();
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  ctx.drawImage(await loadImage(base), 0, 0, W, H);
  const path = (rings) => {
    ctx.beginPath();
    for (const ring of rings) ring.forEach(([lon, lat], i) => { const [x, y] = toPx(v, lon, lat); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  };
  if (shade) {
    for (const f of countries) {
      const isOtt = shade === 'all' ? OTTOMAN.has(f.properties.name) : f.properties.name === 'Turkey';
      if (!isOtt) continue;
      const g = f.geometry;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      ctx.beginPath();
      for (const poly of polys) path(poly);
      ctx.fillStyle = TERRA; ctx.fill('evenodd');
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
  for (const p of patches) {
    const pa = PATCH[p];
    path([blob(pa[0], pa[1], pa[2], pa[3])]);
    ctx.fillStyle = 'rgba(192,122,90,0.9)'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const m of marks) {
    const [x, y] = toPx(v, ...(Array.isArray(m) ? m : MARK[m]));
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#C0392B'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  await sharp(c.toBuffer('image/png')).jpeg({ quality: 88 }).toFile(`${DIR}/${name}.jpg`);
}

// shared assets
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE9DC" stop-opacity="0"/><stop offset="1" stop-color="#EFE9DC" stop-opacity="0.92"/></linearGradient></defs><rect width="${W}" height="200" fill="url(#g)"/></svg>`)).png().toFile(`${DIR}/light-bottom.png`);
fs.writeFileSync(`${DIR}/paper.png`, await sharp({ create: { width: W, height: H, channels: 3, background: PAPER } }).png().toBuffer());
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.78"/></linearGradient></defs><rect width="${W}" height="200" fill="url(#g)"/></svg>`)).png().toFile(`${DIR}/shade-bottom.png`);

// shot specs. map: view name; shade: 'all' | 'turkey'; patch/marks: keys above;
// fig: scholar's hand touches [lon,lat] (flip: mirrored image for right-side placement);
// title: name card; card: paper background with optional big text.
const SPEC = {
  s001: { map: 'world', shade: 'all' },
  s002: { map: 'world', shade: 'all', fig: { lon: 16.37, lat: 48.21 } },
  s003: { map: 'nw', patch: ['soguet'], fig: { lon: 31.03, lat: 40.0, flip: true },
    title: { name: 'OSMAN', kicker: 'THE FOUNDER', sub: 'died around 1323 or 1324' } },
  s004: { card: true, big: { text: '1922', size: 260 } },
  s005: { card: true, big: { text: '?', size: 420 } },
  s006: { card: true, big: { text: '?', size: 420 } },
  s007: { card: true, big: { text: '?', size: 420 } },
  s008: { card: true },
  s009: { map: 'world', shade: 'all' },
  s010: { card: true, big: { text: 'THE FRONTIER', size: 150 } },
  s011: { map: 'anat', marks: ['constantinople'] },
  s012: { map: 'anat', shade: 'turkey', marks: ['constantinople'] },
  s013: { map: 'anat', shade: 'turkey' },
  s014: { map: 'anat', patch: ['karasi', 'germiyan', 'karaman', 'aydin', 'mentese'] },
  s015: { card: true, big: { text: 'BEY', size: 260 } },
  s016: { map: 'nw', patch: ['nicaea'], marks: ['nicaea'], fig: { lon: 29.72, lat: 40.43 } },
  s017: { card: true, big: { text: 'OSMAN', size: 220 } },
  s018: { card: true },
  s019: { card: true },
  s020: { card: true },
  s021: { map: 'nw', patch: ['raid1', 'raid2', 'raid3'] },
  s022: { card: true, big: { text: 'THE KEY', size: 200 } },
  s023: { card: true, big: { text: 'MACHINE', size: 220 } },
  s024: { card: true },
  s025: { card: true },
  s026: { card: true, big: { text: 'GREW', size: 240 } },
  s027: { card: true },
  s028: { card: true, big: { text: '1323 – 1324', size: 200 } },
  s029: { card: true },
  s030: { map: 'anat', patch: ['bursa'], marks: ['bursa'], fig: { lon: 29.06, lat: 40.19 } },
  s031: { card: true },
  s032: { card: true, big: { text: 'BURSA', size: 240 } },
  s033: { card: true },
  s034: { card: true, big: { text: '?', size: 420 } },
  s035: { card: true, big: { text: '?', size: 420 } },
  s036: { card: true },
  s037: { card: true, big: { text: 'ALLIANCES', size: 180 } },
  s038: { card: true },
  s039: { card: true },
  s040: { card: true, big: { text: 'TIMAR', size: 240 } },
};

for (const [id, cs] of Object.entries(CARDS)) SPEC[id] = { ...SPEC[id], ...cs, card: true };

// rules for shots without hand-set visuals: a focus map on a named place, a wide empire map,
// or a card with a setting and characters chosen per shot
const PLACES = [
  [/Constantinople|Istanbul/, [28.98, 41.01], 8], [/Bursa/, [29.06, 40.19], 8], [/Nicaea|Iznik/, [29.72, 40.43], 8],
  [/Edirne|Adrianople/, [26.56, 41.68], 8], [/Ankara/, [32.85, 39.93], 10], [/Belgrade/, [20.46, 44.79], 12],
  [/Vienna/, [16.37, 48.21], 14], [/Cairo/, [31.24, 30.04], 12], [/Baghdad/, [44.37, 33.31], 14],
  [/Mecca/, [39.83, 21.42], 12], [/Medina/, [39.61, 24.47], 12], [/Lepanto/, [21.7, 38.3], 10],
  [/Navarino/, [21.65, 36.99], 10], [/Mohács|Mohacs/, [18.68, 45.99], 12], [/Varna/, [27.91, 43.21], 10],
  [/Crimea/, [34.1, 45.0], 14], [/Cyprus/, [33.4, 35.1], 10], [/Gallipoli/, [26.67, 40.41], 10],
  [/Algiers/, [3.06, 36.75], 14],
];
const WORLD_KW = /empire|stretched|three continents|Balkans|Mediterranean|Arabia|Syria|Egypt|Africa|Persia|Iran|Europe|Asia|Caucasus|Hungary|Austria|Russia|Britain|France|Spain|Mongol|Hijaz|Caliph/i;
const ANAT_KW = /Anatolia|Bithynia|Aegean|Thrace|Turkey|Black Sea/i;
const TPL = [
  [/sea|ship|fleet|navy|harbor|port/i, 'sea'],
  [/city|castle|wall|fortress|palace|capital/i, 'walls'],
  [/book|manuscript|scholar|library|poet|science|astronom|medicine|learning|wrote|translat/i, 'library'],
  [/market|trade|merchant|coin|money|tax|price|bazaar|economy/i, 'market'],
  [/army|war|battle|soldier|janissar|siege|conquer|defeat|fought/i, 'mountains'],
  [/farm|land|harvest|field|grain|peasant|village/i, 'fields'],
  [/sultan|caliph|court|throne|parliament|decree|law|ruled|dynasty/i, 'hall'],
];
const CYCLE = ['walls', 'desert', 'hall', 'library', 'market', 'fields', 'sea', 'mountains'];
const CHARS = ['cast-scholar.png', 'cast-merchant.png', 'cast-girl.png'];
function autoSpec(clip) {
  const t = clip.vo, n = parseInt(clip.id.slice(1), 10);
  const place = PLACES.find(([re]) => re.test(t));
  if (place) return { map: 'focus', v: view(place[1][0], place[1][1], place[2]), shade: null, marks: [place[1]] };
  if (WORLD_KW.test(t) && n % 3 !== 0) return { map: 'world', shade: 'all', marks: [] };
  if (ANAT_KW.test(t)) return { map: 'anat', shade: 'turkey', marks: [] };
  const tpl = (TPL.find(([re]) => re.test(t)) || [null, CYCLE[(n * 3) % CYCLE.length]])[1];
  const year = t.match(/\b1[0-9]{3}\b/);
  const chars = n % 2 === 0
    ? [{ img: CHARS[n % 3], x: 1450, s: 0.7 }]
    : [{ img: CHARS[n % 3], x: 1330, s: 0.7 }, { img: CHARS[(n + 1) % 3], x: 1600, s: 0.7 }];
  const big = year && t.length < 90 ? { text: year[0], size: 220 } : undefined;
  return { card: true, tpl, chars, big };
}
film.clips.forEach(clip => { if (!SPEC[clip.id]) SPEC[clip.id] = autoSpec(clip); });


// make all map backdrops
const VIEW_OF = { world: VIEWS.world, anat: VIEWS.anat, nw: VIEWS.nw };
for (const [id, sp] of Object.entries(SPEC)) {
  if (sp.card && sp.tpl) await drawCard(`${DIR}/card-${id}`, sp.tpl);
  if (!sp.map) continue;
  await drawMap(`m-${id}`, sp.v || VIEW_OF[sp.map], sp.shade || null, sp.patch || [], sp.marks || []);
}

// caption chunks: ~64 characters at word boundaries, timed by length
function chunks(text, max = 64) {
  const out = []; let cur = '';
  for (const w of text.split(' ')) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  // merge fragments shorter than three words into a neighbour
  const merged = [];
  for (const c of out) {
    if (merged.length && c.split(' ').length < 3) merged[merged.length - 1] += ' ' + c;
    else merged.push(c);
  }
  if (merged.length > 1 && merged[0].split(' ').length < 3) { merged[1] = merged[0] + ' ' + merged[1]; merged.shift(); }
  return merged;
}

const q = JSON.stringify;
const blocks = {};
for (const clip of film.clips) {
  const id = clip.id, sp = SPEC[id];
  const parts = chunks(clip.vo);
  const total = parts.reduce((s, p) => s + p.length, 0);
  let acc = 0;
  const body = [];
  if (sp.card) {
    body.push(sp.tpl
      ? `  sc.image("card-${id}.png", { x: sc.cx, y: sc.cy, w: sc.W, h: sc.H });\n  sc.image("light-bottom.png", { x: sc.cx, y: sc.H - 100, w: sc.W, h: 200 });`
      : '  sc.image("paper.png", { x: sc.cx, y: sc.cy, w: sc.W, h: sc.H });');
  } else {
    body.push(`  const map = sc.image("m-${id}.jpg", { x: sc.cx, y: sc.cy, w: sc.W, h: sc.H });`);
    body.push('  map.scaleTo(1.1, 0, sc.dur, "sine.inOut"); // slow map drift');
    body.push('  sc.image("shade-bottom.png", { x: sc.cx, y: sc.H - 100, w: sc.W, h: 200 });');
  }
  if (sp.title) {
    body.push(`  const name = sc.text(${q(sp.title.name)}, { x: sc.W * 0.3, y: sc.H * 0.22, size: 96, color: "paper", bg: "ink" });`);
    body.push('  name.in(0.4, "rise");');
    body.push(`  const kick = sc.text(${q(sp.title.kicker)}, { x: sc.W * 0.3, y: sc.H * 0.22 + 84, size: 34, color: "ink", bg: "paper" });`);
    body.push('  kick.in(0.9, "fade");');
    body.push(`  const sub = sc.text(${q(sp.title.sub)}, { x: sc.W * 0.3, y: sc.H * 0.22 + 136, size: 32, color: "ink", bg: "paper" });`);
    body.push('  sub.in(1.2, "fade");');
  }
  if (sp.big) {
    const bx = sp.bigX ? `sc.W * ${sp.bigX}` : sp.chars && sp.chars.length ? 'sc.W * 0.36' : 'sc.cx';
    body.push(`  const big = sc.text(${q(sp.big.text)}, { x: ${bx}, y: sc.cy - 40, size: ${sp.big.size}, color: "ink" });`);
    body.push('  big.in(0.3, "rise");');
  }
  if (sp.fig) {
    const v = VIEW_OF[sp.map];
    const [tx, ty] = toPx(v, sp.fig.lon, sp.fig.lat);
    const img = sp.fig.flip ? 'cast-scholar-flip.png' : 'cast-scholar.png';
    const hand = sp.fig.flip ? FLIP_HAND : HAND;
    body.push(`  sc.image("${img}", { x: ${Math.round(tx - hand[0] + CW / 2)}, y: ${Math.round(ty - hand[1] + CH / 2)}, w: ${Math.round(CW)}, h: ${Math.round(CH)} });`);
  }
  (sp.chars || []).forEach((ch, i) => {
    const w = 300 * ch.s, h = 520 * ch.s;
    body.push(`  const ch${i} = sc.image("${ch.img}", { x: ${ch.x}, y: ${Math.round(GROUND - h / 2)}, w: ${Math.round(w)}, h: ${Math.round(h)} });`);
    body.push(`  ch${i}.pop(${(0.2 + 0.2 * i).toFixed(2)}, 0.45);`);
  });
  const textColor = sp.card ? 'ink' : 'paper';
  const style = sp.card ? `color: "${textColor}"` : `color: "${textColor}", outline: "ink", shadow: true`;
  parts.forEach((p, i) => {
    const f0 = acc / total, f1 = (acc + p.length) / total; acc += p.length;
    const N = p.split(' ').length;
    const stagger = `Math.max(0.04, Math.min(0.18, (b - a) * 0.6 / ${N}))`;
    body.push(`  { const a = 0.3 + (sc.dur - 0.8) * ${f0.toFixed(4)}, b = 0.3 + (sc.dur - 0.8) * ${f1.toFixed(4)};`);
    body.push(`    const tx = sc.text(${q(p)}, { x: sc.cx, y: sc.H - 120, size: 46, ${style} });`);
    body.push(`    tx.in(a, "words", ${stagger}); tx.out(b - 0.4, "fade", 0.3); }`);
  });
  blocks[id] = `film.scene("${id}", sc => {\n${body.join('\n')}\n});\n`;
}
// split into parts of 40 shots so each composition loads within the check/render time limits
const PART = 40, audio = JSON.parse(fs.readFileSync(`${DIR}/assets/audio.json`, 'utf8'));
for (let p = 0; p * PART < film.clips.length; p++) {
  const clips = film.clips.slice(p * PART, (p + 1) * PART);
  const d = `${DIR}/parts/part-${String(p + 1).padStart(2, '0')}`;
  fs.mkdirSync(`${d}/assets/vo`, { recursive: true });
  fs.writeFileSync(`${d}/film.json`, JSON.stringify({ ...film, title: `${film.title} - part ${p + 1}`, clips }, null, 2));
  const body = `// part ${p + 1}\nconst film = SM.film();\n` + clips.map(c => blocks[c.id]).join('\n');
  fs.writeFileSync(`${d}/scenes.js`, body);
  const vo = {};
  for (const c of clips) { if (audio.vo[c.id]) vo[c.id] = audio.vo[c.id]; fs.copyFileSync(`${DIR}/assets/vo/${c.id}.wav`, `${d}/assets/vo/${c.id}.wav`); }
  fs.writeFileSync(`${d}/assets/audio.json`, JSON.stringify({ ...audio, vo }, null, 2));
  for (const r of new Set(body.match(/"[^"]+\.(jpg|png)"/g).map(x => x.slice(1, -1)))) fs.copyFileSync(`${DIR}/${r}`, `${d}/${r}`);
}
console.log('parts written:', Math.ceil(film.clips.length / PART));
console.log('scenes:', film.clips.length, 'maps:', Object.values(SPEC).filter(s => s.map).length);
