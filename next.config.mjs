/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hosted on Vercel (also runs on Netlify). Every page is still pre-built as static HTML at build time;
  // the only server code is the small GitHub login used by the /admin/ editor (app/api/).
  trailingSlash: true,
  images: { unoptimized: true },
  async headers() {
    return [{ source: '/calendars/:path*', headers: [{ key: 'Content-Type', value: 'text/calendar; charset=utf-8' }] }];
  },
};
export default nextConfig;
