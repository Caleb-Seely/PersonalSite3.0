import type { NextConfig } from "next";

// v3 archive: a fully static export. No API routes, no secrets, nothing to maintain.
// Security and no-index headers live in netlify.toml, since `headers` doesn't apply to static exports.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
