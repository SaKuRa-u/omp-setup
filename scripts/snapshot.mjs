// Refresh home/ and snapshot-manifest.json from the host OMP profile. Stdlib only.
//   node scripts/snapshot.mjs [--source <home>] [--dry-run] [--force] [--verbose]
// Path/text exclusion rules are shared with verify-snapshot.mjs (checkPath/checkText).
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { lstat, mkdir, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPath, checkText } from './verify-snapshot.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const A = '.omp/agent';
const E = `${A}/ecosystem`;
const R = `${E}/runtime`;

// Include roots, relative to the host home. `only` filters the path relative to the root.
// shortcut: everything else in the old manifest is carried over ("tracked") while it still exists on the host;
// the huge pinned trees (sources/, capabilities/, measurements/, runtime/) are curated, not mirrored.
const ROOTS = [
  { dir: A, only: /^(?:AGENTS\.md|RULES\.md|WATCHDOG\.yml|config\.yml|mcp\.json|models\.yml)$/, shallow: true },
  { dir: `${A}/agents` }, { dir: `${A}/commands` }, { dir: `${A}/rules` }, { dir: `${A}/extensions` },
  { dir: E, only: /\.(?:md|json)$/, shallow: true },
  { dir: `${E}/taste-pack` },
  { dir: `${E}/spec-kit-preset` },
  { dir: `${R}/bin` },
  // MCP server sources (node_modules/vendor/state are excluded by the shared rules).
  { dir: `${R}/publish-or-perish/1.0.0`, only: /^[^/]+\.(?:mjs|json)$/, shallow: true },
  { dir: `${R}/rea-project-mcp.json` },
  { dir: `${R}/downloads`, only: /(?:SHA256SUMS|checksums\.txt)$/i },
  ...['chrome-devtools-mcp', 'shadcn'].map(n => ({ dir: `${R}/${n}`, only: /^[^/]+\/package(?:-lock)?\.json$/ })),
  ...['terraform', 'terraform-ls', 'terraform-mcp-server', 'mcp-grafana', 'gitleaks', 'trivy', 'osv-scanner']
    .map(n => ({ dir: `${R}/${n}`, only: /^[^/]+\/(?:LICENSE(?:\.txt)?|[^/]*SHA256SUMS)$/ })),
  { dir: `${E}/sources/emilkowalski-skills-f2a50de0df80919bea4a498af1c7d2b38bce5ebf` },
  { dir: `${E}/sources/better-auth-skills-20c9e88` },
  { dir: `${E}/sources/supabase-agent-skills-c9be0e9` },
  { dir: `${E}/sources/janestreet-agent_skills-45a7e47` },
  { dir: `${E}/sources/rigorpilot-skills-4703664`, only: /^(?:LICENSE[^/]*|NOTICE[^/]*|README\.md)$/, shallow: true },
];
// A skill directory that is not in the manifest yet is taken whole.
const SKILL_ROOTS = [`${A}/skills`, '.agents/skills'];

// Dated evidence stays on the host; only the baseline post-update-check.mjs compares against is published.
const MEASUREMENTS = `home/${E}/measurements/`;
const KEEP_MEASUREMENT = `${MEASUREMENTS}post-update-baseline.json`;
const published = dest => !dest.startsWith(MEASUREMENTS) || dest === KEEP_MEASUREMENT;

const REDACTIONS = [{
  match: /\/runtime\/semgrep\/[^/]+\/(?:binary-resolution|installed-artifacts)\.json$/,
  apply: text => text.replace(/eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/g, '[REDACTED_SIGNED_DOWNLOAD_TOKEN]'),
}, {
  // Measurements are not published; point routing-doc links at the last commit that carried them.
  match: /\/ecosystem\/SKILL-ROUTING\.md$/,
  apply: text => text.replace(/\]\(measurements\//g, '](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/'),
}];

const RULES = {
  'github-token': /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/,
  'provider-key': /\b(?:sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|hf_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35})/,
  'aws-access-key': /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  'private-key': /-----BEGIN [A-Z ]*PRIVATE KEY/,
  'jwt': /\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/,
  'url-credential': /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"`<>]+:[^\s/@'"`<>]+@/i,
  'bearer-token': /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/,
};
const GROWTH_LIMIT = 0.2;

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const ok = (path, isDir) => { try { checkPath(path, isDir); return true; } catch { return false; } };
const textOk = (bytes, path) => { try { checkText(bytes, path); return true; } catch { return false; } };
const stat = async p => lstat(p).catch(() => null);

function parseArgs(argv) {
  const o = { source: homedir(), dryRun: false, force: false, verbose: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--source') o.source = argv[++i];
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--force') o.force = true;
    else if (a === '--verbose') o.verbose = true;
    else { console.log('node scripts/snapshot.mjs [--source <home>] [--dry-run] [--force] [--verbose]'); process.exit(a === '--help' ? 0 : 2); }
  }
  if (!o.source) throw new Error('--source butuh nilai');
  o.source = resolve(o.source);
  return o;
}

// `dest` (snapshot path of dir) prunes excluded directories before descending.
async function* walk(dir, dest, shallow) {
  for (const name of await readdir(dir)) {
    const p = `${dir}/${name}`;
    const s = await stat(p);
    if (!s || s.isSymbolicLink()) continue; // junctions/symlinks are never snapshotted
    if (s.isDirectory()) { if (!shallow && (!dest || ok(`${dest}/${name}`, true))) yield* walk(p, dest && `${dest}/${name}`); }
    else if (s.isFile()) yield p;
  }
}

async function select(src, prev) {
  const sel = new Map(); // dest -> abs source path
  const skipped = [];
  const add = async (rel, abs) => {
    const dest = `home/${rel}`;
    if (!ok(dest)) return;
    if (published(dest)) sel.set(dest, abs);
  };
  const addTree = async (rel, only, shallow) => {
    const abs = `${src}/${rel}`;
    const s = await stat(abs);
    if (!s || s.isSymbolicLink()) return;
    if (s.isFile()) return add(rel, abs);
    if (!ok(`home/${rel}`, true)) return;
    for await (const f of walk(abs, `home/${rel}`, shallow)) {
      const sub = f.slice(abs.length + 1);
      if (only && !only.test(sub)) continue;
      await add(`${rel}/${sub}`, f);
    }
  };
  // tracked: carried over from the previous manifest while the host still has the file
  for (const dest of prev.keys()) {
    const abs = `${src}/${dest.slice(5)}`;
    const s = await stat(abs);
    if (s?.isFile() && ok(dest) && published(dest)) sel.set(dest, abs);
  }
  for (const r of ROOTS) await addTree(r.dir, r.only, r.shallow);
  await addTree(KEEP_MEASUREMENT.slice(5));
  const known = [...prev.keys()];
  for (const sr of SKILL_ROOTS) {
    const abs = `${src}/${sr}`;
    for (const name of await readdir(abs).catch(() => [])) {
      const s = await stat(`${abs}/${name}`);
      if (s?.isDirectory() && !known.some(p => p.startsWith(`home/${sr}/${name}/`))) await addTree(`${sr}/${name}`);
    }
  }
  return { sel, skipped };
}

function credentialAllowlist(manifest) {
  const set = new Set();
  const visit = v => {
    if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === 'object') {
      if (typeof v.path === 'string' && typeof v.rule === 'string' && typeof v.sha256 === 'string') set.add(`${v.path}|${v.rule}|${v.sha256}`);
      Object.values(v).forEach(visit);
    }
  };
  visit(manifest.credentialScan);
  return set;
}

function hostVersions(active, prev) {
  const grab = re => active.match(re)?.[1];
  const m = {
    omp: /OMP (\d[\w.]*)/, node: /Node (\d[\w.]*)/, bun: /Bun (\d[\w.]*)/, git: /Git (\d[\w.]*)/, gh: /gh (\d[\w.]*)/,
    python: /Python (\d[\w.]*)/, rtk: /RTK (\d[\w.]*)/,
    'rea-agents': /\| REA \| ([\d.]+)/, context7: /\| Context7 MCP \| ([\d.]+)/, semgrep: /\| Semgrep MCP \| ([\d.]+)/,
    'supermemory-sdk': /\| Supermemory SDK \| ([\d.]+)/, hyperframes: /\| HyperFrames \| ([\d.]+)/,
    last30days: /\| last30days \| ([\d.]+)/, graphify: /\| Graphify \| ([\d.]+)/, 'spec-kit': /\| Spec Kit \| ([\d.]+)/,
    'modern-web-guidance': /\| modern-web-guidance \| ([\d.]+)/, ars: /ARS ([\d.]+)/, 'impeccable-skill': /Impeccable ([\d.]+)/,
    'humanizer-id-skill': /Humanizer-ID ([\d.]+)/, 'stack-diagram-skill': /Stack Diagram ([\d.]+)/, 'antislop-skill': /antislop ([\d.]+)/,
    'seo-skills': /seo-\* ([\d.]+)/, e2e: /e2e ([\d.]+)/, 'e2e-web': /@e2e-dev\/web ([\d.]+)/,
    'chrome-devtools-mcp': /\| Chrome DevTools MCP \| ([\d.]+)/, shadcn: /\| shadcn MCP \| ([\d.]+)/,
    'terraform-mcp-server': /\| Terraform MCP \| ([\d.]+)/, 'mcp-grafana': /\| Grafana MCP \| ([\d.]+)/,
    'publish-or-perish': /\| Publish or Perish \| ([\d.]+)/, trivy: /Trivy ([\d.]+)/, 'osv-scanner': /osv-scanner ([\d.]+)/,
    gitleaks: /gitleaks ([\d.]+)/, terraform: /Terraform ([\d.]+) ·/, 'terraform-ls': /terraform-ls ([\d.]+)/,
  };
  const out = { ...prev };
  for (const [k, re] of Object.entries(m)) { const v = grab(re); if (v) out[k] = v; }
  return out;
}

async function main() {
  const opt = parseArgs(process.argv.slice(2));
  const manifestPath = join(root, 'snapshot-manifest.json');
  const manifestRaw = (await readFile(manifestPath, 'utf8')).replace(/^\uFEFF/, '');
  const manifest = JSON.parse(manifestRaw);
  const prev = new Map(manifest.files.map(f => [f.path, f]));
  const { sel } = await select(opt.source, prev);

  const allow = credentialAllowlist(manifest);
  const entries = [], writes = new Map(), findings = [], skippedBinary = [];
  let reviewed = 0;
  for (const [dest, abs] of [...sel].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const source = await readFile(abs);
    if (!textOk(source, dest)) { skippedBinary.push(dest); continue; }
    const old = prev.get(dest);
    const redactor = REDACTIONS.find(r => r.match.test(dest));
    let bytes = source;
    if (redactor) bytes = Buffer.from(redactor.apply(source.toString('utf8')), 'utf8');
    else if (old && old.sha256 !== old.sourceSha256) {
      // Hand-authored replacement (e.g. OMP-DOCS-MAP.md): keep the repo copy while the host file is unchanged.
      if (sha(source) !== old.sourceSha256) throw new Error(`Override manual kedaluwarsa, tinjau ulang: ${dest}`);
      bytes = await readFile(join(root, ...dest.split('/')));
    }
    const hash = sha(bytes);
    const text = bytes.toString('utf8');
    for (const [rule, re] of Object.entries(RULES)) {
      const m = re.exec(text);
      if (!m) continue;
      if (allow.has(`${dest}|${rule}|${hash}`)) { reviewed++; continue; }
      findings.push(`${dest}:${text.slice(0, m.index).split('\n').length} [${rule}]`);
    }
    entries.push({ path: dest, bytes: bytes.length, sha256: hash, sourceSha256: sha(source) });
    if (!old || old.sha256 !== hash) writes.set(dest, bytes);
  }
  if (findings.length) {
    console.error(`GAGAL: ${findings.length} kecocokan pola kredensial (nilai tidak dicetak). Tinjau; jika palsu, catat path+rule+sha256 di credentialScan.reviewedExamples:\n${findings.join('\n')}`);
    process.exit(1);
  }

  const keep = new Set(entries.map(e => e.path));
  const removed = new Set([...prev.keys()].filter(p => !keep.has(p)));
  for await (const f of walk(join(root, 'home'))) {
    const rel = f.slice(root.length + 1).replaceAll('\\', '/');
    if (!keep.has(rel)) removed.add(rel);
  }
  const added = [...writes.keys()].filter(p => !prev.has(p));
  const updated = [...writes.keys()].filter(p => prev.has(p));
  if (added.length > prev.size * GROWTH_LIMIT && !opt.force) {
    console.error(`GAGAL: ${added.length} berkas baru melebihi ${GROWTH_LIMIT * 100}% dari ${prev.size}. Periksa daftar root atau gunakan --force.`);
    process.exit(1);
  }

  const show = (label, list) => {
    console.log(`${label}: ${list.length}`);
    for (const p of opt.verbose ? list : list.slice(0, 15)) console.log(`  ${p}`);
    if (!opt.verbose && list.length > 15) console.log(`  ... +${list.length - 15} lagi (--verbose)`);
  };
  show('Ditambah', added); show('Diperbarui', updated); show('Dihapus', [...removed]);
  if (skippedBinary.length) show('Dilewati (bukan teks UTF-8)', skippedBinary);
  console.log(`Total berkas: ${prev.size} -> ${entries.length}; kredensial: 0 tak terklasifikasi, ${reviewed} tinjauan lama cocok.`);
  const changes = added.length + updated.length + removed.size;
  if (!changes) return console.log('Tidak ada perubahan.');
  if (opt.dryRun) return console.log('--dry-run: tidak ada yang ditulis.');

  for (const [dest, bytes] of writes) {
    const out = join(root, ...dest.split('/'));
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, bytes);
  }
  const dirs = new Set();
  for (const rel of removed) {
    await unlink(join(root, ...rel.split('/')));
    for (let d = dirname(rel); d !== 'home'; d = dirname(d)) dirs.add(d);
  }
  for (const d of [...dirs].sort((a, b) => b.length - a.length)) {
    const abs = join(root, ...d.split('/'));
    if (existsSync(abs) && !(await readdir(abs)).length) await rmdir(abs);
  }

  const now = new Date();
  const active = await readFile(`${opt.source}/${E}/ACTIVE.md`, 'utf8').catch(() => '');
  const versions = hostVersions(active, manifest.versions);
  const entry = {
    date: now.toISOString().slice(0, 10),
    added: added.length, updated: updated.length, removed: removed.size,
    generator: 'scripts/snapshot.mjs',
    hostVersions: versions,
    credentialsCaptured: false,
    credentialScan: { filesScanned: entries.length, rules: Object.keys(RULES), unclassifiedMatches: 0, reviewedFalsePositives: reviewed },
    verification: { snapshot: 'node scripts/verify-snapshot.mjs --self-test && node scripts/verify-snapshot.mjs', idempotent: 'node scripts/snapshot.mjs --dry-run reports 0 changes', cleanMachineRestore: 'not-tested' },
  };
  const hist = manifest.snapshotUpdateHistory ?? [];
  const last = manifest.snapshotUpdate;
  if (last && !hist.some(h => h.date === last.date && h.added === last.added)) hist.push(last);
  hist.push(entry);
  const excluded = 'pinned runtime binaries/archives (runtime/downloads, *.exe), runtime node/bun, hyperframes npm-cache, host-dl artifacts, ecosystem/staging, ecosystem/backups, ecosystem/secrets';
  const next = {
    ...manifest, files: entries, versions, updatedAt: now.toISOString(),
    excluded: manifest.excluded.includes(excluded) ? manifest.excluded : [...manifest.excluded, excluded],
    credentialScan: {
      ...manifest.credentialScan,
      latestScoped: {
        date: entry.date, scope: 'All selected text files by scripts/snapshot.mjs before writing; run fails on any unreviewed match. No raw values printed.',
        filesScanned: entries.length, rules: Object.keys(RULES), unclassifiedMatches: 0,
        limit: 'Pattern screening, not a guarantee of secret absence or a full security audit.',
      },
    },
    snapshotUpdate: entry, snapshotUpdateHistory: hist,
  };
  const eol = manifestRaw.includes('\r\n') ? '\r\n' : '\n';
  const json = JSON.stringify(next, null, 2).replaceAll('\n', eol) + (manifestRaw.endsWith('\n') ? eol : '');
  await writeFile(manifestPath, json);
  console.log('Manifest ditulis. Jalankan: node scripts/verify-snapshot.mjs');
}

main().catch(e => { console.error(`Snapshot gagal: ${e.message}`); process.exit(1); });
