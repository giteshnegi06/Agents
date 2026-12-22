// Local server for the office page. No packages needed.
// It reads the activity logs that Claude Code writes on this computer and sends a short status to the page.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(process.env.OFFICE_PROJECT || path.join(HERE, '..'));
const PORT = Number(process.env.PORT || 4317);
const LOGS = process.env.OFFICE_LOGS || path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects', PROJECT.replace(/[^a-zA-Z0-9]/g, '-'));
const UPLOADS = path.join(PROJECT, 'projects', '_uploads');
const RECENT = 12 * 3600e3;
const STALE = 10 * 60e3, WAIT = 60 * 60e3;

/* ---------- team ---------- */
function readTeam() {
  const team = {};
  const dir = path.join(PROJECT, '.claude', 'agents');
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (!f.endsWith('.md')) continue;
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    const get = k => (text.match(new RegExp(`^${k}:\\s*(.+)$`, 'm')) || [])[1]?.trim();
    const id = get('name');
    if (id) team[id] = { about: get('description') || '' };
  }
  return team;
}

/* ---------- log reading ---------- */
const clip = (s, n = 70) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const base = p => clip(String(p || 'a file').split(/[\\/]/).pop(), 40);

function describe(name, input = {}) {
  switch (name) {
    case 'Read': return `Reading ${base(input.file_path)}`;
    case 'Write': return `Writing ${base(input.file_path)}`;
    case 'Edit': return `Editing ${base(input.file_path)}`;
    case 'Glob': case 'Grep': return 'Searching the files';
    case 'Bash': case 'PowerShell': return clip(input.description || 'Running a command', 60);
    case 'Agent': case 'Task': return `Briefing ${clip(input.subagent_type || 'an agent', 30)}`;
    case 'SendMessage': return 'Sending notes to an agent';
    case 'WebSearch': return 'Searching the web';
    case 'WebFetch': return 'Reading a web page';
    case 'AskUserQuestion': return 'Waiting for your answer';
    case 'Skill': return 'Reading a skill';
    default: return /browser|chrome/i.test(name) ? 'Using the browser' : 'Using a tool';
  }
}

class Log {
  constructor(file) { this.file = file; this.offset = 0; this.rest = ''; this.busy = false; this.activity = ''; this.phase = ''; this.pending = new Map(); this.started = 0; this.mtime = 0; }
  update() {
    let st; try { st = fs.statSync(this.file); } catch { return; }
    this.mtime = st.mtimeMs;
    if (st.size < this.offset) { this.offset = 0; this.rest = ''; }
    if (st.size === this.offset) return;
    let from = this.offset, cut = false;
    if (!from && st.size > 3e6) { from = st.size - 2e6; cut = true; }
    const fd = fs.openSync(this.file, 'r');
    const buf = Buffer.alloc(st.size - from);
    const n = fs.readSync(fd, buf, 0, buf.length, from);
    fs.closeSync(fd);
    // Keep only whole lines, so a half-written character or record waits for the next read.
    const end = buf.lastIndexOf(10, n - 1);
    if (end < 0) return;
    this.offset = from + end + 1;
    const lines = buf.toString('utf8', 0, end).split('\n');
    if (cut) lines.shift();
    for (const line of lines) { if (line) { try { this.record(JSON.parse(line)); } catch { /* unknown record */ } } }
  }
  record(r) {
    const at = Date.parse(r.timestamp) || 0;
    if (r.type === 'system' && r.subtype === 'stop_hook_summary') { this.busy = false; return; }
    const c = r.message?.content;
    if (r.type === 'assistant' && Array.isArray(c)) {
      for (const b of c) {
        if (b.type === 'tool_use') { this.activity = describe(b.name, b.input); this.pending.set(b.id, b.name); }
        else if (b.type === 'thinking') this.activity = 'Thinking';
        else if (b.type === 'text') this.activity = 'Writing a reply';
      }
      this.busy = !r.isApiErrorMessage && (r.message.stop_reason === 'tool_use' || r.message.stop_reason == null);
      if (!this.busy) this.pending.clear();
    } else if (r.type === 'user') {
      if (Array.isArray(c) && c.some(b => b.type === 'tool_result')) { for (const b of c) this.pending.delete(b.tool_use_id); return; }
      const text = typeof c === 'string' ? c : (c || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
      if (text.startsWith('<local-command') || text.startsWith('<command-name>')) return;
      if (text.startsWith('[Request interrupted')) { this.busy = false; this.pending.clear(); return; }
      const head = text.slice(0, 400);
      if (/NEW VERSION NEEDED/.test(head)) this.phase = 'rework';
      else if (/APPROVED PLAN/.test(head)) this.phase = 'approved';
      this.started ||= at; this.busy = true; this.activity = 'Reading the request';
    }
  }
  get waiting() { return [...this.pending.values()].includes('AskUserQuestion'); }
}

const logs = new Map();
const logFor = f => { if (!logs.has(f)) logs.set(f, new Log(f)); const l = logs.get(f); l.update(); return l; };
const list = d => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };

function scan() {
  const now = Date.now(), runs = [];
  for (const e of list(LOGS)) {
    const full = path.join(LOGS, e.name);
    if (e.isFile() && e.name.endsWith('.jsonl')) {
      if (now - fs.statSync(full).mtimeMs > RECENT) continue;
      const l = logFor(full);
      const sid = path.basename(full, '.jsonl'), mine = job && sid === session, over = ended.get(sid);
      const live = mine || (l.busy && !(over && l.mtime <= over + 3000) && (now - l.mtime < (l.pending.size ? WAIT : STALE) || l.waiting));
      runs.push({ role: 'orchestrator', main: true, key: full, state: live ? (l.waiting ? 'waiting' : 'working') : 'idle', activity: l.activity, task: '', phase: '', at: l.mtime });
    } else if (e.isDirectory()) {
      const sub = path.join(full, 'subagents');
      for (const m of list(sub)) {
        if (!m.name.endsWith('.meta.json')) continue;
        const mf = path.join(sub, m.name), jf = mf.replace(/\.meta\.json$/, '.jsonl');
        try {
          const mt = fs.statSync(mf).mtimeMs;
          if (now - Math.max(mt, fs.existsSync(jf) ? fs.statSync(jf).mtimeMs : 0) > RECENT) continue;
          const meta = JSON.parse(fs.readFileSync(mf, 'utf8'));
          const l = logFor(jf);
          const resumed = l.mtime > mt + 2000 && l.busy;
          const over = ended.get(e.name);
          const live = (!meta.finished || resumed) && !(over && l.mtime <= over + 3000) && now - l.mtime < (l.pending.size ? WAIT : STALE);
          runs.push({ role: meta.agentType || 'visitor', key: jf, state: live ? 'working' : 'idle', activity: l.activity, task: clip(meta.description, 80), phase: l.phase, at: l.mtime, finished: !!meta.finished });
        } catch { /* file is being written */ }
      }
    }
  }
  return runs;
}

/* ---------- chat history ---------- */
// Each request from the office page is a Claude Code session with its own log, so past chats are read back from those logs.
// Only sessions that the office page started count: their first request ends with MARK.
const MARK = 'This request comes from the office page.';
const PICS = '\n\nAttached images.', IMAGE_ONLY = 'Look at the attached images and tell me what you can make from them.';
const UPLOAD = /projects\/_uploads\/([0-9a-f-]+\.(?:png|jpg|gif|webp))/g, FOLDER = /(?:^|[\\/\s`'"(])projects[\\/]([a-zA-Z0-9][\w.-]*)/;
class Past {
  constructor(file) { this.file = file; this.reset(); }
  reset() { this.offset = 0; this.office = null; this.msgs = []; this.reply = null; this.title = ''; this.project = ''; this.mtime = 0; }
  update() {
    let st; try { st = fs.statSync(this.file); } catch { return; }
    if (st.size < this.offset) this.reset();
    this.mtime = st.mtimeMs;
    if (this.office === false) return;
    const fd = fs.openSync(this.file, 'r');
    try {
      // Until the first request is read, read a little: most logs in the folder are not office chats.
      let size = this.office === null ? 2 ** 19 : st.size - this.offset;
      while (this.offset < st.size && this.office !== false) {
        const buf = Buffer.alloc(Math.min(size, st.size - this.offset));
        const n = fs.readSync(fd, buf, 0, buf.length, this.offset);
        const end = buf.lastIndexOf(10, n - 1);
        if (end < 0) { if (buf.length < st.size - this.offset) { size *= 2; continue; } break; }
        this.offset += end + 1;
        for (const line of buf.toString('utf8', 0, end).split('\n')) { if (line) { try { this.record(JSON.parse(line)); } catch { /* unknown record */ } } }
        size = st.size - this.offset;
      }
    } finally { fs.closeSync(fd); }
  }
  record(r) {
    if (r.isSidechain) return;
    const c = r.message?.content, at = Date.parse(r.timestamp) || 0;
    if (r.type === 'user' && !r.isMeta) {
      if (Array.isArray(c) && c.some(b => b.type === 'tool_result')) return;
      const text = typeof c === 'string' ? c : (c || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
      // Notes from background agents and Claude Code itself start with a tag. They are not the user's words.
      if (!text.trim() || text.startsWith('<') || text.startsWith('[Request interrupted')) return;
      if (this.office === null) this.office = text.includes(MARK);
      if (!this.office) return;
      this.close();
      const images = [...text.matchAll(UPLOAD)].map(m => m[1]);
      let t = text; for (const cut of ['\n\n' + MARK, PICS]) { const i = t.indexOf(cut); if (i >= 0) t = t.slice(0, i); }
      t = t.trim(); if (images.length && t === IMAGE_ONLY) t = '';
      this.title ||= clip(t || 'Images', 90);
      this.msgs.push({ from: 'you', text: t.slice(0, 12000), images, at });
    } else if (r.type === 'assistant' && this.office && Array.isArray(c)) {
      for (const b of c) {
        // The last text of a turn is the answer that the page showed.
        if (b.type === 'text' && b.text.trim()) { this.reply = { from: r.isApiErrorMessage ? 'problem' : 'orchestrator', text: b.text.slice(0, 12000), images: [], at }; this.find(b.text); }
        else if (b.type === 'tool_use') this.find(b.input?.file_path || b.input?.path || '');
      }
    }
  }
  find(s) { if (this.project) return; const m = FOLDER.exec(String(s)); if (m && m[1] !== '_uploads') this.project = m[1]; }
  close() { if (this.reply) this.msgs.push(this.reply); this.reply = null; }
  get chat() { return this.reply ? [...this.msgs, this.reply] : this.msgs; }
}
const pasts = new Map();
function past(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const f = path.join(LOGS, id + '.jsonl');
  if (!pasts.has(f)) pasts.set(f, new Past(f));
  const p = pasts.get(f); p.update(); return p.office ? p : null;
}
function history() {
  const out = [];
  for (const e of list(LOGS)) {
    if (!e.isFile() || !e.name.endsWith('.jsonl')) continue;
    const id = path.basename(e.name, '.jsonl'), p = past(id);
    if (p) out.push({ id, title: p.title, project: p.project, at: p.mtime, count: p.chat.length });
  }
  return out.sort((a, b) => b.at - a.at).slice(0, 50);
}

/* ---------- status ---------- */
const diary = []; const before = new Map(); let first = true;
function note(role, text, at = Date.now()) { diary.push({ role, text, at }); if (diary.length > 80) diary.shift(); }

function status() {
  const team = readTeam(), roles = {};
  for (const [id, t] of Object.entries(team)) roles[id] = { about: t.about, member: true, state: 'idle', activity: '', task: '', phase: '', runs: 0, last: 0, active: 0 };
  const runs = scan().sort((a, b) => a.at - b.at);
  for (const r of runs) {
    const x = roles[r.role] ||= { about: 'Visiting agent, not part of the team.', member: false, state: 'idle', activity: '', task: '', phase: '', runs: 0, last: 0, active: 0 };
    if (!r.main) x.runs++;
    if (r.state !== 'idle') {
      x.active++;
      if (x.state !== 'waiting') Object.assign(x, { state: r.state, activity: r.activity, task: r.task, phase: r.phase });
    } else if (x.state === 'idle') { x.task = r.task; x.phase = ''; if (r.at > x.last) x.last = r.at; }
    if (!r.main) {
      const was = before.get(r.key);
      if (first) { if (r.state === 'idle') note(r.role, `Finished: ${r.task}`, r.at); }
      else if (r.state === 'working' && was !== 'working') note(r.role, `${r.phase === 'rework' ? 'Making a new version' : 'Started'}: ${r.task}`);
      else if (r.state === 'idle' && was === 'working') note(r.role, `${r.finished ? 'Finished' : 'Stopped'}: ${r.task}`);
      before.set(r.key, r.state);
    }
  }
  first = false;
  return { project: path.basename(PROJECT), roles, diary: diary.slice(-40), chat, busy: !!job, session, history: history() };
}

/* ---------- requests to the orchestrator ---------- */
const chat = []; let job = null, session = null; const ended = new Map();
const say = (from, text, images = []) => { chat.push({ from, text: String(text).slice(0, 12000), images, at: Date.now() }); if (chat.length > 60) chat.shift(); };

function findClaude() {
  if (process.env.OFFICE_CLAUDE) return process.env.OFFICE_CLAUDE;
  if (process.platform !== 'win32') return 'claude';
  try {
    const hits = execFileSync('where', ['claude'], { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
    const exe = hits.find(h => /\.exe$/i.test(h)); if (exe) return exe;
    // The npm shim starts this program. Starting it directly needs no shell.
    for (const h of hits) { const real = path.join(path.dirname(h), 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe'); if (fs.existsSync(real)) return real; }
    return hits.find(h => /\.cmd$/i.test(h)) || 'claude';
  } catch { return 'claude'; }
}

/* ---------- images ---------- */
const MAX_IMAGES = 4, MAX_BYTES = 5 * 2 ** 20;
// Uploaded images are only needed while the team works on a request, so old ones are deleted.
const KEEP_DAYS = Number(process.env.OFFICE_KEEP_DAYS || 7);
function cleanUploads() {
  if (job) return; // the running request may still need its images
  const cut = Date.now() - KEEP_DAYS * 864e5;
  for (const e of list(UPLOADS)) {
    if (!e.isFile() || !/^[0-9a-f-]+\.(png|jpg|gif|webp)$/.test(e.name)) continue;
    const f = path.join(UPLOADS, e.name);
    try { if (fs.statSync(f).mtimeMs < cut) fs.unlinkSync(f); } catch { /* already gone */ }
  }
}
// The file's first bytes decide its type, never the name or the type the browser claims.
const KINDS = [
  ['png', b => b.length > 8 && b.readUInt32BE(0) === 0x89504E47],
  ['jpg', b => b.length > 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF],
  ['gif', b => b.toString('latin1', 0, 4) === 'GIF8'],
  ['webp', b => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'],
];
const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
function saveImages(list) {
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.length > MAX_IMAGES) throw new Error(`Add up to ${MAX_IMAGES} images.`);
  const files = list.map(img => {
    const m = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/]+=*)$/.exec(typeof img?.data === 'string' ? img.data : '');
    if (!m) throw new Error('One of the images could not be read. Add it again.');
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > MAX_BYTES) throw new Error('Each image must be 5 MB or smaller.');
    const kind = KINDS.find(([, test]) => test(buf));
    if (!kind) throw new Error('Only PNG, JPEG, GIF and WebP images can be added.');
    return [buf, kind[0]];
  });
  fs.mkdirSync(UPLOADS, { recursive: true });
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  return files.map(([buf, ext], i) => {
    const name = `${stamp}-${crypto.randomBytes(3).toString('hex')}-${i + 1}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS, name), buf);
    return name;
  });
}

function send(text, images = []) {
  say('you', text, images);
  const pics = images.length ? `\n\nAttached images. Open each one with the Read tool, and give the paths to the agents that need them. These copies are deleted after ${KEEP_DAYS} days, so copy an image into the project folder if the project needs to keep it:\n${images.map(n => `- projects/_uploads/${n}`).join('\n')}` : '';
  text = (text || 'Look at the attached images and tell me what you can make from them.') + pics;
  const exe = findClaude();
  const args = ['-p', '--agent', 'orchestrator', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--strict-mcp-config'];
  if (session) args.push('--resume', session);
  const prompt = session ? text : `${text}\n\nThis request comes from the office page. Put the project files in a new folder under projects/. Question dialogs do not work here, so write your questions as your reply and stop.`;
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (k === 'CLAUDECODE' || k.startsWith('CLAUDE_CODE_')) delete env[k];
  // The request itself goes in through stdin, never through the command line.
  const script = /\.m?js$/.test(exe), cmd = /\.cmd$/i.test(exe);
  const p = script ? spawn(process.execPath, [exe, ...args], { cwd: PROJECT, env }) : spawn(cmd ? `"${exe}"` : exe, args, { cwd: PROJECT, env, shell: cmd, windowsHide: true });
  job = p; let buf = '', err = '', answered = false, stopped = false;
  p.stopByUser = () => { stopped = true; if (process.platform === 'win32') spawn('taskkill', ['/pid', String(p.pid), '/t', '/f'], { windowsHide: true }); else p.kill(); };
  p.stdin.on('error', () => {}); p.stdin.end(prompt);
  p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
  p.stdout.on('data', d => {
    buf += d; const lines = buf.split('\n'); buf = lines.pop();
    for (const line of lines) {
      let r; try { r = JSON.parse(line); } catch { continue; }
      if (/^[0-9a-f-]{36}$/i.test(r.session_id || '') && !r.is_error) session = r.session_id;
      if (r.type === 'result') { answered = true; say(r.is_error ? 'problem' : 'orchestrator', r.is_error ? explain(r.result || 'The request failed.') : (r.result || 'Done.')); }
    }
  });
  p.stderr.on('data', d => { err = (err + d).slice(-2000); });
  const end = msg => { if (job !== p) return; job = null; if (session) ended.set(session, Date.now()); if (stopped) say('problem', 'You stopped this request.'); else if (!answered) say('problem', explain(msg || err || 'The request ended without an answer.')); };
  p.on('error', e => end(e.code === 'ENOENT' ? 'Claude Code was not found on this computer. Install it, then try again.' : e.message));
  p.on('close', () => end());
}
const explain = t => /\b(authenticat\w*|oauth|not logged in|log ?in required|401)\b/i.test(t) && t.length < 400 ? 'Claude Code is not signed in. Open a terminal, run "claude auth login", then send your request again.' : t;

/* ---------- web ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const clients = new Set(); let lastSent = '';

function push() {
  let s; try { s = JSON.stringify(status()); } catch (e) { console.error('Status failed:', e.message); return; }
  if (s === lastSent) return;
  lastSent = s; for (const c of clients) c.write(`data: ${s}\n\n`);
}

const server = http.createServer((req, res) => {
  try { handle(req, res); } catch { if (!res.headersSent) { res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Bad request'); } }
});
function handle(req, res) {
  const done = (code, body = '', type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'" }); res.end(body); };
  // Only pages on this computer may use the server.
  if (!HOSTS.has(req.headers.host)) return done(403, 'Forbidden');
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST') {
    let origin = ''; try { origin = new URL(req.headers.origin).host; } catch { /* missing */ }
    if (!HOSTS.has(origin) || !/^application\/json/.test(req.headers['content-type'] || '')) return done(403, 'Forbidden');
    let body = ''; req.setEncoding('utf8');
    // Images make a request large, so only a request to the team may be big.
    const limit = url.pathname === '/api/send' ? 30e6 : 20000;
    req.on('data', d => { body += d; if (body.length > limit) { done(413, 'The images are too large. Add smaller ones.'); req.destroy(); } });
    req.on('end', () => { try { answer(); } catch { if (!res.headersSent) done(400, 'Bad request'); } });
    const answer = () => {
      let b; try { b = JSON.parse(body || '{}'); } catch { return done(400, 'Bad request'); }
      if (url.pathname === '/api/send') {
        const text = typeof b.text === 'string' ? b.text.trim() : '';
        if (job) return done(409, 'The team is still working on your last request.');
        let images; try { images = saveImages(b.images); } catch (e) { return done(400, e.message); }
        if (!text && !images.length) return done(400, 'Write a request first.');
        send(text, images); push(); return done(202);
      }
      if (url.pathname === '/api/stop') { job?.stopByUser(); return done(202); }
      if (url.pathname === '/api/new') { if (job) return done(409, 'Stop the current request first.'); session = null; chat.length = 0; push(); return done(202); }
      if (url.pathname === '/api/open') {
        // The next request then goes on in that chat, with everything the orchestrator already knows.
        if (job) return done(409, 'Stop the current request first.');
        const p = past(typeof b.id === 'string' ? b.id : '');
        if (!p) return done(404, 'That chat was not found. It may have been deleted.');
        session = b.id; chat.length = 0; chat.push(...p.chat.slice(-60)); push(); return done(202);
      }
      done(404);
    };
    return;
  }
  if (url.pathname.startsWith('/uploads/')) {
    const name = url.pathname.slice(9), ext = /^[0-9a-f-]+\.(png|jpg|gif|webp)$/.exec(name)?.[1];
    if (!ext) return done(404, 'Not found');
    return fs.readFile(path.join(UPLOADS, name), (e, data) => e ? done(404, 'Not found') : done(200, data, IMAGE_TYPES[ext]));
  }
  if (url.pathname === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    clients.add(res); req.on('close', () => clients.delete(res));
    lastSent = lastSent || JSON.stringify(status()); res.write(`data: ${lastSent}\n\n`); return;
  }
  const root = path.join(HERE, 'public');
  const file = path.normalize(path.join(root, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
  if (!file.startsWith(root + path.sep)) return done(403, 'Forbidden');
  fs.readFile(file, (e, data) => e ? done(404, 'Not found') : done(200, data, TYPES[path.extname(file)] || 'application/octet-stream'));
}
function cleanUp() { if (!job) return; if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(job.pid), '/t', '/f'], { windowsHide: true }); else job.kill(); job = null; }
process.on('exit', cleanUp);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { cleanUp(); process.exit(0); });
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is in use. The office may already be open at http://localhost:${PORT}` : e.message); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => { console.log(`Office open at http://localhost:${PORT}\nWatching ${PROJECT}`); push(); setInterval(push, 800); cleanUploads(); setInterval(cleanUploads, 3600e3); setInterval(() => { for (const c of clients) c.write(': ok\n\n'); }, 20000); });
