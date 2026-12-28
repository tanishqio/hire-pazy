import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // A private link for one team, so search engines should not list it.
  async headers() {
    return [{ source: "/:path*", headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          // The private link must not reach other sites when someone clicks away.
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ] }];
  },
};

export default config;
