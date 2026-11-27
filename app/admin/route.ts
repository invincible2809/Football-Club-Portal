// The /admin/ editor page (Decap CMS). It loads its settings from public/cms-config.yml.
export const dynamic = 'force-static';

const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Club admin | Castle Bromwich Lions FC</title>
  <link href="/cms-config.yml" type="text/yaml" rel="cms-config-url" />
</head>
<body>
  <script src="https://unpkg.com/decap-cms@3.6.2/dist/decap-cms.js"></script>
</body>
</html>`;

export function GET() {
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
