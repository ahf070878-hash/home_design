import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.APP_SURFACE === "admin" ? ".next-admin" : ".next",
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  async headers() {
    if (process.env.APP_SURFACE !== "admin") return [];
    return [
      { source: "/admin/login", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/_next/static/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
    ];
  },
  experimental: { agentUpgrade: "security" },
};

export default nextConfig;
