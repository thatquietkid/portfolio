import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // the tour used to live at /stack; keep shared links working
  redirects: async () => [{ source: "/stack", destination: "/", permanent: false }],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
