import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/html";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/wadmin", "/api/", "/search", "/shareholder-due"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
