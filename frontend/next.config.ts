import type { NextConfig } from "next";

// Django backend (API, admin, uploaded files, legacy .php redirects).
const BACKEND_URL = (process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Docker builds set NEXT_OUTPUT=standalone (see Dockerfile): next build then also emits
  // .next/standalone with a self-contained server.js and only the node_modules it actually
  // traced, which is what the runtime image copies. Left unset for local dev and for
  // `npm run build && npm start`, which behave exactly as before.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  // No Next.js "N" badge in the corner during `next dev` (it never shows in production builds).
  devIndicators: false,
  // Lets other machines on the LAN load `next dev` (scripts, hot reload). Dev only.
  allowedDevOrigins: ["192.168.2.161"],
  // Django (admin, legacy URLs) relies on trailing slashes; let each side handle its own.
  skipTrailingSlashRedirect: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/details", has: [{ type: "query", key: "mid", value: "(?<mid>\\d+)" }], destination: "/media/:mid", permanent: true },
      { source: "/policy.php", destination: "/privacy-policy", permanent: true },
      { source: "/sitemap", destination: "/site-map", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Checked before pages, so /enquiry.php is not taken by the [slug] route.
      beforeFiles: [
        { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
        { source: "/wadmin", destination: `${BACKEND_URL}/wadmin/` },
        // Keep the trailing slash: Django admin URLs end in "/" (login/, cms/category/1/change/).
        { source: "/wadmin/:path+/", destination: `${BACKEND_URL}/wadmin/:path+/` },
        { source: "/wadmin/:path*", destination: `${BACKEND_URL}/wadmin/:path*` },
        { source: "/static/:path*", destination: `${BACKEND_URL}/static/:path*` },   // Django admin assets
        { source: "/upload/:path*", destination: `${BACKEND_URL}/upload/:path*` },   // uploaded files
        // Old PHP addresses: Django answers with a 301 to the new address.
        { source: "/:file([A-Za-z0-9_-]+\\.php)", destination: `${BACKEND_URL}/:file` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
