// Step 2 of the /admin/ login: swap GitHub's code for a token and hand it to Decap CMS
// in the opener window (same origin only). Cloudflare Pages Function.
function page(status, content) {
  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const html = `<!doctype html><html><body><p>Logging you in…</p><script>
(function () {
  function receive(e) {
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(${message}, e.origin);
    window.removeEventListener('message', receive, false);
  }
  window.addEventListener('message', receive, false);
  window.opener.postMessage('authorizing:github', window.location.origin);
})();
</script></body></html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'cms_oauth_state=; Path=/api/; Max-Age=0' },
  });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = /(?:^|;\s*)cms_oauth_state=([^;]+)/.exec(request.headers.get('cookie') || '')?.[1];
  if (!code || !state || state !== cookieState) return page('error', { message: 'Login expired or invalid – please try again.' });

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'club-site-admin' },
    body: JSON.stringify({ client_id: env.GITHUB_OAUTH_CLIENT_ID, client_secret: env.GITHUB_OAUTH_CLIENT_SECRET, code }),
  });
  const data = await res.json();
  if (!data.access_token) return page('error', { message: data.error_description || 'GitHub login failed.' });
  return page('success', { token: data.access_token, provider: 'github' });
}
