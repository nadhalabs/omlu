import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const nonSearchPaths = [
      "/admin/:path*",
      "/staff/:path*",
      "/kitchen/:path*",
      "/platform/:path*",
      "/menu/:path*",
      "/session/:path*",
      "/order/:path*",
      "/bill/:path*",
      "/receipt/:path*",
      "/complete/:path*",
      "/api/:path*",
    ];

    return nonSearchPaths.map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }));
  },
};

export default nextConfig;
