import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Newspaper, Search } from "lucide-react";

import PageShell from "@/components/PageShell";
import Pagination from "@/components/Pagination";
import { api } from "@/lib/api";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const q = first(sp.q || sp.query).trim().slice(0, 100);
  const page = /^\d+$/.test(first(sp.page)) ? first(sp.page) : "1";
  const data = q.length >= 2 ? await api.search(q, page).catch(() => null) : null;

  return (
    <PageShell title="Search the site" badge="Search" badgeIcon={Search} crumbs={[{ title: "Search", url: null }]}>
      <form action="/search" role="search" className="card mx-auto mb-10 flex max-w-3xl items-center gap-2 p-2">
        <Search className="ml-3 h-5 w-5 shrink-0 text-ink-400" aria-hidden />
        <label htmlFor="q" className="sr-only">Search the site</label>
        <input id="q" name="q" type="search" defaultValue={q} minLength={2} required placeholder="Pages, news, events…"
               className="w-full bg-transparent px-2 py-3 text-base text-ink-900 outline-none placeholder:text-ink-400" />
        <button className="btn-gold shrink-0">Search</button>
      </form>
      {q.length > 0 && q.length < 2 && <p className="text-center text-ink-500">Please enter at least 2 characters.</p>}
      {data && (
        <>
          <p className="mb-5 text-sm text-ink-500"><b className="text-ink-800">{data.total}</b> result{data.total === 1 ? "" : "s"} for “{data.query}”</p>
          {data.results.length === 0 && <p className="card p-10 text-center text-ink-500">No matches. Try different words.</p>}
          <ol className="space-y-4">
            {data.results.map((r) => (
              <li key={r.url}>
                <Link href={r.url} className="card card-hover group flex gap-4 p-5">
                  <span className="icon-tile shrink-0">{r.kind === "Page" ? <FileText className="h-5 w-5" /> : <Newspaper className="h-5 w-5" />}</span>
                  <span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">{r.kind}</span>
                    <span className="block font-display text-lg font-semibold text-ink-900 group-hover:text-gold-700">{r.title}</span>
                    <span className="mt-1 block text-sm text-ink-500">{r.snippet}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <Pagination page={data.page} pages={data.pages} href={(p) => `/search?q=${encodeURIComponent(q)}&page=${p}`} />
        </>
      )}
      {q.length >= 2 && !data && <p className="text-center text-red-600">Search is unavailable right now. Please try again later.</p>}
    </PageShell>
  );
}
