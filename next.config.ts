import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // A private link for one team, so search engines should not list it.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default config;
