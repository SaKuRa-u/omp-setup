import { test, expect } from 'bun:test';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadScope } from './lib/memory-policy.ts';
import { recordIds, readRegistry } from './memory.ts';

test('unmapped repositories keep their own stable scope across descendants', async () => {
  const root = await mkdtemp(join(tmpdir(), 'omp-memory-scope-'));
  try {
    const a = join(root, 'a');
    const b = join(root, 'b');
    await mkdir(join(a, '.git'), { recursive: true });
    await mkdir(join(a, 'src'), { recursive: true });
    await mkdir(join(b, '.git'), { recursive: true });
    const first = await loadScope({ cwd: a });
    const child = await loadScope({ cwd: join(a, 'src') });
    const second = await loadScope({ cwd: b });
    expect(first.namespace).toBe(child.namespace);
    expect(first.namespace).not.toBe(second.namespace);
    expect(first.namespace).toMatch(/^omp_auto_[a-f0-9]{24}$/);
    expect(first.recallNamespaces).toEqual([first.namespace, 'omp_global']);
    first.canWrite('capture');
    const isolated = await loadScope({ cwd: root });
    expect(isolated.namespace).not.toBe(first.namespace);
    const global = await loadScope({ global: true, cwd: b });
    global.canWrite('capture');
    global.canWrite('update');
    expect(() => global.canWrite('forget')).toThrow();
    expect(() => global.canWrite('delete-doc')).toThrow();
    const existing = await loadScope({ cwd: 'C:/Users/Indrimeilla-PC/orca/projects/Onboarding' });
    expect(existing.namespace).toBe('omp_onboarding');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('ID registry keeps the latest action per namespace/id and skips selftest', async () => {
  const root = await mkdtemp(join(tmpdir(), 'omp-memory-ids-'));
  const path = join(root, 'ids.json');
  try {
    expect(await readRegistry(path)).toEqual({});
    expect(await recordIds('omp_global', ['preference_a'], 'capture', path, 't1')).toBe('recorded');
    expect(await recordIds('omp_onboarding', ['preference_a'], 'capture', path, 't2')).toBe('recorded');
    expect(await recordIds('omp_global', ['preference_a'], 'update', path, 't3')).toBe('recorded');
    expect(await recordIds('omp_global', ['preference_a'], 'delete-doc', path, 't4')).toBe('recorded');
    expect(await recordIds('omp_selftest', ['synthetic'], 'capture', path)).toBe('skipped');
    expect(await readRegistry(path)).toEqual({
      'omp_global/preference_a': { id: 'preference_a', namespace: 'omp_global', action: 'delete-doc', at: 't4' },
      'omp_onboarding/preference_a': { id: 'preference_a', namespace: 'omp_onboarding', action: 'capture', at: 't2' },
    });
    expect(await recordIds('omp_global', ['x'], 'capture', join(root, 'missing-dir', 'ids.json'))).toBe('failed');
  } finally { await rm(root, { recursive: true, force: true }); }
});
