import type { Metadata } from "next";
import Link from "next/link";

import PageShell from "@/components/PageShell";
import { api } from "@/lib/api";
import { ArrowLeft, Landmark, Search } from "lucide-react";

export const metadata: Metadata = { title: "Unclaimed dividends – folio search", robots: { index: false } };

export default async function ShareholderDue({ searchParams }: PageProps<"/shareholder-due">) {
  const raw = (await searchParams).folio;
  const folio = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 60);
  const data = folio ? await api.dividends(folio).catch(() => null) : null;

  return (
    <PageShell title="Folio Search" badge="Unclaimed dividends" badgeIcon={Landmark} crumbs={[{ title: "Unclaimed dividends", url: "/shareholder" }, { title: "Folio search", url: null }]} wide>
      <form action="/shareholder-due" className="card mx-auto mb-10 flex max-w-xl flex-wrap items-end gap-3 p-6">
        <div className="flex-1">
          <label htmlFor="folio" className="mb-1 block text-sm font-medium">Enter your folio number</label>
          <input id="folio" name="folio" required maxLength={60} defaultValue={folio} className="form-input" />
        </div>
        <button className="btn-gold"><Search className="h-4 w-4" /> Search</button>
      </form>

      {folio && !data && <p className="text-red-600">The search is unavailable right now. Please try again later.</p>}
      {data?.rows && (data.rows.length === 0 ? (
        <p className="card p-8 text-center">No record found for folio number <strong>{folio}</strong>.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-ink-900 text-left text-white">
              <tr>{["Name", "Father / Husband name", "Address", "Folio", "Investment type", "Amount due (Rs.)", "Proposed date of transfer to IEPF"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={i} className="odd:bg-white even:bg-ink-50">
                  <td className="p-3">{r.name}</td><td className="p-3">{r.guardian}</td><td className="p-3">{r.address}</td>
                  <td className="p-3">{r.folio}</td><td className="p-3">{r.investmentType}</td><td className="p-3">{r.amountDue}</td>
                  <td className="p-3">{r.transferDate ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p className="mt-10 text-center"><Link href="/shareholder" className="btn-outline"><ArrowLeft className="h-4 w-4" /> Statements</Link></p>
    </PageShell>
  );
}
