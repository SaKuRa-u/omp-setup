import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import { test } from 'node:test';
import { searchScopus } from './scopus.mjs';

const dummyKey = 'synthetic-scopus-test-key-not-a-real-credential';
function credential(t, failure = null) {
  t.mock.method(childProcess, 'execFile', (_exe, _args, _options, callback) => {
    queueMicrotask(() => callback(failure, failure ? '' : dummyKey, ''));
    return { kill() {} };
  });
}
function response(entries, total = entries.length) {
  return new Response(JSON.stringify({ 'search-results': {
    'opensearch:totalResults': String(total), entry: entries,
  } }));
}

test('a Scopus result preserves identity and first-author limits without exposing the key', async t => {
  credential(t);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.origin, 'https://api.elsevier.com');
    assert.equal(url.pathname, '/content/search/scopus');
    assert.equal(url.searchParams.has('apiKey'), false);
    assert.equal(url.toString().includes(dummyKey), false);
    assert.equal(options.headers['X-ELS-APIKey'], dummyKey);
    assert.equal(options.redirect, 'error');
    return response([{ 'dc:identifier': 'SCOPUS_ID:12345', eid: '2-s2.0-12345',
      'dc:title': 'Synthetic ZTA study', 'dc:creator': 'Author, A.',
      'prism:publicationName': 'Synthetic Journal', 'prism:coverDate': '2025-06-01',
      'prism:doi': '10.1234/synthetic', 'citedby-count': '7',
    }], 12);
  });
  const result = await searchScopus({ query: 'TITLE("zero trust")', max_results: 5 });
  assert.equal(result.total_results, 12);
  assert.equal(result.returned, 1);
  assert.deepEqual(result.records[0], { scopus_id: 'SCOPUS_ID:12345', eid: '2-s2.0-12345',
    title: 'Synthetic ZTA study', first_author: 'Author, A.', journal: 'Synthetic Journal',
    cover_date: '2025-06-01', doi: '10.1234/synthetic', cited_by: 7 });
  assert.equal(JSON.stringify(result).includes(dummyKey), false);
});

test('zero matches are distinct from malformed or partial output', async t => {
  credential(t);
  t.mock.method(globalThis, 'fetch', async () => response([{ error: 'Result set was empty' }], 0));
  const empty = await searchScopus({ query: 'TITLE("absent synthetic study")' });
  assert.equal(empty.total_results, 0);
  assert.deepEqual(empty.records, []);
  for (const body of [response([], 3), response([{ 'dc:identifier': 'SCOPUS_ID:1' }], 1),
    new Response('{"error":"unexpected"}'), new Response('not-json')]) {
    globalThis.fetch.mock.mockImplementation(async () => body);
    await assert.rejects(searchScopus({ query: 'zero trust' }), e => e.code === 'scopus-invalid-output');
  }
});

test('access errors do not expose provider diagnostics or retry', async t => {
  credential(t);
  for (const [status, code] of [[400, 'scopus-query-invalid'], [401, 'scopus-authentication'],
    [403, 'scopus-access-denied'], [429, 'scopus-rate-limited'], [500, 'scopus-unavailable']]) {
    let requests = 0;
    t.mock.method(globalThis, 'fetch', async () => {
      requests++;
      return new Response(dummyKey, { status });
    });
    await assert.rejects(searchScopus({ query: 'zero trust' }), e => {
      assert.equal(requests, 1);
      assert.equal(e.message.includes(dummyKey), false);
      return e.code === code;
    });
    t.mock.restoreAll();
    credential(t);
  }
});

test('secrets in unexpected success output or network failures cannot reach callers', async t => {
  credential(t);
  t.mock.method(globalThis, 'fetch', async () => response([{ 'dc:identifier': 'SCOPUS_ID:1', 'dc:title': dummyKey }]));
  await assert.rejects(searchScopus({ query: 'zero trust' }), e => e.code === 'scopus-invalid-output' && !e.message.includes(dummyKey));
  globalThis.fetch.mock.mockImplementation(async () => { throw new Error(dummyKey); });
  await assert.rejects(searchScopus({ query: 'zero trust' }), e => e.code === 'scopus-unavailable' && !e.message.includes(dummyKey));
});

test('missing DPAPI key cannot silently fall back to GUI, env or a public source', async t => {
  credential(t, new Error('synthetic decrypt failure'));
  t.mock.method(globalThis, 'fetch', async () => { assert.fail('No request without credential'); });
  await assert.rejects(searchScopus({ query: 'zero trust' }), e => e.code === 'scopus-credential-unavailable');
});

test('requests cannot inject credentials, destinations or unbounded counts', async t => {
  t.mock.method(childProcess, 'execFile', () => { assert.fail('Invalid request must not read credential'); });
  for (const input of [{ query: '' }, { query: 'a\nb' }, { query: 'a'.repeat(501) },
    { query: 'zero trust', max_results: 0 }, { query: 'zero trust', max_results: 51 },
    { query: 'zero trust', api_key: dummyKey }, { query: 'zero trust', endpoint: 'https://example.com' }]) {
    await assert.rejects(searchScopus(input));
  }
});
