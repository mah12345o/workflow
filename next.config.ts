import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops Next.js from looking at lockfiles in parent folders.
  turbopack: { root: __dirname },
  // On the left, the development badge covers the Play button.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
