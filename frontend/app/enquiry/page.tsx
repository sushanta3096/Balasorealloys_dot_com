import type { Metadata } from "next";
import { Clock, ExternalLink, FileSearch, ShieldCheck } from "lucide-react";

import ConnectBanner from "@/components/ConnectBanner";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Enquiry Form" };

const FEATURES = [
  { icon: FileSearch, title: "Structured enquiries", text: "Choose products and grades and send your requirement in one place." },
  { icon: Clock, title: "Faster responses", text: "Quicker commercial response timelines from our team." },
  { icon: ShieldCheck, title: "Secure & simple", text: "A secure, user-friendly interface for customers and partners." },
];

export default function Enquiry() {
  return (
    <PageShell title="Enquire on Balasore Connect" gold="Balasore Connect" badge="Enquiry"
      subtitle="BALASORE Connect is our integrated digital procurement platform that makes ferrochrome sourcing simpler for customers and partners worldwide."
      crumbs={[{ title: "Contact", url: "/Location-with-Road-Map" }, { title: "Enquiry", url: null }]} wide>
      <div className="grid gap-6 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <span className="icon-tile"><Icon className="h-6 w-6" /></span>
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm text-ink-500">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener" className="btn-gold px-7 py-3">
          Send an enquiry on Balasore Connect <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <div className="mx-auto max-w-5xl"><ConnectBanner /></div>
    </PageShell>
  );
}
