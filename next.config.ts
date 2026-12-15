import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // the tour used to live at /stack; keep shared links working
  redirects: async () => [{ source: "/stack", destination: "/", permanent: false }],
  // page images are named after the PDF's contents, so a copy never goes stale
  headers: async () => [
    {
      source: "/:file(resume-.*\\.webp)",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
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
