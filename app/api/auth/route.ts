// Step 1 of the /admin/ login: send the committee member to GitHub to sign in.
// Needs a GitHub OAuth App – see README → "Admin login".
import { randomBytes } from 'node:crypto';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  if (!clientId) return new Response('Admin login is not set up yet (GITHUB_OAUTH_CLIENT_ID missing).', { status: 500 });
  const state = randomBytes(16).toString('hex');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', new URL('/api/callback/', req.url).toString());
  url.searchParams.set('scope', process.env.GITHUB_OAUTH_SCOPE ?? 'repo');
  url.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': `cms_oauth_state=${state}; Path=/api/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
