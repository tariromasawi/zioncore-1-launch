import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSharedApiHealth } from './api-health';

test('checks the shared API without credentials', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async (_input, _init) =>
    new Response(JSON.stringify({ status: 'ok' }), { headers: { 'content-type': 'application/json' } }));
  await checkSharedApiHealth();
  assert.equal(fetchMock.mock.calls[0].arguments[0], '/api/healthz');
  assert.equal(fetchMock.mock.calls[0].arguments[1]?.credentials, 'omit');
});

test('rejects failures and unexpected health responses', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    new Response(JSON.stringify({ status: 'unavailable' }), { headers: { 'content-type': 'application/json' } }));
  await assert.rejects(checkSharedApiHealth(), /unexpected health response/);
  fetchMock.mock.mockImplementation(async () => new Response('unavailable', { status: 503 }));
  await assert.rejects(checkSharedApiHealth());
});
