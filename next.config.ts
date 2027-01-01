import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  assetPrefix: "",
  trailingSlash: false,
  experimental: {
    // app/global-not-found.tsx: English and the other languages have separate root layouts, so 404s need their own page.
    globalNotFound: true,
    // Styles arrive inside the HTML, so a first visit paints without waiting for a second round trip to the server.
    inlineCss: true,
  },
  // The site moved from tools.v-proxies.com to tools.buyproxy.org on 2027-01-01. Both hosts reach this server, and
  // every old address answers with a permanent redirect to the same path and query on the new one, so old links,
  // bookmarks and Google's ranking signals follow the pages. Keep this for at least a year.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'tools.v-proxies.com' }],
        destination: 'https://tools.buyproxy.org/:path*',
        statusCode: 301,
      },
    ]
  },
  // These answers are about the visitor who asked, so no cache between them and the server may ever store one.
  // (public-key is the same for everyone, and speed-test sets its own header.)
  async headers() {
    return [
      // API answers are data for the tool pages. robots.txt lets Google fetch some of them to render those pages,
      // and this keeps them out of search results.
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
      ...['my-ip', 'ip-lookup', 'dns-check', 'proxy-judge', 'user-agent', 'blacklist-check', 'dns-lookup'].map(route => ({
        source: `/api/${route}`,
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      })),
    ]
  },
}

export default nextConfig
