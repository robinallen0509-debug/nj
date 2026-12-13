// Silent visual sample for the Ottoman B2 project (storyboard shots 1-3), on real geography.
// Country outlines come from the public world-atlas dataset (Natural Earth, 50m).
// Shaded countries are modern states whose territory was Ottoman at its height (approximate, modern borders).
import { createRequire } from 'module';
import fs from 'fs';
import { execFileSync } from 'child_process';

const SKILL = '/root/.claude/skills/directing-stickman-videos';
const PROJ = '/home/user/ottoman-b2-16x9';
const ART = `${PROJ}/art`;
const OUT = `${PROJ}/output`;
fs.mkdirSync(OUT, { recursive: true });

const req = createRequire(`${SKILL}/package.json`);
const { createCanvas, GlobalFonts } = req('@napi-rs/canvas');
GlobalFonts.registerFromPath(`${SKILL}/assets/fonts/NotoSans.ttf`, 'Noto');
const reqData = createRequire(`${ART}/mapdata/package.json`);
const topojson = reqData('topojson-client');
const topo = JSON.parse(fs.readFileSync(reqData.resolve('world-atlas/countries-50m.json'), 'utf8'));
const countries = topojson.feature(topo, topo.objects.countries).features;

const W = 1280, H = 720;
const PAPER = '#EFE9DC', INK = '#2B2622', TERRA = '#C07A5A', SAGE = '#A9B49A', SLATE = '#8FA3A8', IVORY = '#F7F2E6';
// BASE=1 writes text-free map backdrops (base-*.png) for Stickman Kino to animate on top of.
const BASE = !!process.env.BASE;
const BOX = { x: 40, y: 80, w: 1200, h: 460 }; // map area, clear of the caption band

// Modern states that were Ottoman at the empire's height (world-atlas names).
const OTTOMAN = new Set(['Turkey', 'Greece', 'Bulgaria', 'Macedonia', 'Albania', 'Serbia', 'Bosnia and Herz.',
  'Montenegro', 'Hungary', 'Romania', 'Cyprus', 'Syria', 'Lebanon', 'Israel', 'Jordan', 'Iraq', 'Saudi Arabia',
  'Yemen', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Eritrea']);

// Real coordinates (lon, lat)
const PLACES = { vienna: [16.37, 48.21], anatolia: [30.6, 39.95], yemen: [44.2, 15.37], bursa: [29.06, 40.19] };

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function makeProj(lon0, lon1, lat0, lat1, box = BOX) {
  const cosm = Math.cos(((lat0 + lat1) / 2) * Math.PI / 180);
  const s = Math.min(box.w / ((lon1 - lon0) * cosm), box.h / (lat1 - lat0));
  const ox = box.x + (box.w - (lon1 - lon0) * cosm * s) / 2;
  const oy = box.y + (box.h - (lat1 - lat0) * s) / 2;
  return { s, fn: (lon, lat) => [ox + (lon - lon0) * cosm * s, oy + (lat1 - lat) * s], scale: s * 1 };
}

function paper(ctx) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = SLATE; ctx.lineWidth = 2; ctx.globalAlpha = 0.5;
  for (let y = 40; y < H; y += 44) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 18) ctx.lineTo(x, y + Math.sin((x + y) / 38) * 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function ringsPath(ctx, geom, proj) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  ctx.beginPath();
  for (const poly of polys) for (const ring of poly) ring.forEach(([lon, lat], i) => {
    const [x, y] = proj.fn(lon, lat); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
}

function drawMap(ctx, proj, box = BOX, shade = true) {
  ctx.save();
  ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
  for (const f of countries) {
    const name = f.properties.name;
    const isOtt = shade && OTTOMAN.has(name);
    ringsPath(ctx, f.geometry, proj);
    ctx.fillStyle = isOtt ? TERRA : SAGE;
    ctx.globalAlpha = isOtt ? 0.9 : 1;
    ctx.fill('evenodd');
    ctx.globalAlpha = 1;
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function marker(ctx, proj, [lon, lat], label, dx = 14, dy = -10) {
  const [x, y] = proj.fn(lon, lat);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.font = '500 28px Noto'; ctx.fillStyle = INK; ctx.fillText(label, x + dx, y + dy);
}

function heading(ctx, text) { if (BASE) return; ctx.fillStyle = INK; ctx.font = '500 26px Noto'; ctx.fillText(text, 60, 58); }

function wrap(ctx, text, maxW) {
  const lines = []; let cur = '';
  for (const w of text.split(' ')) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function caption(ctx, text) {
  if (BASE) return;
  ctx.font = '500 40px Noto';
  const lines = wrap(ctx, text, 1040);
  const lh = 52, padX = 36, padY = 14;
  const boxW = Math.min(1120, Math.max(...lines.map(l => ctx.measureText(l).width)) + padX * 2);
  const boxH = lines.length * lh + padY * 2;
  const x = (W - boxW) / 2, y = H - 30 - boxH;
  ctx.fillStyle = IVORY; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, boxW, boxH, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + padY + lh * (i + 0.8)));
  ctx.textAlign = 'left';
}

async function save(canvas, name) { const f = BASE ? name.replace('card', 'base') : name; fs.writeFileSync(`${ART}/${f}`, await canvas.encode('png')); }

// Shot 1 (0.0-2.9s): "Six hundred and twenty-three years." — the empire's footprint on the real map
async function shot1() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  paper(ctx);
  const proj = makeProj(8, 62, 12, 50);
  drawMap(ctx, proj);
  if (!BASE) {
  ctx.fillStyle = PAPER; ctx.globalAlpha = 0.85;
  ctx.fillRect(60, 96, 300, 184); ctx.globalAlpha = 1;
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(60, 96, 300, 184);
  heading(ctx, 'THE OTTOMAN EMPIRE');
  ctx.font = '600 140px Noto'; ctx.fillStyle = TERRA; ctx.fillText('623', 78, 208);
  ctx.font = '500 44px Noto'; ctx.fillStyle = INK; ctx.fillText('years', 82, 262);
  }
  caption(ctx, 'Six hundred and twenty-three years.');
  await save(c, 'card-01.png');
}

// Shot 2 (2.9-13.5s): three continents, Vienna to Yemen — wider real map with markers
async function shot2() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  paper(ctx);
  const proj = makeProj(-12, 66, 4, 58);
  drawMap(ctx, proj);
  ctx.font = '500 28px Noto';
  marker(ctx, proj, PLACES.vienna, 'Vienna', -150, -10);
  marker(ctx, proj, PLACES.anatolia, 'Anatolia', 16, -12);
  marker(ctx, proj, PLACES.yemen, 'Yemen', 14, 26);
  ctx.font = '500 26px Noto'; ctx.fillStyle = INK;
  const lab = (lon, lat, t) => { const [x, y] = proj.fn(lon, lat); ctx.fillText(t, x - 50, y); };
  lab(4, 56, 'EUROPE'); lab(55, 46, 'ASIA'); lab(10, 14, 'AFRICA');
  heading(ctx, 'THE OTTOMAN EMPIRE');
  caption(ctx, 'That is how long one family ruled an empire that at its height stretched across three continents, from the gates of Vienna to the deserts of Yemen.');
  await save(c, 'card-02.png');
}

// Shot 3 (13.5-23.6s): northwest Anatolia, a frontier principality — real coast, figure at the frontier
async function shot3() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  paper(ctx);
  const proj = makeProj(24, 37, 36, 43);
  drawMap(ctx, proj, BOX, false); // no empire shading: only the principality is highlighted
  // the frontier principality only: a small patch around Bithynia / Söğüt
  const patch = [];
  for (let a = 0; a < 360; a += 20) {
    const rad = a * Math.PI / 180, j = 0.85 + rnd() * 0.25;
    patch.push(proj.fn(30.4 + Math.cos(rad) * 0.6 * j, 40.0 + Math.sin(rad) * 0.42 * j));
  }
  ctx.fillStyle = TERRA; ctx.globalAlpha = 0.9; ctx.beginPath();
  patch.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '500 24px Noto'; ctx.fillStyle = INK;
  const [lx, ly] = proj.fn(30.4, 40.0);
  if (!BASE) ctx.fillText('frontier principality', lx - 150, ly - 70);
  // stick figure pointing at the patch from the land to the east (explainer role), 55% scale
  const [fx, fy] = proj.fn(32.5, 39.2);
  if (!BASE) {
  ctx.save();
  ctx.translate(fx, fy); ctx.scale(0.55, 0.55); ctx.translate(-640, -520);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const stroke = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(640, 320, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(630, 315, 3.5, 0, Math.PI * 2); ctx.arc(650, 315, 3.5, 0, Math.PI * 2); ctx.fill();
  stroke([[630, 334], [650, 334]]);
  stroke([[640, 352], [640, 450]]);
  stroke([[640, 372], [600, 410]]);
  stroke([[640, 372], [470, 372]]); // pointing arm toward the principality
  stroke([[640, 450], [612, 520]]);
  stroke([[640, 450], [668, 520]]);
  ctx.restore();
  }
  heading(ctx, 'NORTHWEST ANATOLIA');
  caption(ctx, 'It began as a small frontier principality in northwest Anatolia, with a leader so ordinary that history barely remembers his face.');
  await save(c, 'card-03.png');
}

await shot1();
await shot2();
await shot3();

if (BASE) { console.log('wrote base backdrops'); process.exit(0); }
const shots = [
  { card: 'card-01.png', dur: 2.9, zoom: 0 },
  { card: 'card-02.png', dur: 10.6, zoom: 0 },
  { card: 'card-03.png', dur: 10.1, zoom: 0 },
];
const clips = [];
shots.forEach((s, i) => {
  const N = Math.round(s.dur * 30);
  const out = `${ART}/seg-0${i + 1}.mp4`;
  execFileSync('ffmpeg', ['-y', '-loop', '1', '-i', `${ART}/${s.card}`, '-vf',
    `zoompan=z='1+${s.zoom}*on/${N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${N}:s=1280x720:fps=30,format=yuv420p`,
    '-frames:v', String(N), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', out], { stdio: 'ignore' });
  clips.push(out);
});
fs.writeFileSync(`${ART}/concat.txt`, clips.map(p => `file '${p}'`).join('\n') + '\n');
const final = `${OUT}/sample-visuals-silent.mp4`;
execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', `${ART}/concat.txt`, '-c', 'copy', final], { stdio: 'ignore' });
console.log('wrote', final);
