import sponsors from '../../content/sponsors.json';
import { sponsorSlug } from '../../lib/sponsor-slug.mjs';

// Counts a click on a sponsor's link, then sends the visitor on. Only URLs listed in sponsors.json are ever redirected to.
export async function onRequestGet({ params, env, waitUntil }) {
  const s = sponsors.sponsors.find((x) => x.url && sponsorSlug(x.name) === params.slug);
  if (!s) return new Response('Not found', { status: 404 });
  const kv = env.SPONSOR_CLICKS;
  if (kv) {
    // shortcut: read-then-write can drop a count on simultaneous clicks, fine at club scale.
    waitUntil(kv.get(s.name).then((n) => kv.put(s.name, String((Number(n) || 0) + 1))));
  }
  return Response.redirect(s.url, 302);
}
