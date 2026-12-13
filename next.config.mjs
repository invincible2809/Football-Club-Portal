/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hosted on Cloudflare Pages (free plan, commercial use allowed). Every page is pre-built as static HTML into out/.
  // The only server code is the GitHub login for the /admin/ editor, in functions/api/ (Cloudflare Pages Functions).
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
