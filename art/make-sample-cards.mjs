// Silent visual sample for the Ottoman B2 project: shots 1-3 of the storyboard.
// Draws three 1280x720 B2-styled cards (warm paper, ink outlines, muted palette,
// ivory caption label), then animates each with a slow zoom and joins them.
import { createRequire } from 'module';
import fs from 'fs';
import { execFileSync } from 'child_process';

const SKILL = '/root/.claude/skills/directing-stickman-videos';
const req = createRequire(`${SKILL}/package.json`);
const { createCanvas, GlobalFonts } = req('@napi-rs/canvas');
GlobalFonts.registerFromPath(`${SKILL}/assets/fonts/NotoSans.ttf`, 'Noto');

const W = 1280, H = 720;
const PAPER = '#EFE9DC', INK = '#2B2622', TERRA = '#C07A5A', SAGE = '#A9B49A', SLATE = '#8FA3A8', IVORY = '#F7F2E6';
const PROJ = '/home/user/ottoman-b2-16x9';
const ART = `${PROJ}/art`;
const OUT = `${PROJ}/output`;
fs.mkdirSync(ART, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

// Deterministic hand-drawn jitter so the ink looks drawn, not machine-perfect.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jit = (v, a) => v + (rnd() - 0.5) * a;

function inkLine(ctx, pts, closed = false, width = 3) {
  ctx.strokeStyle = INK; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => { const x = jit(p[0], 2), y = jit(p[1], 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  if (closed) ctx.closePath();
  ctx.stroke();
}
function shape(ctx, pts, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath(); ctx.fill(); ctx.restore();
  inkLine(ctx, pts, true, 3);
}
function base(ctx) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  // sea hatching in slate
  ctx.strokeStyle = SLATE; ctx.lineWidth = 2; ctx.globalAlpha = 0.55;
  for (let y = 40; y < H; y += 44) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 18) ctx.lineTo(x, y + Math.sin((x + y) / 38) * 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function heading(ctx, text) {
  ctx.fillStyle = INK; ctx.font = '500 26px Noto';
  ctx.fillText(text, 60, 58);
}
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
const sc = (p, s, cx = 640, cy = 360) => [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s];

// Schematic empire outline (not survey-accurate; a stylised shape for the sample).
const EMPIRE = [[250, 330], [330, 250], [450, 230], [560, 200], [700, 190], [840, 210], [960, 250],
  [1030, 300], [1000, 380], [930, 420], [860, 470], [760, 500], [640, 490], [520, 520], [420, 500], [330, 470], [270, 410]];

async function save(canvas, name) {
  fs.writeFileSync(`${ART}/${name}`, await canvas.encode('png'));
}

// Shot 1 (0.0-2.9s): "Six hundred and twenty-three years." — map type
async function shot1() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  base(ctx);
  shape(ctx, EMPIRE, TERRA, 0.45);
  ctx.fillStyle = INK; ctx.font = '500 26px Noto';
  ctx.fillText('THE OTTOMAN EMPIRE', 60, 58);
  ctx.font = '600 210px Noto'; ctx.fillStyle = TERRA; ctx.fillText('623', 60, 300);
  ctx.font = '500 56px Noto'; ctx.fillStyle = INK; ctx.fillText('years', 70, 360);
  caption(ctx, 'Six hundred and twenty-three years.');
  await save(c, 'card-01.png');
}

// Shot 2 (2.9-13.5s): three continents, Vienna to Yemen — map type, zoomed out
async function shot2() {
  const s = 1.1;
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  base(ctx);
  shape(ctx, EMPIRE.map(p => sc(p, s, 640, 300)), TERRA, 0.45);
  const marks = [[430, 260, 'Vienna'], [560, 300, 'Anatolia'], [860, 440, 'Yemen']];
  ctx.font = '500 28px Noto'; ctx.fillStyle = INK;
  for (const [x, y, label] of marks) {
    const [px, py] = sc([x, y], s, 640, 300);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillText(label, px + 14, py - 10);
  }
  ctx.font = '500 26px Noto'; ctx.fillStyle = INK;
  ctx.fillText('EUROPE', 230, 150); ctx.fillText('ASIA', 940, 150); ctx.fillText('AFRICA', 640, 640 - 60);
  heading(ctx, 'THE OTTOMAN EMPIRE');
  caption(ctx, 'That is how long one family ruled an empire that at its height stretched across three continents, from the gates of Vienna to the deserts of Yemen.');
  await save(c, 'card-02.png');
}

// Shot 3 (13.5-23.6s): small frontier principality, Osman-style figure with pennant — map type
async function shot3() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  base(ctx);
  const region = [];
  for (let a = 0; a < 360; a += 20) {
    const r = 250 + (rnd() - 0.5) * 40, rad = a * Math.PI / 180;
    region.push([640 + Math.cos(rad) * r * 1.5, 300 + Math.sin(rad) * r * 0.75]);
  }
  shape(ctx, region, SAGE, 1);
  shape(ctx, region.map(p => [640 + (p[0] - 640) * 0.45, 300 + (p[1] - 300) * 0.45]), TERRA, 0.5);
  // stick figure with pennant (stroke weight matched to the ink), raised clear of the caption
  ctx.save(); ctx.translate(0, -70);
  const fig = (pts) => { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 320, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(630, 315, 3.5, 0, Math.PI * 2); ctx.arc(650, 315, 3.5, 0, Math.PI * 2); ctx.fill();
  fig([[630, 334], [650, 334]]);
  fig([[640, 352], [640, 450]]);
  fig([[640, 372], [600, 410]]);
  fig([[640, 372], [690, 384]]);
  fig([[690, 384], [690, 248]]);
  fig([[640, 450], [612, 520]]);
  fig([[640, 450], [668, 520]]);
  shape(ctx, [[690, 248], [744, 264], [690, 282]], TERRA, 1);
  ctx.restore();
  heading(ctx, 'NORTHWEST ANATOLIA');
  caption(ctx, 'It began as a small frontier principality in northwest Anatolia, with a leader so ordinary that history barely remembers his face.');
  await save(c, 'card-03.png');
}

await shot1();
await shot2();
await shot3();

// Silent clips with slow zoom (stick-figure card uses a push-in toward the figure).
const shots = [
  { card: 'card-01.png', dur: 2.9, zoom: 0.04 },
  { card: 'card-02.png', dur: 10.6, zoom: 0.05 },
  { card: 'card-03.png', dur: 10.1, zoom: 0.12 },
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
