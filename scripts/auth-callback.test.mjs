import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/api/callback/[[path]].js';

const env = { GITHUB_OAUTH_CLIENT_ID: 'id', GITHUB_OAUTH_CLIENT_SECRET: 'secret' };
const get = (query, cookie) => new Request(`https://x.test/api/callback/?${query}`, { headers: cookie ? { cookie } : {} });
const body = async (res) => (await res.text()).replaceAll('\\"', '"');

test('a login whose state does not match the cookie is refused and never reaches GitHub', async () => {
  let called = false;
  globalThis.fetch = async () => ((called = true), Response.json({ access_token: 'tok' }));
  for (const [query, cookie] of [['code=c&state=a', 'cms_oauth_state=b'], ['code=c&state=a', ''], ['code=c', 'cms_oauth_state=a'], ['state=a', 'cms_oauth_state=a']]) {
    const text = await body(await onRequestGet({ request: get(query, cookie), env }));
    assert.match(text, /authorization:github:error/);
    assert.doesNotMatch(text, /tok/);
  }
  assert.equal(called, false);
});

test('a matching state swaps the code for a token', async () => {
  globalThis.fetch = async () => Response.json({ access_token: 'tok' });
  const text = await body(await onRequestGet({ request: get('code=c&state=a', 'cms_oauth_state=a'), env }));
  assert.match(text, /authorization:github:success/);
  assert.match(text, /"token":"tok"/);
});
