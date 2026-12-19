import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Put the (small, ~14 kB gzipped) stylesheet in the HTML instead of a
    // render-blocking request: first paint no longer waits on a round trip.
    inlineCss: true,
  },
};

export default nextConfig;
