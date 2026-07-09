import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Without it, Next infers the root from
  // the nearest lockfile and can pick an unrelated one higher up the tree (e.g. a
  // stray package-lock.json in the home directory), which skews file tracing.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
