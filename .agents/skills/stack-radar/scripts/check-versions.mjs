#!/usr/bin/env node
// Live version lookup. Needs Node 18+ and network access. No dependencies.
// Usage:
//   node check-versions.mjs next react zod        npm packages
//   node check-versions.mjs --package ./package.json   compare a project with latest
//   node check-versions.mjs --pypi django fastapi  PyPI packages
//   node check-versions.mjs --eol postgresql nodejs    runtime and database support dates
import { readFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const mode = args[0]?.startsWith('--') ? args.shift() : '--npm';
const get = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

async function npm(name, declared) {
  const data = await get(`https://registry.npmjs.org/${name.replace('/', '%2F')}`);
  const latest = data['dist-tags'].latest;
  const meta = data.versions[latest];
  const notes = [];
  if (meta.deprecated) notes.push('DEPRECATED');
  if (latest.includes('-')) {
    const stable = Object.keys(data.versions)
      .filter((v) => !v.includes('-') && !data.versions[v].deprecated)
      .sort((a, b) => new Date(data.time[b]) - new Date(data.time[a]))[0];
    notes.push(`"latest" is a PRERELEASE, newest stable is ${stable ?? 'none'}`);
  }
  if (meta.engines?.node) notes.push(`node ${meta.engines.node}`);
  const peers = Object.entries(meta.peerDependencies ?? {})
    .filter(([p]) => ['react', 'typescript', 'vite', 'next', 'vue', 'eslint'].includes(p))
    .map(([p, r]) => `${p} ${r}`);
  if (peers.length) notes.push(`peers: ${peers.join(', ')}`);
  const from = declared ? `${declared} -> ` : '';
  return `${name}  ${from}${latest}  (${data.time[latest].slice(0, 10)})${notes.length ? '  | ' + notes.join(' | ') : ''}`;
}

const pypi = async (name) => {
  const { info } = await get(`https://pypi.org/pypi/${name}/json`);
  return `${name}  ${info.version}  | python ${info.requires_python || 'any'}`;
};

const eol = async (name) => {
  const rows = await get(`https://endoflife.date/api/${name}.json`);
  return [name, ...rows.slice(0, 5).map((r) => `  ${r.cycle}  latest ${r.latest}  lts ${r.lts}  end of life ${r.eol}`)].join('\n');
};

let jobs;
if (mode === '--package') {
  const pkg = JSON.parse(await readFile(args[0] ?? 'package.json', 'utf8'));
  const deps = Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })
    .filter(([, range]) => !/^(workspace|file|link|git|https?|npm):/.test(range));
  jobs = deps.map(([n, range]) => [n, () => npm(n, range)]);
} else {
  const lookup = { '--npm': npm, '--pypi': pypi, '--eol': eol }[mode];
  if (!lookup || !args.length) {
    console.error('Usage: check-versions.mjs [--npm|--pypi|--eol] <name...>  or  --package <package.json>');
    process.exit(2);
  }
  jobs = args.map((n) => [n, () => lookup(n)]);
}

let failed = 0;
for (let i = 0; i < jobs.length; i += 10) {
  const lines = await Promise.all(jobs.slice(i, i + 10).map(async ([name, run]) => {
    try { return await run(); } catch (err) { failed++; return `${name}  LOOKUP FAILED: ${err.message}`; }
  }));
  console.log(lines.join('\n'));
}
process.exitCode = failed ? 1 : 0;
