import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Session-cookie rendering is per-user, so pages stay dynamic. */
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
