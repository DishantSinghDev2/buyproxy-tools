import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  assetPrefix: "",
  trailingSlash: false,
  experimental: {
    // app/global-not-found.tsx: English and the other languages have separate root layouts, so 404s need their own page.
    globalNotFound: true,
  },
}

export default nextConfig
