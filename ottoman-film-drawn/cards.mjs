// Flat cartoon backgrounds for the explainer ("card") shots in act 1.
// Each template draws the setting only; characters are placed by the scene on top.
import { createRequire } from 'module';
import fs from 'fs';

const req = createRequire('/root/.claude/skills/directing-stickman-videos/package.json');
const { createCanvas } = req('@napi-rs/canvas');

export const W = 1920, H = 1080, GROUND = 900;
const INK = '#2B2622', PAPER = '#EFE9DC';
const SKY1 = '#8FC4D9', SKY2 = '#EFE3C0', SAND = '#E2C48A', SAND2 = '#D2AE6A';
const WALL = '#D9C08E', WALL2 = '#C7A572', GOLD = '#D9A441', RED = '#B5483A', GREEN = '#6E9A5F';
const BLUE = '#4F7FA0', BROWN = '#8C6A4A', NAVY = '#2D3652';

function fillStroke(ctx, col, lw = 5) { ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }
function rect(ctx, x, y, w, h, col) { ctx.beginPath(); ctx.rect(x, y, w, h); fillStroke(ctx, col); }
function sky(ctx) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function sun(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fillStroke(ctx, GOLD); }
function ground(ctx, col = SAND, y = GROUND) {
  ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(W * 0.3, y - 70, W * 0.6, y); ctx.quadraticCurveTo(W * 0.85, y + 50, W, y - 10);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); fillStroke(ctx, col);
  ctx.beginPath(); ctx.moveTo(0, y + 60); ctx.quadraticCurveTo(W * 0.5, y + 20, W, y + 70); ctx.strokeStyle = SAND2; ctx.lineWidth = 6; ctx.stroke();
}
function palm(ctx, x, y, h) {
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - h * 0.5, x + 8, y - h); ctx.stroke();
  for (const a of [-2.7, -1.9, -0.9, 0.3, 1.1, 2.1]) {
    ctx.beginPath(); ctx.ellipse(x + 8 + Math.cos(a) * 95, y - h + Math.sin(a) * 42, 95, 24, a, 0, Math.PI * 2); fillStroke(ctx, GREEN, 4);
  }
}
function walls(ctx, x0, x1, top, base) {
  rect(ctx, x0, top, x1 - x0, base - top, WALL);
  for (let x = x0 + 10; x < x1 - 20; x += 46) rect(ctx, x, top - 26, 28, 26, WALL2);
  for (const tx of [x0, x1 - 90]) rect(ctx, tx, top - 110, 90, base - top + 110, WALL2);
  ctx.beginPath(); ctx.moveTo((x0 + x1) / 2 - 70, base); ctx.lineTo((x0 + x1) / 2 - 70, base - 150); ctx.arc((x0 + x1) / 2, base - 150, 70, Math.PI, 0); ctx.lineTo((x0 + x1) / 2 + 70, base); ctx.closePath(); fillStroke(ctx, INK, 3);
}
function dome(ctx, x, yBase, r, col = GOLD) {
  ctx.beginPath(); ctx.arc(x, yBase, r, Math.PI, 0); ctx.closePath(); fillStroke(ctx, col);
  ctx.beginPath(); ctx.moveTo(x, yBase - r - 26); ctx.lineTo(x - 6, yBase - r); ctx.lineTo(x + 6, yBase - r); ctx.closePath(); fillStroke(ctx, GOLD, 3);
}
function minaret(ctx, x, base, h) {
  rect(ctx, x - 22, base - h, 44, h, WALL);
  ctx.beginPath(); ctx.moveTo(x - 30, base - h); ctx.lineTo(x, base - h - 90); ctx.lineTo(x + 30, base - h); ctx.closePath(); fillStroke(ctx, BLUE, 4);
}
function stall(ctx, x, y, w, c1, c2) {
  const n = 6;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.rect(x + i * w / n, y, w / n, 60); fillStroke(ctx, i % 2 ? c1 : c2, 4); }
  rect(ctx, x + 10, y + 60, w - 20, 210, WALL);
  rect(ctx, x + 20, y + 170, w - 40, 22, BROWN);
}
function bookshelf(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, BROWN);
  const cols = [RED, BLUE, GREEN, GOLD, '#7B5B9A'];
  for (let row = 0; row < 4; row++) {
    let bx = x + 10;
    for (let i = 0; bx < x + w - 30; i++) { const bw = 18 + ((i * 7 + row * 3) % 9); rect(ctx, bx, y + 16 + row * (h - 20) / 4, bw, (h - 20) / 4 - 14, cols[(i + row) % cols.length]); bx += bw + 4; }
  }
}
function banner(ctx, x, y, len, col = RED) {
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 90, y); ctx.lineTo(x + 90, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 80, y); ctx.lineTo(x - 80, y + len); ctx.lineTo(x, y + len - 40); ctx.lineTo(x + 80, y + len); ctx.lineTo(x + 80, y); ctx.closePath(); fillStroke(ctx, col);
  ctx.beginPath(); ctx.arc(x, y + len * 0.45, 26, 0, Math.PI * 2); fillStroke(ctx, GOLD, 3);
}
function arches(ctx) {
  ctx.fillStyle = WALL; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = 40 + i * 330; ctx.beginPath(); ctx.moveTo(x, 780); ctx.lineTo(x, 330); ctx.arc(x + 130, 330, 130, Math.PI, 0); ctx.lineTo(x + 260, 780); ctx.closePath(); fillStroke(ctx, WALL2, 6); }
}
function rug(ctx) { ctx.beginPath(); ctx.ellipse(W / 2, 960, 620, 90, 0, 0, Math.PI * 2); fillStroke(ctx, RED, 5); }
function ship(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x - 120 * s, y); ctx.lineTo(x + 130 * s, y); ctx.lineTo(x + 90 * s, y + 50 * s); ctx.lineTo(x - 80 * s, y + 50 * s); ctx.closePath(); fillStroke(ctx, BROWN);
  rect(ctx, x - 4 * s, y - 220 * s, 8 * s, 220 * s, INK);
  ctx.beginPath(); ctx.moveTo(x + 6 * s, y - 210 * s); ctx.lineTo(x + 100 * s, y - 60 * s); ctx.lineTo(x + 6 * s, y - 60 * s); ctx.closePath(); fillStroke(ctx, SKY2, 4);
}
function sea(ctx, y) {
  rect(ctx, 0, y, W, H - y, BLUE);
  ctx.strokeStyle = '#B9DCE8'; ctx.lineWidth = 6;
  for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + 60 + r * 70 + Math.sin((x + r * 50) / 60) * 10); ctx.stroke(); }
}
function gear(ctx, x, y, r, teeth, col) {
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r * 1.22; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); fillStroke(ctx, col);
  ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, Math.PI * 2); fillStroke(ctx, PAPER, 4);
}
function wheat(ctx, y) {
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let x = 0; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + 14, y + 120, x + 4, y - 10 + (x % 3) * 12); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + 4, y - 22 + (x % 3) * 12, 9, 22, 0.2, 0, Math.PI * 2); fillStroke(ctx, GOLD, 3); }
}

const TEMPLATES = {
  desert(ctx) { sky(ctx); sun(ctx, 1500, 200, 110); ground(ctx); palm(ctx, 110, GROUND, 320); palm(ctx, 1800, GROUND, 260); },
  walls(ctx) { sky(ctx); sun(ctx, 420, 200, 100); ground(ctx); walls(ctx, 1040, 1820, 560, GROUND); dome(ctx, 1260, 560, 110); dome(ctx, 1600, 560, 90); minaret(ctx, 1930, GROUND, 360); },
  hall(ctx) { arches(ctx); rug(ctx); banner(ctx, 200, 120, 300); banner(ctx, 1700, 120, 300); },
  library(ctx) { ctx.fillStyle = '#E8D8B8'; ctx.fillRect(0, 0, W, H); bookshelf(ctx, 0, 180, 420, 720); bookshelf(ctx, 1500, 180, 420, 720); rect(ctx, 520, 760, 620, 40, BROWN); },
  market(ctx) { sky(ctx); ground(ctx); stall(ctx, 300, 420, 360, RED, '#F4EEDC'); stall(ctx, 880, 400, 380, BLUE, '#F4EEDC'); stall(ctx, 1500, 420, 360, GREEN, '#F4EEDC'); },
  fields(ctx) { sky(ctx); sun(ctx, 1600, 180, 100); ctx.fillStyle = '#B7C48A'; ctx.fillRect(0, 700, W, 380); wheat(ctx, 720); },
  gears(ctx) { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); gear(ctx, 1600, 470, 200, 14, BLUE); gear(ctx, 1790, 760, 120, 10, GOLD); gear(ctx, 1480, 840, 100, 9, GREEN); },
  sea(ctx) { sky(ctx); sun(ctx, 1600, 200, 100); sea(ctx, 720); ship(ctx, 560, 720, 1.1); ship(ctx, 1380, 700, 0.9); },
  mountains(ctx) { sky(ctx); ctx.beginPath(); ctx.moveTo(0, 760); ctx.lineTo(380, 360); ctx.lineTo(640, 640); ctx.lineTo(980, 300); ctx.lineTo(1320, 620); ctx.lineTo(1640, 420); ctx.lineTo(W, 640); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); fillStroke(ctx, '#B9A88A'); ground(ctx); },
  plain(ctx) { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); },
};

export async function drawCard(name, tpl) {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  TEMPLATES[tpl](ctx);
  fs.writeFileSync(`${name}.png`, c.toBuffer('image/png'));
}
