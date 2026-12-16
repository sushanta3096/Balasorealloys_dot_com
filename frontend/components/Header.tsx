import Link from "next/link";
import { Search } from "lucide-react";

import { api } from "@/lib/api";
import type { NavItem } from "@/lib/types";
import { ScrollProgress } from "./Motion";
import HeaderShell from "./HeaderShell";
import Nav from "./Nav";
import { BalMark } from "./ui";

export const CONNECT_URL = "https://connect.balasorealloys.in/";

/** Add Balasore Connect (highlighted) under Contact; as a top-level item if there is no Contact menu. */
function withConnect(nav: NavItem[]): NavItem[] {
  const connect: NavItem = { id: -1, title: "Balasore Connect", url: CONNECT_URL, type: "link", children: [], highlight: true };
  const i = nav.findIndex((n) => n.title.trim().toLowerCase() === "contact");
  if (i < 0) return [...nav, connect];
  const contact = nav[i];
  // keep Contact clickable as a menu: its own page becomes the first entry
  const own: NavItem[] = contact.url && !contact.children.some((c) => c.url === contact.url)
    ? [{ ...contact, id: -2, children: [], title: "Location" }] : [];
  return nav.map((n, j) => (j === i ? { ...n, children: [...own, ...n.children, connect] } : n));
}

/**
 * Turn Products into a menu holding its own page and Quality Assurance, and drop Quality
 * Assurance from the top row. Done here rather than in the CMS menu table; if either item is
 * missing from the CMS, the menu is left as it is.
 */
function withProductsMenu(nav: NavItem[]): NavItem[] {
  const key = (n: NavItem) => n.title.trim().toLowerCase();
  const products = nav.find((n) => key(n) === "products");
  const quality = nav.find((n) => key(n) === "quality assurance");
  if (!products || !quality) return nav;
  const own: NavItem[] = products.url && !products.children.some((c) => c.url === products.url)
    ? [{ ...products, id: -3, children: [], title: "Products" }] : [];
  const qa: NavItem[] = [{ ...quality, children: [] }, ...quality.children];
  return nav
    .filter((n) => n !== quality)
    .map((n) => (n === products ? { ...n, children: [...own, ...n.children, ...qa] } : n));
}

export default async function Header() {
  const nav = withConnect(withProductsMenu(await api.nav()));
  return (
    <HeaderShell className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 font-nav shadow-[0_2px_16px_-8px_rgb(15_22_38/0.18)] backdrop-blur-md">
      {/* thin brand bar: logo blue into logo red */}
      <div aria-hidden className="h-[3px] bg-gradient-to-r from-logo-blue via-logo-blue to-logo-red" />
      <div className="container-x flex h-[74px] min-w-0 items-center gap-3 lg:max-xl:px-5 2xl:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 2xl:gap-3" aria-label="Balasore Alloys Limited – home">
          <BalMark className="h-9 w-auto 2xl:h-10" />
          {/* The name and its strapline are shown at every width: the menu beside them is
              sized to leave room. Between xl and 2xl the strapline is set a little tighter,
              because it is wider than the name above it and that is what costs the space. */}
          <span className="hidden border-l border-ink-100 pl-2.5 leading-none sm:block lg:max-[1140px]:hidden 2xl:pl-3">
            <span className="block text-[15px] font-extrabold tracking-[-0.01em] text-logo-blue 2xl:text-[17px]">
              Balasore Alloys Ltd
            </span>
            <span className="mt-1 block text-[8.5px] font-bold uppercase tracking-[0.12em] text-logo-blue
                             sm:max-xl:text-[9px] sm:max-xl:tracking-[0.2em] 2xl:mt-1.5 2xl:text-[9.5px] 2xl:tracking-[0.24em]">
              Ferro Alloy Excellence
            </span>
          </span>
        </Link>

        <Nav items={nav} />

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/search" aria-label="Search the site"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-100 text-ink-600 transition hover:border-logo-blue/40 hover:bg-logo-blue/10 hover:text-logo-blue">
            <Search className="h-4.5 w-4.5" aria-hidden />
          </Link>
        </div>
      </div>
      <ScrollProgress />
    </HeaderShell>
  );
}
