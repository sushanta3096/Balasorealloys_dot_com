import type { Metadata } from "next";
import Link from "next/link";
import { Map } from "lucide-react";

import PageShell from "@/components/PageShell";
import { api } from "@/lib/api";
import type { NavItem } from "@/lib/types";

export const metadata: Metadata = { title: "Site Map" };
export const revalidate = 300;

function Item({ item }: { item: NavItem }) {
  return item.url
    ? <Link href={item.url} className="text-ink-600 transition hover:text-gold-700">{item.title}</Link>
    : <span className="text-ink-600">{item.title}</span>;
}

export default async function SiteMap() {
  const nav = await api.nav();
  const extra: NavItem[] = [["Enquiry", "/enquiry"], ["Customer Connect", "/customer-connect"], ["Customer Feedback", "/customer-feedback"],
    ["Vendor Registration", "/vendor-registration"], ["Unclaimed Dividends", "/shareholder"], ["Search", "/search"]]
    .map(([title, url], i) => ({ id: -i - 1, title, url, type: "page", children: [] }));
  const groups = [...nav, { id: 0, title: "More", url: null, type: "link" as const, children: extra }];
  return (
    <PageShell title="Site Map" badge="Navigate" badgeIcon={Map} crumbs={[{ title: "Site Map", url: null }]} wide>
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {groups.map((top) => (
          <section key={top.id} className="card mb-6 break-inside-avoid p-6">
            <h2 className="font-display text-lg font-semibold">
              {top.url ? <Link href={top.url} className="hover:text-gold-700">{top.title}</Link> : top.title}
            </h2>
            {top.children.length > 0 && (
              <ul className="mt-3 space-y-2 border-l-2 border-gold-100 pl-4 text-sm">
                {top.children.map((c) => (
                  <li key={c.id}>
                    <Item item={c} />
                    {c.children.length > 0 && (
                      <ul className="mt-2 space-y-1.5 pl-3">{c.children.map((g) => <li key={g.id}><Item item={g} /></li>)}</ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
