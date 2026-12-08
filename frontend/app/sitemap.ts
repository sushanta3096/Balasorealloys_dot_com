import type { MetadataRoute } from "next";

import { api } from "@/lib/api";
import { SITE_URL } from "@/lib/html";
import type { NavItem } from "@/lib/types";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const nav = await api.nav();
  const urls = new Set<string>(["/", "/enquiry", "/customer-connect", "/customer-feedback", "/vendor-registration",
    "/vendor-offer-raw-materials", "/vendor-offer-consumables", "/shareholder", "/site-map"]);
  const walk = (items: NavItem[]) => items.forEach((i) => {
    if (i.url?.startsWith("/")) urls.add(i.url);
    walk(i.children);
  });
  walk(nav);
  return [...urls].map((u) => ({ url: `${SITE_URL}${u}`, changeFrequency: "weekly", priority: u === "/" ? 1 : 0.6 }));
}
