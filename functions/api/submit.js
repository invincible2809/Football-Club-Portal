// Emails a website form submission to the club via Resend. Cloudflare Pages Function.
// Needs RESEND_API_KEY and FORM_TO_EMAIL (secrets); FORM_FROM_EMAIL is optional – see README → "Online forms".
// Optional TURNSTILE_SECRET switches on Cloudflare's free human check (the page needs club.json turnstileSiteKey too).
const MAX_FIELD = 5000;
const MAX_FIELDS = 30; // our longest form has far fewer; stops a script padding a request with thousands of fields

export async function onRequestPost({ request, env }) {
  if (!env.RESEND_API_KEY || !env.FORM_TO_EMAIL) {
    return json({ error: 'Forms are not set up yet.' }, 500);
  }

  let data;
  try {
    data = await request.formData();
  } catch {
    return json({ error: 'Bad request.' }, 400);
  }

  if ([...data.keys()].length > MAX_FIELDS) return json({ error: 'Bad request.' }, 400);

  if (env.TURNSTILE_SECRET) {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: String(data.get('cf-turnstile-response') || ''),
        remoteip: request.headers.get('CF-Connecting-IP') || '',
      }),
    }).then((r) => r.json(), () => ({}));
    if (!check.success) return json({ error: 'Please tick the box to show you are human, then send again.' }, 400);
  }

  // Honeypot: real visitors never see this field. Pretend success so bots don't retry.
  if (data.get('_gotcha')) return json({ ok: true });

  const form = String(data.get('form') || 'website').slice(0, 40);
  const lines = [];
  for (const [key, value] of data.entries()) {
    if (key === '_gotcha' || key === 'form' || key === 'cf-turnstile-response' || typeof value !== 'string' || !value.trim()) continue;
    lines.push(`${key}: ${value.slice(0, MAX_FIELD)}`);
  }
  if (!lines.length) return json({ error: 'Empty form.' }, 400);

  const replyTo = String(data.get('email') || data.get('parent_email') || '');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.FORM_FROM_EMAIL || 'Castle Lions website <onboarding@resend.dev>',
      to: env.FORM_TO_EMAIL.split(',').map((a) => a.trim()).filter(Boolean), // one address, or several separated by commas
      subject: `Website form: ${form}`,
      text: lines.join('\n'),
      ...(/^\S+@\S+$/.test(replyTo) && { reply_to: replyTo }),
    }),
  });
  return res.ok ? json({ ok: true }) : json({ error: 'Could not send.' }, 502);
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
