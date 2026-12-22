// Drawing: people, desks and rooms. Everything is original and drawn in code.
export const INK = '#1F2740';
export const W = 1200, H = 752, LIFT = 600;
export const FLOOR = [712, 590, 468, 346, 224, 104];
const TAU = Math.PI * 2;

export function rr(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } }
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const box = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const line = (c, pts, color, w = 2) => {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
};
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}

/* ---------- people: x is the centre, y is the floor ---------- */
export function person(c, p, x, y, t) {
  const L = p.look, pose = p.pose, dir = p.dir || 1;
  const walk = pose === 'walk', sit = pose === 'sit' || pose === 'desk' || pose === 'lounge';
  const step = walk ? Math.sin(t * 11 + p.seed) : 0;
  const bob = walk ? Math.abs(step) * 1.6 : Math.sin(t * 1.8 + p.seed) * .5;
  const pants = shade(L.shirt, -.55), shoe = '#2A2430';
  c.save(); c.translate(x, y);
  if (!sit) { c.globalAlpha = .16; c.beginPath(); c.ellipse(0, 1, 12, 3, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.globalAlpha = 1; }
  let hip = -14;
  if (pose === 'lounge') { c.translate(-dir * 2, -7); c.rotate(-.5 * dir); }
  if (sit) {
    if (pose === 'sit') { hip = -17; line(c, [[-3, hip], [dir * 7, hip], [dir * 7, -2]], pants, 5); line(c, [[2, hip], [dir * 10, hip], [dir * 10, -2]], pants, 5); }
    if (pose === 'lounge') { hip = -5; line(c, [[0, hip], [dir * 16, hip + 5]], pants, 6); }
    if (pose === 'desk') hip = -20;
  } else {
    const a = -3.5 + step * 6 * dir, b = 3.5 - step * 6 * dir, la = Math.max(0, step) * 2, lb = Math.max(0, -step) * 2;
    line(c, [[-3.5, hip], [a, -3 - la]], pants, 5); line(c, [[3.5, hip], [b, -3 - lb]], pants, 5);
    rr(c, a - 4 + dir, -3 - la, 8, 3.5, 1.5, shoe); rr(c, b - 4 + dir, -3 - lb, 8, 3.5, 1.5, shoe);
  }
  c.translate(0, hip - bob);
  const sy = -13;
  if (L.style === 'long') rr(c, -11, -27, 22, 22, 8, L.hair);
  rr(c, -8.5, -16, 17, 18, 6, L.shirt);
  if (L.tie) { c.fillStyle = L.tie; c.beginPath(); c.moveTo(-1.8 + dir, -15); c.lineTo(1.8 + dir, -15); c.lineTo(2.4 + dir, -6); c.lineTo(dir, -3); c.lineTo(-2.4 + dir, -6); c.fill(); }
  const sleeve = shade(L.shirt, -.14), hand = (hx, hy) => dot(c, hx, hy, 2.6, L.skin);
  const arm = (side, ex, ey, hx, hy) => { line(c, [[side * 7.5, sy], [ex, ey], [hx, hy]], sleeve, 4.6); hand(hx, hy); };
  const item = p.item;
  if (pose === 'desk') {
    const a = p.busy ? Math.sin(t * 17 + p.seed) * 1.5 : 0;
    if (p.raise) { arm(-1, -10, -5, -6, 1); arm(1, 12, -20, 13, -31 + Math.sin(t * 5) * 1.5); }
    else if (item === 'cup') { const s = sip(t, p) * 5; arm(-1, -10, -5, -6, 1); arm(1, 12, -7, 9, -10 - s); cup(c, 9, -12 - s, t); }
    else { arm(-1, -11, -6, -6, 1 + a); arm(1, 11, -6, 5, 1 - a); }
  } else if (pose === 'wave') { arm(-1, -10, -6, -9, 0); arm(1, 13, -16, 13 + Math.sin(t * 12) * 3, -27); }
  else if (item === 'folder') {
    arm(-1, -8, -5, dir * 4, -5); arm(1, 9, -5, dir * 8, -5);
    rr(c, dir * 6 - 7, -15, 14, 11, 1.5, '#F2C14E'); rr(c, dir * 6 - 5, -17, 10, 9, 1, '#fff'); rr(c, dir * 6 - 7, -13, 14, 9, 1.5, '#E2A92F'); hand(dir * 8, -4);
  } else if (item === 'cup') { const s = sip(t, p) * 5; arm(-dir, -dir * 10, -6, -dir * 9, 0); arm(dir, dir * 12, -7, dir * 9, -10 - s); cup(c, dir * 10, -12 - s, t); }
  else if (item === 'food') {
    const e = Math.max(0, Math.sin(t * 2.6 + p.seed)), hx = dir * (9 - e * 5), hy = -4 - e * 11;
    arm(-dir, -dir * 9, -5, dir * 3, -2); arm(dir, dir * 12, -6, hx, hy); if (e > .3) rr(c, hx - 2, hy - 4, 5, 4, 1.5, '#D98A3A');
  } else if (item === 'book') {
    arm(-1, -10, -5, dir * 3, -4); arm(1, 10, -5, dir * 8, -4);
    c.save(); c.translate(dir * 7, -7); c.rotate(-dir * .15); rr(c, -7, -4, 14, 9, 1, '#C94F6D'); rr(c, -6, -5, 5.6, 9, .5, '#fff'); rr(c, .4, -5, 5.6, 9, .5, '#fff'); c.restore();
  } else if (item === 'paddle') {
    const s = Math.sin(t * 6.3 + (dir > 0 ? 0 : Math.PI)); arm(-dir, -dir * 10, -6, -dir * 8, 0); arm(dir, dir * 12, -8, dir * 15, -9 - s * 5);
    c.save(); c.translate(dir * 18, -13 - s * 5); c.rotate(dir * .4); c.beginPath(); c.ellipse(0, 0, 4, 5.4, 0, 0, TAU); c.fillStyle = '#D6453D'; c.fill(); c.restore();
  } else if (item === 'can') {
    arm(-dir, -dir * 10, -6, -dir * 8, 0); arm(dir, dir * 12, -8, dir * 14, -8); rr(c, dir * 14 - 5, -9, 10, 9, 2, '#4FB0AE'); line(c, [[dir * 19, -4], [dir * 25, -9]], '#4FB0AE', 2.4);
    for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i / 4) % 1; dot(c, dir * (26 + k * 3), -8 + k * 12, 1.1, '#8FD0F0'); }
  } else if (pose === 'talk') { arm(-dir, -dir * 10, -6, -dir * 8, 0); arm(dir, dir * 12, -7, dir * 13, -10 + Math.sin(t * 4 + p.seed) * 4); }
  else { arm(-1, -10, -6, -9 - step * 3, 0); arm(1, 10, -6, 9 - step * 3, 0); }
  if (L.scarf) { rr(c, -7, -18, 14, 5, 2.5, L.scarf); rr(c, dir * 2 - 2, -15, 5, 9, 2, shade(L.scarf, -.12)); }
  head(c, L, dir, t, p);
  c.restore();
}
const sip = (t, p) => Math.max(0, Math.sin(t * 1.3 + p.seed)) ** 3;
function cup(c, x, y, t) {
  rr(c, x - 3, y - 2, 6.5, 7, 1.5, '#fff'); box(c, x - 3, y + .5, 6.5, 2, '#D98A3A');
  c.globalAlpha = .6; line(c, [[x, y - 4], [x + Math.sin(t * 3) * 1.5, y - 7], [x - Math.sin(t * 3) * 1.5, y - 10]], '#fff', 1.2); c.globalAlpha = 1;
}
export function head(c, L, dir, t, p) {
  c.save(); c.translate(0, -26); const look = dir * 2;
  if (L.style === 'bob') rr(c, -11.5, -10, 23, 20, 9, L.hair);
  if (L.style === 'bun') dot(c, -dir * 3, -13, 5, L.hair);
  if (L.style === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * (.92 + i * .145); dot(c, Math.cos(a) * 9.5, Math.sin(a) * 9.5 - 1, 5, L.hair); }
  dot(c, -dir * 9.3, 1, 2.6, shade(L.skin, -.1));
  rr(c, -9.5, -10, 19, 20, 9, L.skin);
  c.fillStyle = L.hair;
  if (L.style === 'short') { c.beginPath(); c.moveTo(-10, -1); c.quadraticCurveTo(-11, -12, 0, -12.5); c.quadraticCurveTo(11, -12, 10, -1); c.lineTo(8.4, -4.5); c.lineTo(-8.4, -4.5); c.fill(); }
  if (L.style === 'swept') { c.beginPath(); c.moveTo(-dir * 10, 0); c.quadraticCurveTo(-dir * 12, -14, dir * 2, -13); c.quadraticCurveTo(dir * 14, -13, dir * 10, -4); c.quadraticCurveTo(dir * 2, -9, -dir * 8, -4); c.fill(); }
  if (L.style === 'long' || L.style === 'bob' || L.style === 'bun') { c.beginPath(); c.moveTo(-10.5, 1); c.quadraticCurveTo(-11.5, -12.5, 0, -12.5); c.quadraticCurveTo(11.5, -12.5, 10.5, 1); c.quadraticCurveTo(8, -5.5, dir * 2, -6); c.quadraticCurveTo(-dir * 5, -6, -10.5, 1); c.fill(); }
  if (L.style === 'curly') for (let i = 0; i < 5; i++) dot(c, -8 + i * 4, -9, 3.6, L.hair);
  if (L.style === 'cap') { c.beginPath(); c.arc(0, -3.5, 10.3, Math.PI, 0); c.fill(); rr(c, dir > 0 ? 2 : -15, -5, 13, 3, 1.5, shade(L.hair, -.25)); }
  if (L.beard) { c.fillStyle = L.hair; c.beginPath(); c.moveTo(-9.4, 2); c.quadraticCurveTo(-8, 11.5, 0, 11.5); c.quadraticCurveTo(8, 11.5, 9.4, 2); c.quadraticCurveTo(5, 5, look, 3.6); c.quadraticCurveTo(-5, 5, -9.4, 2); c.fill(); }
  const shut = (t * .9 + p.seed) % 4 < .12 || p.pose === 'lounge';
  if (shut) { line(c, [[look - 5, 0], [look - 2, 0]], INK, 1.4); line(c, [[look + 2, 0], [look + 5, 0]], INK, 1.4); }
  else { dot(c, look - 3.5, 0, 1.5, INK); dot(c, look + 3.5, 0, 1.5, INK); }
  if (L.glasses) { c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.arc(look - 3.8, 0, 3.3, 0, TAU); c.moveTo(look + 7.1, 0); c.arc(look + 3.8, 0, 3.3, 0, TAU); c.stroke(); }
  c.beginPath();
  if (p.pose === 'talk') { c.ellipse(look, 5.4, 2, 1 + Math.abs(Math.sin(t * 9 + p.seed)) * 1.4, 0, 0, TAU); c.fillStyle = '#7A2E35'; c.fill(); }
  else { c.arc(look, 3.8, 2.5, .3, Math.PI - .3); c.strokeStyle = L.beard ? '#F3D9C6' : '#8A4038'; c.lineWidth = 1.3; c.stroke(); }
  if (L.phones) { c.beginPath(); c.arc(0, -2, 11, Math.PI * 1.02, -.06); c.strokeStyle = L.phones; c.lineWidth = 2.6; c.stroke(); rr(c, -12.5, -3, 5, 8, 2.5, L.phones); rr(c, 7.5, -3, 5, 8, 2.5, L.phones); }
  c.restore();
}

/* ---------- desks ---------- */
export function deskBack(c, x, y) { rr(c, x - 21, y - 43, 22, 30, 6, '#4A4F68'); box(c, x - 12, y - 14, 4, 12, '#363B52'); rr(c, x - 19, y - 4, 18, 4, 2, '#363B52'); }
export function deskFront(c, x, y, color, kind, on, t) {
  // The monitor faces the viewer so that you can see what kind of work is going on.
  box(c, x + 21, y - 34, 4, 9, '#59607A'); rr(c, x + 6, y - 57, 34, 25, 3, INK);
  c.save(); rr(c, x + 8, y - 55, 30, 21, 1.5, on ? '#F7FAFF' : '#39415E'); c.clip(); if (on) screen(c, kind, x + 8, y - 55, color, t); c.restore();
  rr(c, x - 24, y - 33, 22, 6, 2, '#C9CFDD');
  rr(c, x - 44, y - 27, 90, 6, 2, '#C98B53'); box(c, x - 40, y - 21, 82, 19, '#B27843'); box(c, x - 40, y - 21, 82, 2, '#96622F');
  rr(c, x - 37, y - 17, 76, 13, 2, '#FFF8EA'); box(c, x - 37, y - 17, 3, 13, color);
  box(c, x - 40, y - 2, 5, 2, '#6E4520'); box(c, x + 37, y - 2, 5, 2, '#6E4520');
}
function screen(c, kind, x, y, k, t) {
  const d = shade(k, -.35), g = '#C5CCDA', n = Math.floor(t * 2);
  const bars = (list, h = 2) => list.forEach(([a, b, w, f]) => rr(c, x + a, y + b, w, h, 1, f || g));
  switch (kind) {
    case 'list': for (let i = 0; i < 4; i++) { rr(c, x + 3, y + 3 + i * 4.5, 2.6, 2.6, .6, i <= n % 5 ? d : g); bars([[8, 3.3 + i * 4.5, 12 + (i * 7) % 8]]); } break;
    case 'gantt': [[3, 9], [8, 11], [13, 8], [18, 9]].forEach(([a, w], i) => rr(c, x + a, y + 3 + i * 4.4, w, 3, 1, i % 2 ? k : d)); box(c, x + 4 + (t * 3) % 22, y + 1, 1, 19, '#E4572E'); break;
    case 'boxes': line(c, [[x + 15, y + 6], [x + 7, y + 15]], g, 1); line(c, [[x + 15, y + 6], [x + 23, y + 15]], g, 1); rr(c, x + 11, y + 2, 8, 6, 1, d); rr(c, x + 3, y + 12, 8, 6, 1, n % 2 ? k : g); rr(c, x + 19, y + 12, 8, 6, 1, n % 2 ? g : k); break;
    case 'wire': c.strokeStyle = d; c.lineWidth = 1; c.strokeRect(x + 3, y + 3, 24, 5); c.strokeRect(x + 3, y + 10, 11, 8); bars([[17, 11, 10], [17, 14, 7]], 1.5); break;
    case 'colour': ['#F08A8A', '#F2C14E', '#4FB0AE', '#6C5BA7'].forEach((f, i) => rr(c, x + 3 + i * 6.2, y + 3 - (i === n % 4 ? 1 : 0), 5, 9, 1.4, f)); bars([[3, 15, 24], [3, 18, 14]], 1.5); break;
    case 'text': for (let i = 0; i < 5; i++) bars([[3, 3 + i * 3.4, i === 4 ? (t * 9) % 22 : 24 - (i * 5) % 9, i ? g : d]], 1.7); break;
    case 'table': case 'ledger': box(c, x + 2, y + 2, 26, 4, d); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) bars([[3 + q * 9, 8 + r * 3.2, kind === 'ledger' && q === 2 ? 4 : 7, r === n % 4 ? k : g]], 1.7); break;
    case 'code': case 'diff': box(c, x, y, 30, 21, kind === 'code' ? '#232A44' : '#fff'); for (let i = 0; i < 6; i++) { const j = i + n; if (kind === 'diff') box(c, x, y + 1.6 + i * 3.2, 30, 3, ['#DDF3E1', '#FBE0E0', '#fff'][j % 3]); bars([[3 + (j * 3) % 7, 2.2 + i * 3.2, 8 + (j * 5) % 11, ['#8FD0F0', '#F2C14E', '#9BE0A8'][j % 3]]], 1.7); } break;
    case 'page': box(c, x, y, 30, 4, d); rr(c, x + 3, y + 6, 24, 6, 1, k); [0, 1, 2].forEach(i => rr(c, x + 3 + i * 8.4, y + 14, 7.2, 5, 1, i <= n % 4 ? shade(k, .35) : g)); break;
    case 'funnel': [24, 17, 10, 5].forEach((w, i) => rr(c, x + 15 - w / 2, y + 2 + i * 4.6, w, 3.6, 1, i === n % 4 ? d : k)); break;
    case 'ticks': for (let i = 0; i < 6; i++) { const X = x + 5 + (i % 3) * 9, Y = y + 6 + Math.floor(i / 3) * 8; if (i <= n % 7) line(c, [[X - 2, Y], [X, Y + 2], [X + 3, Y - 2.5]], '#2F8F4E', 1.6); else dot(c, X, Y, 1.6, g); } break;
    case 'gauge': { c.beginPath(); c.arc(x + 15, y + 16, 10, Math.PI, 0); c.strokeStyle = k; c.lineWidth = 3.5; c.stroke(); const a = Math.PI * (1.2 + .6 * Math.abs(Math.sin(t))); line(c, [[x + 15, y + 16], [x + 15 + Math.cos(a) * 8, y + 16 + Math.sin(a) * 8]], INK, 1.4); break; }
    case 'rack': for (let i = 0; i < 3; i++) { rr(c, x + 4, y + 2.5 + i * 6, 22, 4.6, 1, d); dot(c, x + 22, y + 4.8 + i * 6, 1.1, (n + i) % 3 ? '#9BE0A8' : '#F2C14E'); } break;
    case 'pulse': { const pts = []; for (let i = 0; i <= 14; i++) { const q = (i + n) % 7; pts.push([x + 1 + i * 2, y + 11 + (q === 2 ? -7 : q === 3 ? 5 : 0)]); } line(c, pts, d, 1.5); break; }
    case 'relay': ['#F2C14E', '#F08A8A', '#6FA8E0', '#7CC48D', '#A892DC'].forEach((f, i) => rr(c, x + 2 + i * 5.4, y + 7 - (i === n % 5 ? 2 : 0), 4.4, 8, 1, f)); break;
  }
}

/* ---------- the building ---------- */
const SKY = [[0, '#101A3A', '#2B3563'], [5, '#1D2A57', '#6A5A86'], [6.5, '#6E8FC4', '#F6B78C'], [9, '#8CC4EC', '#DDF0F7'], [16, '#86BEEA', '#E6F1F1'], [18.5, '#6A6FB0', '#F59E7A'], [20, '#1F2A58', '#5A4C82'], [24, '#101A3A', '#2B3563']];
export function sky(c, hour) {
  const i = Math.max(1, SKY.findIndex(s => s[0] > hour)), a = SKY[i - 1], b = SKY[i], k = (hour - a[0]) / (b[0] - a[0]);
  const rgb = v => [1, 3, 5].map(j => parseInt(v.slice(j, j + 2), 16));
  const mix = (p, q) => { const Q = rgb(q); return `rgb(${rgb(p).map((v, j) => Math.round(v + (Q[j] - v) * k))})`; };
  const night = hour < 6 || hour > 19.4, top = mix(a[1], b[1]), low = mix(a[2], b[2]);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(.85, low); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (night) {
    for (let j = 0; j < 46; j++) { c.globalAlpha = .35 + (j % 5) * .13; dot(c, (j * 211) % W, (j * 83) % 330, .8 + (j % 3) * .35, '#fff'); }
    c.globalAlpha = 1; dot(c, 1120, 36, 17, '#F6EFD2'); dot(c, 1113, 32, 14, top);
  } else dot(c, 1120, 38, 19, '#FFE39A');
  return { night, glass: low };
}
const glass = (c, S, x, y, w, h) => {
  rr(c, x - 3, y - 3, w + 6, h + 6, 3, '#FFF8EA'); box(c, x, y, w, h, S.glass);
  c.globalAlpha = .25; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w * .2, y); c.lineTo(x + w * .45, y); c.lineTo(x + w * .2, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h * .9); c.fill(); c.globalAlpha = 1;
  box(c, x + w / 2 - 1, y, 2, h, '#FFF8EA');
};
function plant(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [a, l] of [[-.9, 22], [-.4, 30], [.05, 34], [.5, 29], [.95, 21]]) { c.save(); c.translate(0, -12); c.rotate(a); c.beginPath(); c.ellipse(0, -l / 2, 4.6, l / 2, 0, 0, TAU); c.fillStyle = Math.abs(a) > .6 ? '#3E8E5A' : '#54A86E'; c.fill(); c.restore(); }
  c.beginPath(); c.moveTo(-9, -14); c.lineTo(9, -14); c.lineTo(7, 0); c.lineTo(-7, 0); c.fillStyle = '#C65D46'; c.fill(); c.restore();
}
function lamp(c, x, y, S) {
  box(c, x - .8, y, 1.6, 14, '#59607A'); c.beginPath(); c.moveTo(x - 10, y + 21); c.quadraticCurveTo(x - 8, y + 13, x, y + 13); c.quadraticCurveTo(x + 8, y + 13, x + 10, y + 21); c.fillStyle = '#3C4664'; c.fill(); dot(c, x, y + 21, 3, '#FFE9A8');
  if (S.night) { const g = c.createRadialGradient(x, y + 22, 2, x, y + 22, 60); g.addColorStop(0, 'rgba(255,226,150,.5)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(x - 60, y + 21, 120, 62); }
}
function shelf(c, x, y, w, rows) {
  rr(c, x, y - rows * 22 - 4, w, rows * 22 + 4, 2, '#8A5A34'); const B = ['#C94F6D', '#F2C14E', '#4FB0AE', '#6C5BA7', '#E9EEF5', '#D9822B', '#527FB8'];
  for (let r = 0; r < rows; r++) { const Y = y - rows * 22 + r * 22; box(c, x + 4, Y, w - 8, 18, '#5E3B20'); let p = x + 6, i = r * 3; while (p < x + w - 9) { const bw = 4 + (i * 7) % 4, bh = 11 + (i * 5) % 6; if (i % 6 !== 5) box(c, p, Y + 18 - bh, bw, bh, B[i % 7]); p += bw + 1; i++; } }
}
export function building(c, S) {
  c.fillStyle = S.night ? '#18213F' : '#9FB4CD'; c.globalAlpha = S.night ? .8 : .55;
  [[0, 330, 34], [0, 520, 40], [1162, 280, 38], [1176, 470, 24]].forEach(([x, y, w]) => c.fillRect(x, y, w, H - y)); c.globalAlpha = 1;
  box(c, 0, FLOOR[0] + 8, W, H, S.night ? '#2B3A3A' : '#7DA36B'); box(c, 0, FLOOR[0] + 20, W, 40, '#4B5166');
  for (let i = 0; i < 16; i++) box(c, 20 + i * 78, FLOOR[0] + 29, 34, 2, '#E9E4D2');
  rr(c, 40, 102, 1120, FLOOR[0] - 94, 4, '#F6EDDD');
  const rooms = [
    [0, 48, 562, '#EFB183', 'cafe'], [0, 638, 1152, '#F0C99C', 'lobby'],
    [1, 48, 562, '#BFE0C4', 'check'], [1, 638, 1152, '#D3C8EE', 'launch'],
    [2, 48, 562, '#BBD6F1', 'build'], [2, 638, 1152, '#BBD6F1', 'build2'],
    [3, 48, 562, '#F6C3BD', 'design'], [3, 638, 1152, '#E9C8D6', 'library'],
    [4, 48, 562, '#F6DD9B', 'plan'], [4, 638, 1152, '#C9D2E4', 'control'],
  ];
  for (const [f, a, b, color, kind] of rooms) {
    const y = FLOOR[f], top = y - 114; box(c, a, top, b - a, 114, color);
    c.globalAlpha = .5; box(c, a, y - 7, b - a, 7, shade(color, -.25)); c.globalAlpha = 1;
    room(c, kind, a, b, y, top, S);
    box(c, 40, y, 1120, 8, '#5B4334'); box(c, 40, y, 1120, 2.5, '#8A6A50');
  }
  box(c, 568, 110, 64, FLOOR[0] - 102, '#2A3150'); for (let y = 116; y < FLOOR[0]; y += 12) { box(c, 571, y, 3, 6, '#3B4468'); box(c, 626, y, 3, 6, '#3B4468'); }
  FLOOR.slice(0, 5).forEach(y => box(c, 562, y, 76, 3, '#8A6A50'));
  FLOOR.slice(0, 5).forEach(y => { box(c, 562, y - 114, 6, 30, '#F6EDDD'); box(c, 632, y - 114, 6, 30, '#F6EDDD'); });
  box(c, 34, 104, 1132, 7, '#5B4334'); box(c, 34, 104, 1132, 2.5, '#8A6A50');
  rr(c, 566, 14, 68, 90, 4, '#C65D46'); rr(c, 562, 10, 76, 7, 2, '#A84A36'); box(c, 574, 22, 52, 82, '#2A3150');
  for (const [a, b] of [[46, 556], [644, 1156]]) { for (let x = a; x < b; x += 24) box(c, x, 82, 2, 22, '#E9E4D2'); box(c, a, 81, b - a, 2.5, '#E9E4D2'); }
  roof(c);
}
function room(c, kind, a, b, y, top, S) {
  const lamps = (...xs) => xs.forEach(x => lamp(c, x, top, S)), win = (...xs) => xs.forEach(x => glass(c, S, x, top + 22, 64, 34));
  switch (kind) {
    case 'cafe':
      lamps(250, 432); c.globalAlpha = .5; for (let x = a; x < b - 13; x += 26) for (let r = 0; r < 2; r++) box(c, x + (r % 2) * 13, y - 34 + r * 13, 12, 12, '#F9E3CB'); c.globalAlpha = 1;
      rr(c, 76, top + 24, 124, 26, 3, '#3B4A46'); c.fillStyle = '#F5E9D3'; c.font = '700 11px "Segoe UI",system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Coffee', 86, top + 36); c.fillText('Lunch', 144, top + 36);
      for (let i = 0; i < 2; i++) { box(c, 86, top + 40 + i * 4, 38, 1.4, '#9DB0A8'); box(c, 144, top + 40 + i * 4, 32, 1.4, '#9DB0A8'); }
      glass(c, S, 330, top + 26, 74, 40); glass(c, S, 460, top + 26, 74, 40); break;
    case 'lobby':
      lamps(750, 896); glass(c, S, 672, top + 24, 60, 36); glass(c, S, 768, top + 24, 60, 36);
      rr(c, 1088, y - 84, 60, 84, 3, '#5B4334'); box(c, 1093, y - 79, 24, 79, S.glass); box(c, 1119, y - 79, 24, 79, S.glass); box(c, 1112, y - 42, 2, 12, '#F2C14E'); box(c, 1122, y - 42, 2, 12, '#F2C14E'); rr(c, 1084, y - 3, 68, 3, 1, '#A84A36'); plant(c, 1066, y, 1.1); plant(c, 1030, y, .8);
      rr(c, 662, y - 36, 184, 24, 9, '#2E8B83'); rr(c, 658, y - 24, 14, 22, 6, '#267A72'); rr(c, 836, y - 24, 14, 22, 6, '#267A72'); rr(c, 668, y - 18, 172, 14, 4, '#3BA39A'); box(c, 672, y - 4, 5, 4, INK); box(c, 831, y - 4, 5, 4, INK);
      rr(c, 936, y - 54, 20, 54, 3, '#E9EEF5'); rr(c, 938, y - 78, 16, 26, 5, '#9FD6F2'); box(c, 942, y - 38, 10, 7, '#59607A'); break;
    case 'design':
      lamps(130, 285, 450); glass(c, S, 180, top + 22, 60, 34); [['#F2C14E', 330], ['#4FB0AE', 354], ['#6C5BA7', 378]].forEach(([k, x], i) => { rr(c, x, top + 22 + (i % 2) * 6, 19, 25, 1, '#fff'); if (i === 1) dot(c, x + 9.5, top + 40, 6, k); else box(c, x + 3, top + 25, 13, 13, k); }); plant(c, 540, y, 1.05); plant(c, 62, y, .7); break;
    case 'library':
      lamps(750, 1026); shelf(c, 1064, y, 82, 4); glass(c, S, 902, top + 24, 86, 38); plant(c, 652, y, .75);
      box(c, 698, y - 24, 104, 5, '#2F7D57'); box(c, 698, y - 24, 104, 1.5, '#fff'); box(c, 748, y - 33, 3, 10, '#fff'); box(c, 710, y - 19, 4, 19, INK); box(c, 786, y - 19, 4, 19, INK); break;
    case 'plan':
      lamps(130, 285, 450); win(178); rr(c, 332, top + 20, 76, 40, 3, '#fff'); ['#F2C14E', '#F08A8A', '#8FD0F0', '#9BE0A8', '#F2C14E', '#A892DC'].forEach((k, i) => box(c, 340 + (i % 3) * 21, top + 25 + Math.floor(i / 3) * 16, 14, 12, k)); plant(c, 540, y, .95); plant(c, 62, y, .75); break;
    case 'control':
      lamps(800, 930); plant(c, 1138, y, 1); glass(c, S, 672, top + 22, 84, 40);
      rr(c, 984, y - 24, 132, 24, 3, '#8A5A34'); [0, 1, 2].forEach(i => { rr(c, 989 + i * 42, y - 20, 38, 16, 2, '#A06B3F'); box(c, 1004 + i * 42, y - 13, 8, 2, '#F2C14E'); }); break;
    case 'build': lamps(130, 285, 450); win(178, 338); plant(c, 540, y, .8); plant(c, 62, y, .7); break;
    case 'build2': lamps(750, 910, 1070); win(798, 958); plant(c, 1138, y, .8); plant(c, 654, y, .9); break;
    case 'check':
      lamps(130, 285, 450); win(178); rr(c, 346, top + 20, 48, 40, 3, '#fff'); [0, 1, 2].forEach(i => { line(c, [[353, top + 30 + i * 10], [356, top + 33 + i * 10], [361, top + 27 + i * 10]], '#2F8F4E', 2); box(c, 367, top + 29 + i * 10, 20, 2, '#C5CCDA'); }); plant(c, 540, y, .9); plant(c, 62, y, .7); break;
    case 'launch':
      lamps(750, 910, 1070); win(798); c.save(); c.translate(990, top + 48); c.rotate(.5); rr(c, -8, -18, 16, 32, 8, '#fff'); dot(c, 0, -6, 4, '#6FA8E0'); c.fillStyle = '#E4572E'; c.beginPath(); c.moveTo(-6, 14); c.lineTo(6, 14); c.lineTo(0, 25); c.fill(); c.restore(); plant(c, 1138, y, .85); plant(c, 654, y, .9); break;
  }
}
export function cafeFront(c, t) {
  const y = FLOOR[0];
  rr(c, 70, y - 27, 178, 6, 2, '#5E3B20'); box(c, 74, y - 21, 170, 21, '#8A5A34'); for (let x = 82; x < 240; x += 14) box(c, x, y - 18, 2, 15, '#6E4520');
  rr(c, 126, y - 59, 38, 32, 4, '#D6DCE8'); rr(c, 126, y - 59, 38, 9, 3, '#C65D46'); box(c, 137, y - 45, 16, 3, INK); rr(c, 141, y - 37, 8, 8, 1.5, '#fff'); dot(c, 158, y - 54, 1.8, Math.sin(t * 3) > 0 ? '#9BE0A8' : '#fff');
  rr(c, 196, y - 39, 40, 12, 3, 'rgba(255,255,255,.75)'); [[206, '#D98A3A'], [216, '#F2C14E'], [226, '#C94F6D']].forEach(([x, k]) => dot(c, x, y - 31, 4, k));
}
export function stools(c, x) { const y = FLOOR[0]; for (const d of [-34, 34]) { rr(c, x + d - 9, y - 16, 18, 4, 2, '#A84A36'); box(c, x + d - 1.5, y - 12, 3, 12, INK); } }
export function table(c, x, plates) {
  const y = FLOOR[0]; box(c, x - 2, y - 26, 4, 26, INK); rr(c, x - 24, y - 29, 48, 4, 2, '#FFF8EA');
  for (const d of plates) { c.beginPath(); c.ellipse(x + d * 12, y - 30, 8, 2.2, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); rr(c, x + d * 12 - 4, y - 34, 8, 4, 2, '#7CC48D'); }
}
export function armchair(c, x) {
  const y = FLOOR[3]; rr(c, x - 17, y - 38, 34, 30, 8, '#C94F6D'); rr(c, x - 19, y - 22, 8, 18, 4, '#A93E5A'); rr(c, x + 11, y - 22, 8, 18, 4, '#A93E5A'); rr(c, x - 13, y - 19, 26, 14, 3, '#DB6581'); box(c, x - 13, y - 5, 4, 5, INK); box(c, x + 9, y - 5, 4, 5, INK);
}
function roof(c) {
  const y = FLOOR[5];
  for (const x of [170, 282]) { line(c, [[x - 20, y - 24], [x - 4, y - 9], [x + 26, y - 7]], '#D9822B', 4); line(c, [[x - 6, y - 8], [x - 10, y]], '#8A5A34', 3); line(c, [[x + 20, y - 7], [x + 24, y]], '#8A5A34', 3); }
  c.save(); c.translate(226, y - 62); c.beginPath(); c.moveTo(-46, 14); c.quadraticCurveTo(0, -30, 46, 14); c.fillStyle = '#F08A8A'; c.fill(); c.beginPath(); c.moveTo(-16, 14); c.quadraticCurveTo(0, -34, 16, 14); c.fillStyle = '#FFF8EA'; c.fill(); box(c, -1.5, 12, 3, 50, '#8A5A34'); c.restore();
  line(c, [[448, y], [456, y - 24], [464, y]], INK, 2.5); c.save(); c.translate(456, y - 28); c.rotate(-.55); rr(c, -14, -4, 34, 8, 3, '#C9CFDD'); rr(c, 16, -5, 8, 10, 2, '#59607A'); c.restore();
  for (const x of [800, 930, 1060]) {
    rr(c, x - 42, y - 16, 84, 16, 3, '#8A5A34'); box(c, x - 38, y - 18, 76, 4, '#4A2F1B');
    for (let i = 0; i < 6; i++) { const X = x - 32 + i * 13, h = 10 + (i * 7 + x) % 12; line(c, [[X, y - 17], [X, y - 17 - h]], '#3E8E5A', 2); dot(c, X, y - 18 - h, 4.2, ['#F08A8A', '#F2C14E', '#fff', '#A892DC'][(i + x) % 4]); dot(c, X, y - 18 - h, 1.5, '#D98A3A'); }
  }
}
export function liftCar(c, y) { rr(c, LIFT - 26, y - 82, 52, 82, 3, '#FFE9B8'); box(c, LIFT - 26, y - 82, 52, 5, '#C65D46'); box(c, LIFT - 24, y - 26, 48, 2, '#D9B777'); box(c, LIFT - 26, y - 2, 52, 4, '#8A6A50'); }
export function board(c, stages, active, t) {
  // The orchestrator's wall board shows which stages are at work.
  const x = 974, y = FLOOR[4] - 92; rr(c, x, y, 152, 50, 4, INK); rr(c, x + 4, y + 4, 144, 42, 2, '#2C3658');
  stages.forEach((s, i) => {
    const X = x + 20 + i * 28, on = active.has(s.id); if (i) box(c, X - 20, y + 24, 12, 2, '#59607A');
    if (on) { c.globalAlpha = .35 + .25 * Math.sin(t * 4); dot(c, X, y + 25, 13, s.color); c.globalAlpha = 1; }
    dot(c, X, y + 25, 8, on ? s.color : '#4A5478'); if (on) dot(c, X, y + 25, 3, '#fff');
  });
}
export function ball(c, t) { const k = (Math.sin(t * 6.3) + 1) / 2, y = FLOOR[3]; dot(c, 712 + k * 76, y - 34 - Math.abs(Math.sin(t * 12.6)) * 10, 2.3, '#fff'); }
