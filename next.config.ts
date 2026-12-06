import type { NextConfig } from "next";

const server = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{
      source: "/api/users/:path*",
      destination: `${server.replace(/\/$/, "")}/api/users/:path*`,
    }];
  },
};

export default nextConfig;
