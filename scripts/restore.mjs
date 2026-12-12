#!/usr/bin/env node
// Restore the OMP environment from this repo onto a (fresh) Windows device. Stdlib only.
// Default is a DRY RUN; pass --apply to change anything. See bootstrap/README.md.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { isUtf8 } from 'node:buffer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const isWin = process.platform === 'win32';
const USAGE = `Usage: node scripts/restore.mjs [--apply] [--home <dir>] [--only payload|tools|post] [--skip <id,...>]
  (default)    dry run: verifies and reports, writes nothing
  --apply      perform changes
  --home       target home (default: ${os.homedir()})
  --only       run a single step: payload (copy home/**), tools (install components), post (post-update-check + pending list)
  --skip       comma list of component ids; "verify" skips the snapshot integrity check`;

// ---------- args ----------
const args = process.argv.slice(2);
const opt = { apply: false, home: os.homedir(), only: null, skip: new Set() };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const val = () => args[++i] ?? die(`${a} needs a value\n${USAGE}`);
  if (a === '--apply') opt.apply = true;
  else if (a === '--home') opt.home = path.resolve(val());
  else if (a === '--only') { opt.only = val(); if (!['payload', 'tools', 'post'].includes(opt.only)) die(`--only: payload|tools|post\n${USAGE}`); }
  else if (a === '--skip') val().split(',').filter(Boolean).forEach(s => opt.skip.add(s));
  else if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
  else die(`Unknown argument ${a}\n${USAGE}`);
}
function die(msg) { console.error(msg); process.exit(2); }

const fwd = p => p.replace(/\\/g, '/');
const home = fwd(opt.home).replace(/\/$/, '');
const agent = `${home}/.omp/agent`;
const runtime = `${agent}/ecosystem/runtime`;
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const backupDir = `${agent}/ecosystem/backups/restore-${stamp}`;
const ex = v => typeof v === 'string' ? v.replaceAll('{runtime}', runtime).replaceAll('{agent}', agent).replaceAll('{home}', home)
  : Array.isArray(v) ? v.map(ex) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ex(x)])) : v;
const sha256 = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const mkdir = p => fs.mkdirSync(p, { recursive: true });
const log = (...a) => console.log(...a);

const manifest = JSON.parse(fs.readFileSync(path.join(repo, 'snapshot-manifest.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(path.join(repo, 'bootstrap/components.json'), 'utf8'));
const components = spec.components.map(ex);
const ids = new Set(components.map(c => c.id));
for (const s of opt.skip) if (s !== 'verify' && !ids.has(s)) log(`warning: --skip ${s} matches no component`);

// ---------- process helpers ----------
const q = a => /[\s&|<>^()"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a;
function envWith(extra = {}) {
  const env = { ...process.env, ...spec.telemetry.userEnv, ...extra };
  const key = Object.keys(env).find(k => k.toLowerCase() === 'path') ?? 'PATH';
  env[key] = [...ex(spec.verifyPath), env[key]].filter(Boolean).map(p => isWin ? p.replace(/\//g, '\\') : p).join(path.delimiter);
  return env;
}
// Commands run through cmd.exe on Windows so npm.cmd / shims resolve; `direct` bypasses the shell (no %VAR% expansion).
function run(argv, { cwd, env, timeout = 300000, direct = false } = {}) {
  const base = { cwd, env: envWith(env), timeout, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 };
  const r = isWin && !direct
    ? spawnSync([q(argv[0].includes('/') ? argv[0].replace(/\//g, '\\') : argv[0]), ...argv.slice(1).map(q)].join(' '), { ...base, shell: true })
    : spawnSync(argv[0], argv.slice(1), base);
  return { code: r.status ?? -1, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim(), error: r.error };
}
const must = (argv, o) => { const r = run(argv, o); if (r.code !== 0) throw new Error(`${argv.join(' ')} -> exit ${r.code}: ${r.out.slice(-400)}`); return r; };

// ---------- verification ----------
function verify(c) {
  const v = c.verify;
  if (v.file) {
    if (!fs.existsSync(v.file.path)) return { ok: false, detail: `missing ${v.file.path}` };
    if (v.file.sha256 && sha256(v.file.path) !== v.file.sha256) return { ok: false, detail: 'sha256 mismatch' };
    return { ok: true, detail: 'file present' };
  }
  if (v.manual) return { ok: false, detail: 'manual check' };
  if (v.cwd && !fs.existsSync(v.cwd)) return { ok: false, detail: 'not installed' };
  const r = run(v.cmd, { cwd: v.cwd, env: { ...c.telemetry.env, ...v.env } });
  const hit = r.out.includes(v.expect);
  return { ok: hit, detail: hit ? v.expect : r.error ? `not runnable (${r.error.code ?? r.error.message})` : `expected "${v.expect}", got "${r.out.split('\n')[0].slice(0, 60)}"` };
}

// ---------- payload ----------
function payloadStep() {
  const srcUser = manifest.sourceHome.split(/[\\/]/).filter(Boolean).at(-1);
  const re = new RegExp(`([A-Za-z]):(\\\\\\\\|\\\\|/)Users\\2${srcUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'gi');
  const target = (sep) => sep === '/' ? home : home.replace(/\//g, sep === '\\\\' ? '\\\\' : '\\');
  const noRewrite = /^\.omp\/agent\/ecosystem\/(measurements|sources)\//;
  const stats = { files: 0, new: 0, overwrite: 0, same: 0, rewritten: 0 };
  const samples = [];
  const made = new Set();
  for (const f of manifest.files) {
    const rel = f.path.replace(/^home\//, '');
    const dest = `${home}/${rel}`;
    let data = fs.readFileSync(path.join(repo, f.path));
    stats.files++;
    if (!noRewrite.test(rel) && !data.includes(0) && isUtf8(data)) {
      const s = data.toString('utf8'), r = s.replace(re, (_m, _d, sep) => target(sep));
      if (r !== s) { data = Buffer.from(r, 'utf8'); stats.rewritten++; }
    }
    const exists = fs.existsSync(dest);
    if (exists && fs.readFileSync(dest).equals(data)) { stats.same++; continue; }
    exists ? stats.overwrite++ : stats.new++;
    if (exists && samples.length < 8) samples.push(rel);
    if (!opt.apply) continue;
    if (exists) { const b = `${backupDir}/${rel}`; mkdir(path.dirname(b)); fs.copyFileSync(dest, b); }
    const dir = path.dirname(dest);
    if (!made.has(dir)) { mkdir(dir); made.add(dir); }
    fs.writeFileSync(dest, data);
  }
  log(`payload: ${stats.files} files | new ${stats.new} | overwrite ${stats.overwrite} | unchanged ${stats.same} | path-rewritten ${stats.rewritten}${opt.apply ? '' : ' (dry run: nothing written)'}`);
  if (samples.length) log(`  existing files that ${opt.apply ? `were backed up to ${backupDir}` : 'would be backed up'} (first ${samples.length}): ${samples.join(', ')}`);
}

// ---------- installers ----------
async function download(url, sha, dest) {
  mkdir(path.dirname(dest));
  if (fs.existsSync(dest) && sha256(dest) === sha) return;
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`download ${url} -> HTTP ${res.status}`);
  const h = createHash('sha256'), tmp = `${dest}.part`, ws = fs.createWriteStream(tmp);
  for await (const chunk of res.body) { h.update(chunk); if (!ws.write(chunk)) await once(ws, 'drain'); }
  await new Promise((ok, bad) => ws.end(e => e ? bad(e) : ok()));
  const got = h.digest('hex');
  if (got !== sha) { fs.rmSync(tmp, { force: true }); throw new Error(`sha256 mismatch for ${url}: expected ${sha}, got ${got}`); }
  fs.renameSync(tmp, dest);
}
function extract(archive, to, flags = '-xf') {
  mkdir(to);
  if (isWin) must([path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe'), flags, archive, '-C', to], { direct: true });
  else must(flags === '-xzf' ? ['tar', '-xzf', archive, '-C', to] : ['unzip', '-oq', archive, '-d', to]);
}
function checkIntegrity(dir, integrity = {}) {
  const lock = JSON.parse(fs.readFileSync(`${dir}/package-lock.json`, 'utf8'));
  for (const [name, want] of Object.entries(integrity)) {
    const got = lock.packages?.[`node_modules/${name}`]?.integrity;
    if (got !== want) throw new Error(`integrity mismatch for ${name}: expected ${want}, got ${got}`);
  }
}
const NPM = ['--ignore-scripts', '--no-audit', '--no-fund'];
const installers = {
  async prereq(c) {
    const i = c.install;
    if (i.winget) must(['winget', 'install', '--id', i.winget.id, '--version', i.winget.version, ...i.winget.args]);
    else { await download(i.download.url, i.download.sha256, i.download.saveAs); must(['msiexec', ...i.msiexec.map(a => a === '{download}' ? i.download.saveAs.replace(/\//g, '\\') : a)]); }
  },
  async release(c) {
    const i = c.install;
    if (i.archive === 'file') await download(i.url, i.sha256, i.dest);
    else {
      const zip = `${runtime}/downloads/${path.basename(i.url)}`;
      await download(i.url, i.sha256, zip);
      extract(zip, i.extractTo);
    }
    for (const x of i.copy ?? []) { mkdir(path.dirname(x.to)); fs.copyFileSync(x.from, x.to); }
    for (const x of i.files ?? []) { mkdir(path.dirname(x.path)); fs.writeFileSync(x.path, x.content); }
    for (const s of i.shims ?? []) {
      mkdir(`${runtime}/bin`);
      fs.writeFileSync(`${runtime}/bin/${s.name}.cmd`, `@echo off\r\n"%~dp0..\\${s.target.replace(/\//g, '\\')}" %*\r\n`);
    }
  },
  async 'npm-global'(c) {
    for (const p of c.install.packages) must(['npm', 'install', '-g', p, ...NPM]);
    const root = must(['npm', 'root', '-g']).out;
    for (const [pkg, want] of Object.entries(c.install.integrity ?? {})) {
      const name = pkg.replace(/@[^@/]+$/, '');
      const lock = path.join(root, '.package-lock.json');
      const got = JSON.parse(fs.readFileSync(lock, 'utf8')).packages?.[`node_modules/${name}`]?.integrity;
      if (got !== want) throw new Error(`integrity mismatch for ${pkg}: expected ${want}, got ${got}`);
    }
  },
  async 'npm-prefix'(c) {
    const { mode, dir, packages, integrity } = c.install;
    mkdir(dir);
    if (mode === 'ci') {
      if (!fs.existsSync(`${dir}/package-lock.json`)) throw new Error(`${dir}/package-lock.json missing: run --only payload first`);
      must(['npm', 'ci', ...NPM], { cwd: dir });
    } else if (mode === 'install') {
      must(['npm', 'install', ...packages, '--save-exact', ...NPM], { cwd: dir });
      checkIntegrity(dir, integrity);
    } else {
      must(['npm', 'pack', packages[0], '--pack-destination', dir], { cwd: dir });
      const tgz = `${dir}/${packages[0].replace(/^@/, '').replace('/', '-').replace(/@(?=[^@]*$)/, '-')}.tgz`;
      const got = `sha512-${createHash('sha512').update(fs.readFileSync(tgz)).digest('base64')}`;
      if (got !== integrity[packages[0]]) throw new Error(`integrity mismatch for ${packages[0]}`);
      extract(tgz, dir, '-xzf');
    }
  },
  async 'python-venv'(c) {
    const { dir, python, lock, mkdirs } = c.install;
    const py = `${dir}/venv/Scripts/python.exe`;
    if (!fs.existsSync(py)) must([python, '-m', 'venv', `${dir}/venv`]);
    if (lock) must([py, '-m', 'pip', 'install', '--disable-pip-version-check', '--require-hashes', '--only-binary=:all:', '--no-deps', '-r', lock]);
    for (const d of mkdirs ?? []) mkdir(d);
  },
  async cmd(c) { must(c.install.cmd); },
};
const route = { prereq: 'prereq', 'github-release': 'release', 'hashicorp-release': 'release', 'npm-global': 'npm-global', 'npm-prefix': 'npm-prefix', 'python-venv': 'python-venv', 'uv-tool': 'cmd', 'go-install': 'cmd' };
const manualKinds = new Set(['vendor-manual', 'oauth-login', 'secret', 'payload']);

// ---------- User PATH / env (HKCU) ----------
function regGet(name) {
  const r = run(['reg', 'query', 'HKCU\\Environment', '/v', name], { direct: true });
  const m = r.code === 0 && r.out.match(new RegExp(`^\\s*${name}\\s+(REG_\\w+)\\s*(.*)$`, 'mi'));
  return m ? { type: m[1], value: m[2] } : null;
}
function userEnvStep() {
  const canWrite = isWin && path.resolve(opt.home).toLowerCase() === path.resolve(os.homedir()).toLowerCase();
  const before = {}, changes = [];
  const pathNow = regGet('Path');
  const parts = (pathNow?.value ?? '').split(';').filter(Boolean);
  const added = [];
  for (const e of spec.userPath.map(p => ex(p).replace(/\//g, '\\'))) {
    if (!parts.some(p => p.replace(/[\\/]+$/, '').toLowerCase() === e.toLowerCase())) { parts.push(e); added.push(e); }
  }
  // One PATH write with every missing entry; separate writes would each start from the old value.
  if (added.length) changes.push({ name: 'Path', type: pathNow?.type ?? 'REG_EXPAND_SZ', value: parts.join(';'), what: `append ${added.join(', ')}` });
  for (const [k, v] of Object.entries(spec.telemetry.userEnv).map(([k, v]) => [k, ex(v)])) if (regGet(k)?.value !== v) changes.push({ name: k, type: 'REG_SZ', value: v, what: `set ${k}=${v}` });
  if (!changes.length) return log('user PATH/env: already set');
  if (!opt.apply || !canWrite) return log(`user PATH/env: ${opt.apply ? 'NOT changed (--home differs from the real home or not Windows); do manually' : 'would'}: ${changes.map(c => c.what).join('; ')}`);
  mkdir(backupDir);
  for (const c of changes) before[c.name] = regGet(c.name);
  fs.writeFileSync(`${backupDir}/user-env-before.json`, JSON.stringify(before, null, 2));
  for (const c of changes) must(['reg', 'add', 'HKCU\\Environment', '/v', c.name, '/t', c.type, '/d', c.value, '/f'], { direct: true });
  log(`user PATH/env: ${changes.map(c => c.what).join('; ')} (previous values: ${backupDir}/user-env-before.json). Open a new terminal to pick them up.`);
}

// ---------- tools ----------
const results = new Map();
function table() {
  const rows = components.filter(c => results.has(c.id)).map(c => [c.id, c.kind, c.version.slice(0, 22), results.get(c.id).status, results.get(c.id).detail]);
  const w = [0, 1, 2, 3].map(i => Math.max(...rows.map(r => r[i].length), 4));
  for (const r of rows) log(`${r[0].padEnd(w[0])}  ${r[1].padEnd(w[1])}  ${r[2].padEnd(w[2])}  ${r[3].padEnd(w[3])}  ${r[4]}`);
  const n = {}; for (const { status } of results.values()) n[status] = (n[status] ?? 0) + 1;
  log(`\n${Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(' | ')}`);
}
function prereqs() {
  for (const c of components.filter(c => c.kind === 'prereq' && !opt.skip.has(c.id))) {
    const v = verify(c);
    results.set(c.id, { status: v.ok ? 'skipped-ok' : 'missing', detail: v.detail, ok: v.ok });
  }
  log('prereqs: ' + components.filter(c => c.kind === 'prereq').map(c => `${c.id}=${results.get(c.id)?.ok ? 'ok' : 'MISSING/OTHER VERSION'}`).join(' '));
}
async function toolsStep() {
  for (const c of components) {
    const set = (status, detail) => results.set(c.id, { status, detail });
    if (opt.skip.has(c.id)) { set('skipped', '--skip'); continue; }
    const bad = (c.requires ?? []).find(r => results.get(r)?.status === 'failed');
    if (bad) { set('failed', `dependency ${bad} failed`); continue; }
    const v = verify(c);
    if (v.ok) { set('skipped-ok', v.detail); continue; }
    if (manualKinds.has(c.kind)) { set('manual', v.detail); continue; }
    if (!opt.apply) { set('would-install', v.detail); continue; }
    log(`installing ${c.id} ${c.version} ...`);
    try {
      await installers[route[c.kind]](c);
      const after = verify(c);
      set(after.ok ? 'installed' : 'failed', after.ok ? after.detail : `installed but verify failed: ${after.detail}`);
    } catch (e) { set('failed', String(e.message).split('\n')[0].slice(0, 200)); }
  }
  userEnvStep();
}

// ---------- post ----------
function postCheck() {
  const check = `${runtime}/post-update-check.mjs`;
  if (!opt.apply) return log(`dry run: would run node ${check}`);
  log('running post-update-check ...');
  const r = spawnSync(process.execPath, [check], { stdio: 'inherit', env: envWith() });
  if (r.status !== 0) log(`warning: post-update-check exited ${r.status} (expected while OAuth logins and secrets are pending)`);
}
function pending() {
  const manual = components.filter(c => results.get(c.id)?.status === 'manual');
  if (!manual.length) return log('\nNo pending manual steps.');
  log('\nPending manual steps:');
  for (const c of manual) {
    log(`- [${c.kind}] ${c.id}`);
    for (const line of c.install.manual ?? [c.install.note ?? 'run --only payload']) log(`    ${line}`);
  }
}

// ---------- main ----------
log(`restore ${opt.apply ? 'APPLY' : 'DRY RUN'} -> ${home}${opt.only ? ` (only ${opt.only})` : ''}`);
if (!opt.skip.has('verify')) {
  log('preflight: verifying snapshot integrity (about a minute) ...');
  const r = spawnSync(process.execPath, [path.join(repo, 'scripts/verify-snapshot.mjs')], { stdio: 'inherit' });
  if (r.status !== 0) die('preflight failed: snapshot does not match its manifest; aborting.');
}
if (!opt.only || opt.only === 'tools') prereqs();
if (!opt.only || opt.only === 'payload') payloadStep();
if (!opt.only || opt.only === 'tools') await toolsStep();
const post = !opt.only || opt.only === 'post';
if (opt.only === 'post') for (const c of components) { const v = verify(c); if (!v.ok && manualKinds.has(c.kind)) results.set(c.id, { status: 'manual', detail: v.detail }); }
if (post) postCheck();
if (results.size) { log(''); table(); }
if (post) pending();
const failed = components.filter(c => c.required && results.get(c.id)?.status === 'failed');
if (failed.length) { console.error(`\nRequired components failed: ${failed.map(c => c.id).join(', ')}`); process.exitCode = 1; }
