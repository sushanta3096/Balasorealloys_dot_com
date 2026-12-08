import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

import Social from "./Social";
import { BalMark } from "./ui";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "About Us", links: [["Profile", "/Profile"], ["Vision, Mission & Values", "/Vision-Mission-Values"],
    ["Board of Directors", "/Board-of-Directors"], ["Business Excellence", "/Business-Excellence"]] },
  { title: "Facilities", links: [["Business Activities", "/Business-Activities"], ["Technology Adoption", "/Technology-Adoption"],
    ["Production Process", "/Production-Process"], ["Ore Mining", "/Ore-Mining-Facilities"],
    ["Beneficiation", "/Benefication-Facilities"], ["Metal Recovery", "/Metal-Recovery-Facilities"], ["Port Facility", "/Port-Facility"]] },
  { title: "Products & Customers", links: [["Products", "/Products"], ["Quality Assurance", "/Quality-Assurance"],
    ["Valued Customers", "/Our-Valued-Customers"], ["Customer Connect", "/customer-connect"], ["Customer Feedback", "/customer-feedback"]] },
  { title: "Investors", links: [["Financial Reports", "/Financial-Reports"], ["Annual Reports", "/Annual-Reports"],
    ["Stock Exchange", "/Stock-Exchange"], ["Investor Information", "/Shareholders-information"], ["Unclaimed Dividends", "/shareholder"]] },
  { title: "Sustainability & Media", links: [["Health, Safety & Environment", "/Health-Safety-Environment"], ["CSR", "/CSR"],
    ["Environmental Policy", "/Environmental-Policy"], ["Current News", "/Current-News"], ["Events", "/Events"]] },
  { title: "Careers & Contact", links: [["Current Openings", "https://careers.balasorealloys.com/"], ["Learning & Development", "/Learning-Development"],
    ["Location", "/Location-with-Road-Map"], ["Enquiry", "/enquiry"], ["Balasore Connect", "https://connect.balasorealloys.in/"]] },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const cls = "text-ink-400 transition hover:text-gold-300";
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener" className={`${cls} inline-flex items-center gap-1`}>{children}<ArrowUpRight className="h-3 w-3" /></a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink-950 text-sm">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/60 to-transparent" />

      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.1fr_3fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="rounded-xl bg-white p-1.5"><BalMark className="h-8 w-auto" /></span>
            <span className="font-display text-lg font-bold text-white">Balasore Alloys</span>
          </Link>
          <p className="mt-5 max-w-xs leading-relaxed text-ink-400">
            One of India&apos;s leading producers of high carbon ferrochrome, from Balasore, Odisha, since 1984.
          </p>
          <ul className="mt-5 space-y-2 text-ink-400">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> <Link href="/Location-with-Road-Map" className="hover:text-gold-300">Balasore, Odisha, India</Link></li>
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> <a href="mailto:mail@balasorealloys.com" className="hover:text-gold-300">mail@balasorealloys.com</a></li>
          </ul>
          <Social className="mt-6 text-ink-400" label="" />
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white">{col.title}</h2>
              <ul className="space-y-2.5">
                {col.links.map(([label, href]) => <li key={href}><FooterLink href={href}>{label}</FooterLink></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="container-x flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-ink-400">Suppliers:</span>
            {[["Raw materials", "/vendor-offer-raw-materials"], ["Consumables", "/vendor-offer-consumables"],
              ["Vendor registration", "https://balvendors.balasorealloys.in/"]].map(([label, href]) => {
              const cls = "inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-ink-200 transition hover:border-gold-400/50 hover:text-gold-300";
              return href.startsWith("http") ? (
                <a key={href} href={href} target="_blank" rel="noopener" className={cls}>{label} <ArrowUpRight className="h-3 w-3" aria-hidden /></a>
              ) : (
                <Link key={href} href={href} className={cls}>{label}</Link>
              );
            })}
          </div>
          <div className="flex gap-3">
            <a href="https://odisha.gov.in/en/all-tenders" target="_blank" rel="noopener" className="overflow-hidden rounded-xl ring-1 ring-white/10 transition hover:ring-gold-400/50">
              <img src="/images/tender.jpg" alt="Tenders" className="h-14 w-28 object-cover" />
            </a>
            <a href="https://intranet.balasorealloys.in/" target="_blank" rel="noopener" className="overflow-hidden rounded-xl ring-1 ring-white/10 transition hover:ring-gold-400/50">
              <img src="/images/Intranet.jpg" alt="Intranet login" className="h-14 w-28 object-cover" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 bg-black/20">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-ink-400 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Balasore Alloys Limited. All rights reserved. · CIN: L27101OR1984PLC001354</p>
          <p className="flex gap-5">
            <Link href="/site-map" className="hover:text-gold-300">Site Map</Link>
            <Link href="/disclaimer" className="hover:text-gold-300">Disclaimer</Link>
            <Link href="/privacy-policy" className="hover:text-gold-300">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
