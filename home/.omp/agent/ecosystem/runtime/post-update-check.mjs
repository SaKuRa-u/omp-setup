// Run after an OMP auto-update: node post-update-check.mjs [--save-baseline]
// Compares native skill discovery with the saved baseline and handshakes every MCP server in mcp.json.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const agentDir = fileURLToPath(new URL('../../', import.meta.url));
const baselinePath = fileURLToPath(new URL('../measurements/post-update-baseline.json', import.meta.url));

function rpcLines(command, args, opts, requests, until, timeoutMs) {
  return new Promise(resolve => {
    const child = spawn(command, args, { ...opts, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    const seen = new Map();
    let buffer = '';
    const finish = () => { clearTimeout(timer); child.kill(); resolve(seen); };
    const timer = setTimeout(finish, timeoutMs);
    child.on('error', finish);
    child.stdout.on('data', chunk => {
      buffer += chunk;
      let index;
      while ((index = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, index); buffer = buffer.slice(index + 1);
        try { const message = JSON.parse(line); if (message.id !== undefined) seen.set(String(message.id), message); } catch {}
        if (until(seen)) finish();
      }
    });
    for (const request of requests) child.stdin.write(JSON.stringify(request) + '\n');
  });
}

const version = await new Promise(resolve => {
  const child = spawn('omp', ['--version'], { windowsHide: true });
  let out = ''; child.stdout.on('data', d => { out += d; }); child.on('close', () => resolve(out.trim())); child.on('error', () => resolve('unavailable'));
});

const discovery = await rpcLines('omp', ['--mode', 'rpc', '--no-session', '--no-title'], { cwd: mkdtempSync(join(tmpdir(), 'omp-check-')) },
  [{ id: 'c1', type: 'get_available_commands' }], seen => seen.has('c1'), 120000);
const commands = discovery.get('c1')?.data?.commands ?? [];
const skills = commands.map(c => c.name).filter(n => n.startsWith('skill:')).map(n => n.slice(6)).sort();

const mcpConfig = JSON.parse(readFileSync(join(agentDir, 'mcp.json'), 'utf8')).mcpServers;
const mcp = {};
for (const [name, server] of Object.entries(mcpConfig)) {
  if (server.enabled === false) { mcp[name] = 'disabled'; continue; }
  if (server.url) {
    // Remote MCP: tools/list needs an initialized session; a reachable server answering 401 just awaits OAuth on first use.
    const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
    try {
      const init = await fetch(server.url, { method: 'POST', headers, signal: AbortSignal.timeout(30000), body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'omp-post-update-check', version: '1' } } }) });
      if (init.status === 401) { mcp[name] = 'pending-login'; continue; }
      const session = init.headers.get('mcp-session-id');
      if (session) headers['mcp-session-id'] = session;
      await init.text();
      const list = await fetch(server.url, { method: 'POST', headers, signal: AbortSignal.timeout(30000), body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) });
      const text = await list.text();
      const json = JSON.parse(text.startsWith('{') ? text : text.split('\n').find(l => l.startsWith('data:'))?.slice(5) ?? '{}');
      mcp[name] = json.result?.tools?.length ?? `http-${list.status}`;
    } catch { mcp[name] = 'no-response'; }
    continue;
  }
  const env = { ...process.env };
  for (const [key, value] of Object.entries(server.env ?? {})) env[key] = value.replace('${PATH}', process.env.PATH ?? '');
  const seen = await rpcLines(server.command, server.args ?? [], { cwd: server.cwd, env }, [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'omp-post-update-check', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  ], seen => seen.has('2'), 90000);
  const tools = seen.get('2')?.result?.tools;
  mcp[name] = tools ? tools.length : 'no-response';
}

const result = { checkedAt: new Date().toISOString(), version, skillCount: skills.length, mcp };
const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : null;
if (baseline) {
  result.addedSkills = skills.filter(s => !baseline.skills.includes(s));
  result.removedSkills = baseline.skills.filter(s => !skills.includes(s));
  result.mcpChanged = Object.keys({ ...mcp, ...baseline.mcp }).filter(k => mcp[k] !== baseline.mcp[k]).map(k => `${k}: ${baseline.mcp[k]} -> ${mcp[k]}`);
}
const ok = skills.length > 0 && Object.values(mcp).every(v => typeof v === 'number' || v === 'disabled' || v === 'pending-login')
  && !(result.removedSkills?.length) && !(result.mcpChanged?.length);
result.status = ok ? 'ok' : 'attention';
if (process.argv.includes('--save-baseline')) writeFileSync(baselinePath, JSON.stringify({ ...result, skills }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
process.exitCode = ok ? 0 : 1;
