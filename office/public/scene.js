// The living building: who is where, the lift, breaks, and drawing each frame.
import { STAGES, TEAM, LEAD_COLOR, GUEST_DESKS, GUEST_LOOKS, guestName } from './team.js';
import * as A from './art.js';

const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const DOOR = { f: 0, x: 1118 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Places to spend a break. A place with a partner needs two people.
const SPOTS = [
  { id: 'coffee1', kind: 'coffee', f: 0, x: 112, dir: 1, label: 'Making coffee' },
  { id: 'coffee2', kind: 'coffee', f: 0, x: 176, dir: -1, label: 'Making coffee' },
  { id: 'lunch1', kind: 'lunch', f: 0, x: 316, dir: 1, label: 'Having lunch' },
  { id: 'lunch2', kind: 'lunch', f: 0, x: 384, dir: -1, label: 'Having lunch' },
  { id: 'lunch3', kind: 'lunch', f: 0, x: 446, dir: 1, label: 'Having lunch' },
  { id: 'lunch4', kind: 'lunch', f: 0, x: 514, dir: -1, label: 'Having lunch' },
  { id: 'sofa1', kind: 'sofa', f: 0, x: 700, dir: 1, label: 'Resting on the sofa' },
  { id: 'sofa2', kind: 'sofa', f: 0, x: 752, dir: 1, label: 'Reading on the sofa', item: 'book' },
  { id: 'sofa3', kind: 'sofa', f: 0, x: 806, dir: -1, label: 'Resting on the sofa' },
  { id: 'water1', kind: 'chat', f: 0, x: 918, dir: 1, label: 'Chatting by the water cooler', with: 'water2' },
  { id: 'water2', kind: 'chat', f: 0, x: 976, dir: -1, label: 'Chatting by the water cooler', with: 'water1' },
  { id: 'pong1', kind: 'pong', f: 3, x: 684, dir: 1, label: 'Playing table tennis', with: 'pong2' },
  { id: 'pong2', kind: 'pong', f: 3, x: 816, dir: -1, label: 'Playing table tennis', with: 'pong1' },
  { id: 'read1', kind: 'read', f: 3, x: 934, dir: 1, label: 'Reading in the library' },
  { id: 'shelf', kind: 'shelf', f: 3, x: 1046, dir: 1, label: 'Looking for a book' },
  { id: 'sun1', kind: 'sun', f: 5, x: 170, dir: 1, label: 'Relaxing on the roof' },
  { id: 'sun2', kind: 'sun', f: 5, x: 282, dir: 1, label: 'Relaxing on the roof' },
  { id: 'scope', kind: 'scope', f: 5, x: 430, dir: 1, label: 'Looking through the telescope' },
  { id: 'garden1', kind: 'garden', f: 5, x: 862, dir: 1, label: 'Watering the roof garden' },
  { id: 'garden2', kind: 'garden', f: 5, x: 992, dir: 1, label: 'Watering the roof garden' },
  { id: 'walk', kind: 'out', f: 0, x: DOOR.x, dir: 1, label: 'Out for a walk' },
];
const STAY = { coffee: [4, 6], lunch: [12, 20], sofa: [12, 22], chat: [9, 16], pong: [14, 24], read: [14, 26], shelf: [4, 7], sun: [14, 26], scope: [8, 14], garden: [9, 15], out: [6, 12], desk: [8, 18] };

class Person {
  constructor(id, info, desk, guest) {
    Object.assign(this, { id, name: info.name, look: info.look, screen: info.screen || 'text', color: info.color, desk: { f: desk[0], x: desk[1] }, guest: !!guest });
    this.seed = [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 60 / 9.5;
    this.f = this.desk.f; this.x = this.desk.x - 11; this.dir = 1; this.pose = 'desk'; this.item = null; this.goal = null; this.live = { state: 'idle' }; this.doing = 'At the desk'; this.until = 0; this.hidden = false;
  }
  get atDesk() { return !this.goal && !this.hidden && this.pose === 'desk'; }
  get busy() { return this.live.state === 'working'; }
}

export class Scene {
  constructor(canvas, onPick) {
    this.canvas = canvas; this.c = canvas.getContext('2d'); this.people = new Map(); this.t = 0; this.last = 0; this.hover = null; this.selected = null; this.ready = false;
    this.lift = { y: A.FLOOR[0], dir: 1, wait: 0, target: null };
    for (const [id, m] of Object.entries(TEAM)) this.people.set(id, new Person(id, { ...m, color: STAGES.find(s => s.id === m.stage)?.color || LEAD_COLOR }, m.desk));
    new ResizeObserver(() => this.resize()).observe(canvas);
    canvas.addEventListener('pointermove', e => { this.hover = this.at(e); canvas.style.cursor = this.hover ? 'pointer' : ''; });
    canvas.addEventListener('pointerleave', () => { this.hover = null; });
    canvas.addEventListener('click', e => { const p = this.at(e); if (p) this.greet(p); onPick(p?.id || null); });
    this.resize(); requestAnimationFrame(ts => this.frame(ts));
  }
  resize() {
    const w = this.canvas.clientWidth || A.W, d = Math.min(devicePixelRatio || 1, 2.5);
    this.s = w / A.W; this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(w * d * A.H / A.W); this.k = this.canvas.width / A.W; this.d = d; this.back = null;
  }
  at(e) {
    const b = this.canvas.getBoundingClientRect(), x = (e.clientX - b.left) / this.s, y = (e.clientY - b.top) / this.s; let best = null, gap = 30;
    for (const p of this.people.values()) { if (p.hidden) continue; const [px, py] = this.place(p), q = Math.hypot((px - x) * 1.2, py - 28 - y); if (q < gap) { gap = q; best = p; } }
    return best;
  }
  place(p) { return p.riding ? [A.LIFT + p.slot, this.lift.y] : [p.x, A.FLOOR[p.f]]; }
  greet(p) { if (p.live.state === 'idle' && !p.goal && p.pose !== 'desk' && p.pose !== 'sit' && p.pose !== 'lounge') { p.waveUntil = this.t + 1.6; } }

  /* ----- live status in, behaviour out ----- */
  apply(roles) {
    for (const [id, r] of Object.entries(roles)) {
      let p = this.people.get(id);
      if (!p) {
        if (r.state === 'idle') continue;
        const taken = [...this.people.values()].filter(q => q.guest).map(q => q.slotNo), n = [0, 1, 2].find(i => !taken.includes(i)); if (n === undefined) continue;
        p = new Person(id, { name: guestName(id), look: GUEST_LOOKS[n], color: '#8A93A8' }, GUEST_DESKS[n], true); p.slotNo = n; this.people.set(id, p);
        if (this.ready && !calm.matches) { p.f = DOOR.f; p.x = DOOR.x; p.pose = 'stand'; }
      }
      const was = p.live.state; p.live = r;
      if (r.state !== 'idle' && was === 'idle') this.work(p);
      else if (r.state === 'idle' && was !== 'idle') this.finish(p);
    }
    for (const [id, p] of this.people) if (p.guest && !roles[id] && p.live.state !== 'idle') { p.live = { state: 'idle' }; this.finish(p); }
    if (!this.ready) { this.ready = true; for (const p of this.people.values()) if (p.live.state === 'idle') { this.rest(p); this.settle(p); p.until = this.t + rand(2, 16); } else this.settle(p); }
  }
  settle(p) { if (!p.goal) return; const g = p.goal; p.goal = null; p.f = g.f; p.x = g.x; p.riding = p.waiting = false; g.then(); }
  go(p, f, x, then, label) { p.hidden = false; p.goal = { f, x, then }; if (label) p.doing = label; p.until = Infinity; if (calm.matches) this.settle(p); }
  leave(p) { if (p.spot) { p.spot.who = null; p.spot = null; } }
  work(p) {
    this.leave(p); p.item = null; p.leaving = false;
    this.go(p, p.desk.f, p.desk.x - 11, () => { p.pose = 'desk'; p.dir = 1; p.until = Infinity; }, 'Going to the desk');
  }
  finish(p) {
    if (p.id === 'orchestrator') { this.rest(p); return; }
    // Hand the finished work to the orchestrator, then take a break.
    p.item = 'folder';
    const n = [...this.people.values()].filter(q => q !== p && q.handing).length % 4; p.handing = true;
    this.go(p, 4, 792 - n * 34, () => { p.pose = 'stand'; p.dir = 1; p.doing = 'Handing over the work'; p.until = this.t + 4; }, 'Taking the work to the orchestrator');
  }
  rest(p) {
    this.leave(p); p.item = p.keepCup ? 'cup' : null; p.handing = false;
    if (p.guest) { p.leaving = true; this.go(p, DOOR.f, DOOR.x, () => this.people.delete(p.id), 'Going home'); return; }
    const free = SPOTS.filter(s => !s.who && !(p.keepCup && s.kind === 'coffee')), r = Math.random();
    const kinds = [...new Set(free.map(s => s.kind))]; let kind = r < (p.keepCup ? .55 : .22) ? 'desk' : pick(kinds);
    if (p.id === 'orchestrator' && r < .5) kind = 'desk';
    let spot = kind === 'desk' ? null : pick(free.filter(s => s.kind === kind));
    if (spot?.with) {
      const other = SPOTS.find(s => s.id === spot.with), mate = [...this.people.values()].find(q => q !== p && q.live.state === 'idle' && !q.handing && !q.guest && !q.spot?.with && !q.waiting && !q.riding && q.until < Infinity);
      if (other.who || !mate) spot = null; else { this.leave(mate); mate.item = null; this.take(mate, other); }
    }
    if (spot) this.take(p, spot);
    else this.go(p, p.desk.f, p.desk.x - 11, () => { p.pose = 'desk'; p.dir = 1; p.doing = p.item === 'cup' ? 'Coffee at the desk' : 'At the desk'; p.until = this.t + rand(...STAY.desk); p.keepCup = false; }, 'Going back to the desk');
  }
  take(p, s) {
    s.who = p; p.spot = s; p.keepCup = false; if (!['sun', 'sofa', 'chat'].includes(s.kind)) p.item = null;
    this.go(p, s.f, s.x, () => {
      p.dir = s.dir; p.doing = s.label; p.until = this.t + rand(...STAY[s.kind]);
      p.pose = { lunch: 'sit', sofa: 'sit', read: 'sit', sun: 'lounge' }[s.kind] || 'stand';
      p.item = s.item || { lunch: 'food', read: 'book', pong: 'paddle', garden: 'can', shelf: null, coffee: null, scope: null, out: null }[s.kind] || (s.kind === 'chat' ? p.item : null);
      if (s.kind === 'out') p.hidden = true;
    }, `On the way: ${s.label.toLowerCase()}`);
  }
  think(p) {
    if (p.spot?.kind === 'coffee') { p.keepCup = true; p.item = 'cup'; }
    // Partners stop together.
    const o = p.spot?.with && SPOTS.find(s => s.id === p.spot.with).who; if (o && !o.goal) o.until = Math.min(o.until, this.t + rand(.2, 1.2));
    this.rest(p);
  }

  /* ----- movement ----- */
  move(p, dt) {
    if (!p.goal || p.riding) return;
    const g = p.goal, speed = p.live.state !== 'idle' ? 175 : 78; let tx = g.x;
    if (p.f !== g.f) tx = p.waiting ? p.x : A.LIFT + (p.x < A.LIFT ? -46 : 46); else p.waiting = false;
    const d = tx - p.x, step = speed * dt;
    if (Math.abs(d) > step) { p.x += Math.sign(d) * step; p.dir = Math.sign(d); p.pose = 'walk'; return; }
    p.x = tx;
    if (p.f !== g.f) { p.waiting = true; p.pose = 'stand'; p.dir = p.x < A.LIFT ? 1 : -1; return; }
    p.goal = null; g.then();
  }
  moveLift(dt) {
    const L = this.lift, all = [...this.people.values()], riders = all.filter(p => p.riding), queue = all.filter(p => p.waiting && !p.riding && p.goal && p.goal.f !== p.f);
    if (L.wait > 0) { L.wait -= dt; return; }
    const stops = new Set([...riders.map(p => p.goal.f), ...queue.map(p => p.f)]);
    if (!stops.size) return;
    const ys = [...stops].map(f => ({ f, y: A.FLOOR[f] }));
    let ahead = ys.filter(s => (L.y - s.y) * L.dir >= -.5); if (!ahead.length) { L.dir *= -1; ahead = ys; }
    const next = ahead.sort((a, b) => Math.abs(a.y - L.y) - Math.abs(b.y - L.y))[0], d = next.y - L.y, step = 300 * dt;
    if (Math.abs(d) > step) { L.y += Math.sign(d) * step; return; }
    L.y = next.y;
    for (const p of riders) if (p.goal.f === next.f) { p.riding = p.waiting = false; p.f = next.f; p.x = A.LIFT + (p.goal.x < A.LIFT ? -26 : 26); }
    queue.filter(p => p.f === next.f).forEach((p, i) => { p.riding = true; p.waiting = false; p.pose = 'stand'; p.slot = [-10, 10, 0, -16, 16, 5][i % 6]; });
    L.wait = .4;
  }
  step(dt) {
    this.t += dt; this.moveLift(dt);
    for (const p of this.people.values()) { this.move(p, dt); if (!p.goal && this.t > p.until && p.live.state === 'idle') this.think(p); }
  }

  /* ----- drawing ----- */
  frame(ts) {
    const dt = Math.min((ts - (this.last || ts)) / 1000, .1); this.last = ts;
    if (this.ready) this.step(dt);
    this.draw(); requestAnimationFrame(n => this.frame(n));
  }
  hour() { const d = new Date(); return this.forceHour ?? d.getHours() + d.getMinutes() / 60; }
  draw() {
    const c = this.c, k = this.k, hour = Math.round(this.hour() * 6) / 6;
    if (!this.back || this.backHour !== hour) {
      this.back = document.createElement('canvas'); this.back.width = this.canvas.width; this.back.height = this.canvas.height; this.backHour = hour;
      const b = this.back.getContext('2d'); b.scale(k, k); this.S = A.sky(b, hour); A.building(b, this.S);
    }
    const t = calm.matches ? 0 : this.t, all = [...this.people.values()].filter(p => !p.hidden);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.back, 0, 0); c.setTransform(k, 0, 0, k, 0, 0);
    A.board(c, STAGES, new Set(all.filter(p => p.busy).map(p => TEAM[p.id]?.stage)), t);
    A.liftCar(c, this.lift.y);
    const put = (p, extra) => { const [x, y] = this.place(p); A.person(c, p.waveUntil > this.t ? { ...p, look: p.look, pose: 'wave', seed: p.seed, dir: p.dir } : { look: p.look, seed: p.seed, dir: p.dir, item: p.item, pose: p.pose, busy: p.busy, raise: p.live.state === 'waiting', ...extra }, x, y, t); };
    all.filter(p => p.riding).forEach(p => put(p));
    // Desks with the people who sit at them
    for (const p of this.people.values()) A.deskBack(c, p.desk.x, A.FLOOR[p.desk.f]);
    all.filter(p => p.atDesk).forEach(p => put(p));
    for (const p of this.people.values()) A.deskFront(c, p.desk.x, A.FLOOR[p.desk.f], p.color, p.screen, p.atDesk && p.live.state !== 'idle', t);
    // Break rooms
    const spot = id => { const w = SPOTS.find(s => s.id === id).who; return w && !w.goal ? w : null; };
    A.armchair(c, 934); A.stools(c, 350); A.stools(c, 480);
    const atBar = p => p.spot?.kind === 'coffee' && !p.goal;
    all.filter(atBar).forEach(p => put(p)); A.cafeFront(c, t);
    const chat = p => p.spot?.kind === 'chat' && spot('water1') && spot('water2');
    all.filter(p => !p.riding && !p.atDesk && !atBar(p)).forEach(p => put(p, chat(p) && Math.floor(t / 2.4 + (p.dir > 0 ? 0 : 1)) % 2 ? { pose: 'talk', item: null } : null));
    A.table(c, 350, [spot('lunch1') && -1, spot('lunch2') && 1].filter(Boolean)); A.table(c, 480, [spot('lunch3') && -1, spot('lunch4') && 1].filter(Boolean));
    if (spot('pong1') && spot('pong2')) A.ball(c, t);
    this.labels(c, all);
  }
  labels(c, all) {
    const s = this.s, d = this.d; c.setTransform(d, 0, 0, d, 0, 0); c.textBaseline = 'middle';
    const font = (w, z) => { c.font = `${w} ${z}px "Segoe UI",system-ui,sans-serif`; };
    const fit = (txt, w) => { if (c.measureText(txt).width <= w) return txt; while (txt && c.measureText(txt + '…').width > w) txt = txt.slice(0, -1); return txt.trimEnd() + '…'; };
    // Name plates on the desks
    const size = Math.max(8.5, 10 * s); font(700, size); c.textAlign = 'center'; c.fillStyle = A.INK;
    for (const p of this.people.values()) c.fillText(fit(p.name, 71 * s), (p.desk.x + 2) * s, (A.FLOOR[p.desk.f] - 10.2) * s);
    // Bubbles. One that would cover another moves up.
    const placed = [];
    const show = all.filter(p => p.live.state !== 'idle' || p.handing || p === this.hover || p.id === this.selected);
    for (const p of show) {
      const [x, y] = this.place(p), on = p.live.state !== 'idle', wait = p.live.state === 'waiting';
      let text = on ? (wait ? 'Needs your answer' : p.atDesk ? p.live.activity || 'Working' : 'On my way') : p.doing;
      const name = p.atDesk ? '' : p.name, z = Math.max(10.5, 10.5 * s), tag = on && p.live.phase === 'rework' ? 'New version' : on && p.live.phase === 'approved' ? 'Approved plan' : '';
      font(600, z); const max = Math.max(118, 152 * s); 
      // Up to two lines.
      const lines = ['']; for (const word of text.split(' ')) { const n = lines.length - 1, longer = lines[n] ? `${lines[n]} ${word}` : word; if (n === 0 && lines[0] && c.measureText(longer).width > max - 16) lines.push(word); else lines[n] = longer; }
      lines.forEach((l, i) => { lines[i] = fit(l, max - 16); });
      let w = Math.max(...lines.map(l => c.measureText(l).width)); font(700, z); const head = [name, tag].filter(Boolean).join(', '), hw = head ? c.measureText(head).width : 0; w = Math.max(w, hw) + 16;
      const lh = z + 3, h = lh * (lines.length + (head ? 1 : 0)) + 7, W = A.W * s, bx = Math.max(4, Math.min(W - w - 4, x * s - w / 2 + (p.atDesk ? 6 * s : 0)));
      const top = (y - (p.pose === 'desk' ? 72 : p.pose === 'sit' ? 58 : 60)) * s, home = Math.max(3, top - h - 5); let by = home;
      for (let n = 0; n < 6; n++) { const hit = placed.find(o => bx < o.x + o.w + 4 && bx + w + 4 > o.x && by < o.y + o.h + 4 && by + h + 4 > o.y); if (!hit) break; by = hit.y - h - 5; }
      if (by < 3) by = home;
      placed.push({ x: bx, y: by, w, h });
      if (by < home) { c.fillStyle = '#fff'; c.fillRect(Math.max(bx + 9, Math.min(bx + w - 9, x * s)) - 1, by + h, 2, home - by); }
      c.shadowColor = 'rgba(20,28,56,.28)'; c.shadowBlur = 7 * d; c.shadowOffsetY = 2 * d; A.rr(c, bx, by, w, h, 7, wait ? '#F2C14E' : '#fff'); c.shadowColor = 'transparent';
      const px = Math.max(bx + 9, Math.min(bx + w - 9, x * s)); c.beginPath(); c.moveTo(px - 5, by + h - .5); c.lineTo(px + 5, by + h - .5); c.lineTo(px, by + h + 5); c.fillStyle = wait ? '#F2C14E' : '#fff'; c.fill();
      c.textAlign = 'left'; if (head) { font(700, z); c.fillStyle = tag === 'New version' ? '#B23A2E' : tag ? '#25713F' : A.INK; c.fillText(head, bx + 8, by + 3.5 + lh / 2); }
      font(600, z); c.fillStyle = A.INK; lines.forEach((l, i) => c.fillText(l, bx + 8, by + 3.5 + lh * (i + (head ? 1 : 0) + .5)));
    }
  }
}
