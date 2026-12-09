import Link from "next/link";
import { Search } from "lucide-react";

import { api } from "@/lib/api";
import type { NavItem } from "@/lib/types";
import { ScrollProgress } from "./Motion";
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

export default async function Header() {
  const nav = withConnect(await api.nav());
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 shadow-[0_1px_12px_-6px_rgb(15_22_38/0.12)] backdrop-blur-md">
      <div className="container-x flex h-[76px] min-w-0 items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Balasore Alloys Limited – home">
          <BalMark className="h-9 w-auto sm:h-10" />
          <span className="hidden leading-tight sm:block xl:hidden 2xl:block">
            <span className="block font-display text-lg font-bold text-logo-blue">Balasore Alloys</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-logo-red">Ferro Alloy Excellence</span>
          </span>
        </Link>

        <Nav items={nav} />

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <Link href="/search" aria-label="Search the site"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 bg-ink-50 text-ink-600 transition hover:border-gold-200 hover:text-gold-700">
            <Search className="h-4.5 w-4.5" aria-hidden />
          </Link>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
