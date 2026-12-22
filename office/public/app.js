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
const TABS = ['ask', 'team', 'log'];
function tab(name, focus) { for (const t of TABS) { const on = t === name, b = $('t-' + t); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('p-' + t).hidden = !on; if (on && focus) b.focus(); } }
TABS.forEach((t, i) => { $('t-' + t).onclick = () => tab(t); $('t-' + t).onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) tab(TABS[(i + d + 3) % 3], true); }; });
function choose(id) { selected = scene.selected = selected === id ? null : id; if (shown) { team(shown); } }

for (const s of STAGES) { const li = el('li', { textContent: s.name }); li.style.setProperty('--c', s.color); li.dataset.id = s.id; $('relay').append(li); }

function render(s) {
  shown = s; scene.apply(s.roles);
  const busy = Object.entries(s.roles).filter(([, r]) => r.state !== 'idle');
  for (const li of $('relay').children) { const on = busy.some(([id]) => TEAM[id]?.stage === li.dataset.id); li.classList.toggle('on', on); on ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); }
  $('link').textContent = busy.length ? `${busy.length} ${busy.length === 1 ? 'agent' : 'agents'} working now` : 'Everyone is on a break';
  team(s); log(s); chat(s);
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
let chatKey = '';
function chat(s) {
  $('send').disabled = s.busy; $('stop').hidden = !s.busy; $('fresh').hidden = s.busy || !s.chat.length;
  const key = JSON.stringify([s.chat, s.busy]); if (key === chatKey) return; chatKey = key;
  const box = $('chat'); box.replaceChildren();
  if (!s.chat.length) box.append(el('p', { className: 'empty', textContent: 'Describe a website, an app or a system. The orchestrator gives the work to the right agents, checks each result, and asks you when a decision is yours.' }));
  for (const m of s.chat) box.append(el('div', { className: `msg ${m.from}` }, el('b', { textContent: { you: 'You', orchestrator: 'Orchestrator', problem: 'Problem' }[m.from] }), el('p', { textContent: m.text })));
  if (s.busy) box.append(el('p', { className: 'empty', textContent: 'The team is working on it. Watch the building to follow along.' }));
  box.scrollTop = box.scrollHeight;
}
async function post(path, body = {}) {
  $('problem').textContent = '';
  try { const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(await r.text()); return true; }
  catch (e) { $('problem').textContent = e instanceof TypeError ? 'The office server is not running. Start it again, then send your request.' : e.message; return false; }
}
$('ask').onsubmit = async e => { e.preventDefault(); const text = $('text').value.trim(); if (!text) { $('problem').textContent = 'Write a request first.'; $('text').focus(); return; } if (demo) stopDemo(); if (await post('/api/send', { text })) $('text').value = ''; };
$('stop').onclick = () => post('/api/stop'); $('fresh').onclick = () => post('/api/new');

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
