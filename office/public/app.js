import { STAGES, TEAM, LEAD_COLOR, guestName } from './team.js';
import { Scene } from './scene.js';
import { demoStatus, DEMO_LENGTH } from './demo.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
let real = null, shown = null, selected = null, demo = 0;
const nameOf = id => TEAM[id]?.name || guestName(id);
const STATE = { working: 'Working', waiting: 'Needs you', idle: 'On a break' };

const scene = new Scene($('view'), id => { choose(id); if (id) tab('team'); });
if (new URLSearchParams(location.search).has('debug')) window.scene = scene;

/* ---------- panel ---------- */
const TABS = ['ask', 'hist', 'team', 'log'];
function tab(name, focus) { for (const t of TABS) { const on = t === name, b = $('t-' + t); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('p-' + t).hidden = !on; if (on && focus) b.focus(); } }
TABS.forEach((t, i) => { $('t-' + t).onclick = () => tab(t); $('t-' + t).onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) tab(TABS[(i + d + TABS.length) % TABS.length], true); }; });
function choose(id) { selected = scene.selected = selected === id ? null : id; if (shown) { team(shown); } }

for (const s of STAGES) { const li = el('li', { textContent: s.name }); li.style.setProperty('--c', s.color); li.dataset.id = s.id; $('relay').append(li); }

function render(s) {
  shown = s; scene.apply(s.roles);
  const busy = Object.entries(s.roles).filter(([, r]) => r.state !== 'idle');
  for (const li of $('relay').children) { const on = busy.some(([id]) => TEAM[id]?.stage === li.dataset.id); li.classList.toggle('on', on); on ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); }
  $('link').textContent = busy.length ? `${busy.length} ${busy.length === 1 ? 'agent' : 'agents'} working now` : 'Everyone is on a break';
  team(s); log(s); chat(s); history(s);
}
function team(s) {
  const box = $('team'), had = document.activeElement?.dataset?.who; box.replaceChildren();
  const groups = [{ id: 'lead', name: 'Control room', color: LEAD_COLOR }, ...STAGES, { id: 'guest', name: 'Visitors', color: '#8A93A8' }];
  for (const g of groups) {
    const ids = Object.keys(s.roles).filter(id => (TEAM[id]?.stage || 'guest') === g.id && (g.id !== 'guest' || s.roles[id].state !== 'idle')).sort((a, b) => Object.keys(TEAM).indexOf(a) - Object.keys(TEAM).indexOf(b)); if (!ids.length) continue;
    const h = el('h2', { textContent: g.name }); h.style.setProperty('--c', g.color); box.append(h);
    for (const id of ids) {
      const r = s.roles[id], b = el('button', { type: 'button', className: 'who', onclick: () => choose(id) }, el('strong', { textContent: nameOf(id) }), el('span', { className: `state ${r.state}`, textContent: STATE[r.state] + (r.active > 1 ? ` on ${r.active} jobs` : '') }));
      b.dataset.who = id; b.setAttribute('aria-pressed', id === selected); if (r.state !== 'idle') b.append(el('small', { textContent: r.task || r.activity })); box.append(b);
    }
  }
  if (had) box.querySelector(`[data-who="${CSS.escape(had)}"]`)?.focus();
  const card = $('card'), r = s.roles[selected]; card.replaceChildren();
  if (r) {
    const dl = el('dl'), row = (k, v) => v && dl.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
    row('Status', STATE[r.state]); row(r.state === 'idle' ? 'Last job' : 'Job', r.task); if (r.state !== 'idle') row('Now', r.activity);
    row('Stage', { rework: 'Making a new version', approved: 'Working from an approved plan' }[r.phase]); if (selected !== 'orchestrator' && !demo) row('Jobs in 12 h', String(r.runs));
    card.append(el('h2', { textContent: nameOf(selected) }), el('p', { textContent: r.about }), dl);
  }
}
function log(s) {
  const list = $('log'); list.replaceChildren();
  if (!s.diary.length) list.append(el('li', { textContent: 'Nothing has happened yet today.' }));
  for (const d of [...s.diary].reverse()) list.append(el('li', {}, el('time', { textContent: d.at ? new Date(d.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '' }), el('b', { textContent: nameOf(d.role) }), d.text));
}
/* ---------- ask ---------- */
const IDEAS = ['A booking website for a dental clinic', 'Stock and billing software for a small shop', 'A CRM for a real estate agency'];
const MAX_IMAGES = 4, MAX_SIDE = 1568, MAX_BYTES = 5 * 2 ** 20, IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const input = $('text'); let images = [], busyNow = false, chatKey = '';
function ready() {
  $('send').hidden = busyNow; $('stop').hidden = !busyNow;
  $('send').disabled = !input.value.trim() && !images.length;
  $('attach').disabled = images.length >= MAX_IMAGES;
  $('count').textContent = images.length ? `${images.length} of ${MAX_IMAGES} images` : '';
}
function grow() { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 220)}px`; }
/* ---------- history ---------- */
const when = at => { const d = new Date(at), today = new Date().toDateString() === d.toDateString(); return today ? `Today ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : d.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
const aboutChat = h => [h.project && `projects/${h.project}`, when(h.at), `${h.count} ${h.count === 1 ? 'message' : 'messages'}`].filter(Boolean).join(' · ');
async function openChat(id) { if (await post('/api/open', { id })) { tab('ask'); input.focus(); } }
async function newChat() { if (await post('/api/new')) { tab('ask'); input.focus(); } }
let histKey = '';
function history(s) {
  const all = s.history || [], key = JSON.stringify([all, s.session, s.busy]); if (key === histKey) return; histKey = key;
  $('hist-busy').hidden = !s.busy; $('fresh2').disabled = s.busy;
  const box = $('hist'); box.replaceChildren();
  if (!all.length) box.append(el('li', { className: 'none', textContent: 'No chats yet. Each request you send from the Ask tab starts a chat, and it shows up here.' }));
  for (const h of all) {
    const open = h.id === s.session;
    const b = el('button', { type: 'button', disabled: s.busy && !open, onclick: () => open ? tab('ask') : openChat(h.id) },
      el('strong', { textContent: h.title || 'Untitled chat' }), el('small', { textContent: aboutChat(h) }), open ? el('span', { className: 'now', textContent: 'Open now' }) : '');
    if (open) b.setAttribute('aria-current', 'true');
    box.append(el('li', {}, b));
  }
}
$('fresh2').onclick = newChat;

function chat(s) {
  busyNow = s.busy; ready(); $('fresh').hidden = s.busy; $('bar').hidden = !s.chat.length;
  const now = (s.history || []).find(h => h.id === s.session);
  $('current').textContent = now ? (now.project ? `projects/${now.project}` : now.title) : '';
  const recent = s.chat.length ? [] : (s.history || []).slice(0, 3);
  const key = JSON.stringify([s.chat, s.busy, recent.map(h => [h.id, h.title, h.project])]); if (key === chatKey) return; chatKey = key;
  const box = $('chat'); box.replaceChildren();
  if (!s.chat.length) {
    box.append(el('div', { className: 'hello' }, el('h2', { textContent: 'What should the team make?' }),
      el('p', { textContent: 'Describe a website, an app or a system. Add screenshots or sketches if you have them. The orchestrator gives the work to the right agents, checks each result, and asks you when a decision is yours.' }),
      el('div', { className: 'ideas' }, ...IDEAS.map(t => { const b = el('button', { type: 'button', textContent: t }); b.onclick = () => { input.value = t; grow(); ready(); input.focus(); }; return b; })),
      recent.length ? el('div', { className: 'recent' }, el('h3', { textContent: 'Carry on with a past chat' }),
        ...recent.map(h => el('button', { type: 'button', disabled: s.busy, onclick: () => openChat(h.id) }, el('strong', { textContent: h.title || 'Untitled chat' }), el('small', { textContent: aboutChat(h) }))),
        (s.history || []).length > 3 ? el('button', { type: 'button', className: 'more', textContent: 'All chats', onclick: () => tab('hist') }) : '') : ''));
  }
  for (const m of s.chat) {
    const who = { you: 'You', orchestrator: 'Orchestrator', problem: 'Problem' }[m.from];
    // Uploaded images are deleted after a few days, so an old chat may point to an image that is gone.
    const gone = e => e.target.closest('a').replaceWith(el('span', { className: 'gone', textContent: 'Image deleted' }));
    const pics = (m.images || []).map(n => el('a', { href: `/uploads/${n}`, target: '_blank', rel: 'noopener' }, el('img', { src: `/uploads/${n}`, alt: 'Attached image', onerror: gone })));
    box.append(el('div', { className: `msg ${m.from}` }, el('b', { textContent: who }), pics.length ? el('div', { className: 'pics' }, ...pics) : '', m.text ? el('p', { textContent: m.text }) : ''));
  }
  if (s.busy) box.append(el('div', { className: 'working' }, el('span', { className: 'dots', ariaHidden: 'true' }, el('i'), el('i'), el('i')), 'The team is working. Watch the building to follow along.'));
  box.scrollTop = box.scrollHeight;
}
async function post(path, body = {}) {
  $('problem').textContent = '';
  try { const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(await r.text()); return true; }
  catch (e) { $('problem').textContent = e instanceof TypeError ? 'The office server is not running. Start it again, then send your request.' : e.message; return false; }
}
// Large pictures are made smaller here: Claude reads up to about 1568 pixels a side, and more only costs tokens.
const readURL = file => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(file); });
async function shrink(file) {
  const bmp = await createImageBitmap(file), k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  if (k === 1 && file.type !== 'image/gif' && file.size <= MAX_BYTES * .7) return readURL(file);
  const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', .9);
  return url.length * .75 > MAX_BYTES * .9 ? c.toDataURL('image/jpeg', .85) : url;
}
async function addImages(list) {
  $('problem').textContent = '';
  for (const file of list) {
    if (!IMAGE_TYPES.includes(file.type)) { $('problem').textContent = 'Only PNG, JPEG, WebP and GIF images can be added.'; continue; }
    if (images.length >= MAX_IMAGES) { $('problem').textContent = `You can add up to ${MAX_IMAGES} images.`; break; }
    try { images.push({ name: file.name || 'Pasted image', data: await shrink(file) }); }
    catch { $('problem').textContent = `${file.name || 'The image'} could not be read.`; }
  }
  thumbs(); ready();
}
function thumbs() {
  $('thumbs').replaceChildren(...images.map((img, i) => {
    const x = el('button', { type: 'button', className: 'x', textContent: '×', ariaLabel: `Remove ${img.name}`, title: 'Remove' });
    x.onclick = () => { images.splice(i, 1); thumbs(); ready(); input.focus(); };
    return el('figure', {}, el('img', { src: img.data, alt: img.name }), x);
  }));
}
$('attach').onclick = () => $('pick').click();
$('pick').onchange = e => { addImages([...e.target.files]); e.target.value = ''; };
input.oninput = () => { grow(); ready(); };
input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busyNow) $('ask').requestSubmit(); } };
input.onpaste = e => {
  const files = [...e.clipboardData.items].filter(i => i.kind === 'file' && i.type.startsWith('image/')).map(i => i.getAsFile());
  if (!files.length) return;
  if (!e.clipboardData.getData('text/plain')) e.preventDefault();
  addImages(files);
};
const drop = $('p-ask');
drop.ondragover = e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); $('box').classList.add('drag'); } };
drop.ondragleave = e => { if (!drop.contains(e.relatedTarget)) $('box').classList.remove('drag'); };
drop.ondrop = e => { e.preventDefault(); $('box').classList.remove('drag'); addImages([...e.dataTransfer.files]); };
$('ask').onsubmit = async e => {
  e.preventDefault(); const text = input.value.trim();
  if (busyNow || (!text && !images.length)) return;
  if (demo) stopDemo();
  $('send').disabled = true;
  if (await post('/api/send', { text, images: images.map(i => ({ data: i.data })) })) { input.value = ''; images = []; thumbs(); grow(); }
  ready();
};
$('stop').onclick = () => post('/api/stop'); $('fresh').onclick = newChat;

/* ---------- demo ---------- */
let demoTimer;
function stopDemo() { clearInterval(demoTimer); demo = 0; $('banner').hidden = true; $('demo').textContent = 'Watch a demo'; if (real) render(real); }
$('demo').onclick = () => {
  if (demo) return stopDemo(); if (!real) return;
  demo = Date.now(); $('banner').hidden = false; $('demo').textContent = 'Stop the demo';
  const tick = () => { const s = (Date.now() - demo) / 1000; if (s > DEMO_LENGTH) return stopDemo(); render(demoStatus(real, s)); };
  tick(); demoTimer = setInterval(tick, 500);
};

/* ---------- live connection ---------- */
const src = new EventSource('/events');
src.onmessage = e => { real = JSON.parse(e.data); if (!demo) render(real); else chat(real); };
src.onerror = () => { $('link').textContent = 'Not connected. Is the office server running?'; };
