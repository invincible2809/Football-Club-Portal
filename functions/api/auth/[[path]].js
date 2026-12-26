// Step 1 of the /admin/ login: send the committee member to GitHub to sign in.
// Asks GitHub for `public_repo` only (enough for a public repo); set GITHUB_OAUTH_SCOPE=repo if the repo is ever made private.
// Cloudflare Pages Function. Needs GITHUB_OAUTH_CLIENT_ID (and _SECRET for step 2) – see README → "Admin login".
export function onRequestGet({ request, env }) {
  if (!env.GITHUB_OAUTH_CLIENT_ID) {
    return new Response('Admin login is not set up yet (GITHUB_OAUTH_CLIENT_ID missing).', { status: 500 });
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const state = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', env.GITHUB_OAUTH_CLIENT_ID);
  url.searchParams.set('redirect_uri', new URL('/api/callback/', request.url).toString());
  url.searchParams.set('scope', env.GITHUB_OAUTH_SCOPE || 'public_repo');
  url.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': `cms_oauth_state=${state}; Path=/api/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
