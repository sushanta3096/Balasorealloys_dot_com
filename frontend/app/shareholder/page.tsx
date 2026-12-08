import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileText, Landmark, Search } from "lucide-react";

import PageShell from "@/components/PageShell";
import { api } from "@/lib/api";

export const metadata: Metadata = { title: "Unclaimed and unpaid dividends" };

export default async function Shareholder() {
  const data = await api.dividends().catch(() => ({ statements: [] }));
  return (
    <PageShell title="Unclaimed Dividends" badge="Investors" badgeIcon={Landmark}
      subtitle="Statements of unclaimed and unpaid dividends, and a search by folio number."
      crumbs={[{ title: "Investors", url: "/Shareholders-information" }, { title: "Unclaimed dividends", url: null }]}>
      <Link href="/shareholder-due" className="card card-hover mb-8 flex items-center gap-4 p-6">
        <span className="icon-tile"><Search className="h-6 w-6" /></span>
        <span className="flex-1">
          <span className="block font-display text-lg font-semibold text-ink-900">Search by folio number</span>
          <span className="text-sm text-ink-500">Check whether a dividend is due on your holding.</span>
        </span>
        <span className="text-gold-700">→</span>
      </Link>
      <h2 className="mb-4 text-xl font-semibold">Statements</h2>
      {data.statements.length ? (
        <ul className="card divide-y divide-ink-100">
          {data.statements.map((s) => (
            <li key={s.url} className="flex items-center gap-4 p-5">
              <FileText className="h-5 w-5 shrink-0 text-gold-500" />
              <span className="flex-1 text-ink-800">{s.title}</span>
              <a href={s.url} target="_blank" rel="noopener" className="btn-outline shrink-0 py-2"><Download className="h-4 w-4" /> Download</a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card p-8 text-center text-ink-500">No statements published.</p>
      )}
    </PageShell>
  );
}
