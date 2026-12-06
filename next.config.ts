import type { NextConfig } from "next";

const server = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";

const nextConfig: NextConfig = {
  async rewrites() {
    const origin = server.replace(/\/$/, "");
    return ["/api/users/:path*", "/api/lab6/:path*"].map((source) => ({
      source,
      destination: `${origin}${source}`,
    }));
  },
};

export default nextConfig;
