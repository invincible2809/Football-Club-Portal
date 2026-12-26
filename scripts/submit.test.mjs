import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/submit.js';

const env = { RESEND_API_KEY: 'k', FORM_TO_EMAIL: 'club@example.com', TURNSTILE_SECRET: 's' };
const post = (fields) => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return new Request('https://x.test/api/submit', { method: 'POST', body });
};
// Fake the two outside services: Turnstile says `human`, Resend always accepts.
const fakeFetch = (human, sent = []) => async (url, init) => {
  if (String(url).includes('turnstile')) return Response.json({ success: human });
  sent.push(JSON.parse(init.body));
  return Response.json({ id: '1' });
};

test('with a Turnstile secret, a form without a passing token is rejected and nothing is emailed', async () => {
  const sent = [];
  globalThis.fetch = fakeFetch(false, sent);
  const res = await onRequestPost({ request: post({ message: 'hi', 'cf-turnstile-response': 'bad' }), env });
  assert.equal(res.status, 400);
  assert.equal(sent.length, 0);
});

test('a passing token sends the email without the token in it', async () => {
  const sent = [];
  globalThis.fetch = fakeFetch(true, sent);
  const res = await onRequestPost({ request: post({ message: 'hi', 'cf-turnstile-response': 'ok' }), env });
  assert.equal(res.status, 200);
  assert.equal(sent[0].text, 'message: hi');
});

test('more than 30 fields is rejected', async () => {
  globalThis.fetch = fakeFetch(true);
  const many = Object.fromEntries(Array.from({ length: 31 }, (_, i) => [`f${i}`, 'v']));
  assert.equal((await onRequestPost({ request: post(many), env: { ...env, TURNSTILE_SECRET: '' } })).status, 400);
});

test('FORM_TO_EMAIL may list several addresses, separated by commas', async () => {
  const sent = [];
  globalThis.fetch = fakeFetch(true, sent);
  const res = await onRequestPost({ request: post({ message: 'hi' }), env: { ...env, TURNSTILE_SECRET: '', FORM_TO_EMAIL: 'a@x.test, b@x.test ,' } });
  assert.equal(res.status, 200);
  assert.deepEqual(sent[0].to, ['a@x.test', 'b@x.test']);
});
