import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "*.vercel.run", "*.p5.mlaiworld.com"],
  reactStrictMode: true,
  experimental: {
    workerThreads: true,
  },
};

export default nextConfig;
