import type { NextConfig } from "next";

const AGENTS_URL = process.env.AGENTS_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/agents/:path*",
        destination: `${AGENTS_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
