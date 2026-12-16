import Link from "next/link";
import { ArrowRight, Building2, Expand, Globe2, MessageSquareText, Ship } from "lucide-react";

import type { CustomersPage } from "@/lib/customers";
import { Reveal } from "./Motion";

/**
 * Our Valued Customers, set as a designed page from the CMS block's own content
 * (lib/customers.ts): intro with figures, the customer directory, the supply map, and a
 * call to enquire. Nothing here is typed in by hand except the regions read off the map.
 */

/** The regions the CMS map draws supply arrows to. */
const REGIONS = [
  "North America", "Central America", "South America", "Europe",
  "Africa", "Middle East", "East Asia", "South-East Asia",
];

const src = (s: string) => encodeURI(decodeURI(s)); // file names carry spaces

export default function CustomersShowcase({ data }: { data: CustomersPage }) {
  const { customers, intro, map } = data;
  const countries = new Set(customers.map((c) => c.country).filter(Boolean)).size;
  const stats = [
    { value: String(customers.length), label: "Valued customers" },
    ...(countries > 1 ? [{ value: String(countries), label: "Countries" }] : []),
    { value: "1984", label: "Supplying since" },
  ];

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* intro and figures */}
      <section className="grid items-end gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <Reveal>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-logo-blue">
            <span aria-hidden className="h-px w-8 bg-logo-blue" /> Trusted worldwide
          </p>
          <h2 className="mt-4 font-display text-3xl text-ink-900 sm:text-[2.6rem]">Our global customers</h2>
          {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-600">{intro}</p>}
        </Reveal>
        <Reveal as="dl" stagger={110} className="grid grid-cols-3 divide-x divide-ink-100 border-y border-ink-100">
          {stats.map((s) => (
            <div key={s.label} className="px-4 py-6 first:pl-0 sm:px-6">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">{s.label}</dt>
              <dd className="mt-2 font-display text-3xl text-logo-blue sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </Reveal>
      </section>

      {/* the directory */}
      <section aria-labelledby="cust-dir">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Trusted by</p>
            <h2 id="cust-dir" className="mt-2 font-display text-2xl text-ink-900 sm:text-3xl">Valued customers</h2>
          </div>
          <p className="text-sm text-ink-500">Stainless steel and special alloy producers</p>
        </div>
        <Reveal as="ul" stagger={45} distance={24}
                className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink-100 ring-1 ring-ink-100 sm:grid-cols-3 lg:grid-cols-5">
          {customers.map((c) => (
            <li key={c.logo} className="group relative flex flex-col bg-white p-5 transition-colors duration-300 hover:bg-[#f5faff]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-logo-blue transition-transform duration-500 group-hover:scale-x-100" />
              <span className="flex h-24 items-center justify-center">
                <img src={src(c.logo)} alt={c.name} loading="lazy"
                     className="max-h-16 max-w-[80%] object-contain opacity-80 grayscale transition duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0" />
              </span>
              <span className="mt-4 text-sm font-semibold leading-snug text-ink-900">{c.name}</span>
              {c.country && <span className="mt-1 text-xs text-ink-500">{c.country}</span>}
            </li>
          ))}
        </Reveal>
      </section>

      {/* where we supply */}
      {map && (
        <section aria-labelledby="cust-reach" className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
          <Reveal from="left">
            <span className="flex h-12 w-12 items-center justify-center bg-logo-blue text-white">
              <Globe2 className="h-5 w-5" aria-hidden />
            </span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Global reach</p>
            <h2 id="cust-reach" className="mt-2 font-display text-2xl text-ink-900 sm:text-3xl">Where we supply</h2>
            {map.text && <p className="mt-4 leading-relaxed text-ink-600">{map.text}</p>}
            <ul className="mt-6 flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <li key={r} className="rounded-full border border-ink-100 bg-white px-3 py-1.5 text-xs font-medium text-ink-700">{r}</li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-sm text-ink-500">
              <Ship className="h-4 w-4 text-logo-blue" aria-hidden /> Shipped from the east coast of India
            </p>
          </Reveal>
          <Reveal from="right">
            <a href={src(map.src)} target="_blank" rel="noopener"
               className="group relative block overflow-hidden rounded-2xl bg-white p-2 shadow-[0_24px_60px_-28px_rgb(15_22_38/0.45)] ring-1 ring-ink-100">
              <img src={src(map.src)} alt={map.alt} loading="lazy" className="block w-full rounded-xl" />
              <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink-800 shadow-sm transition group-hover:bg-logo-blue group-hover:text-white">
                <Expand className="h-3.5 w-3.5" aria-hidden /> View full map
              </span>
            </a>
          </Reveal>
        </section>
      )}

      {/* call to enquire */}
      <Reveal as="section" from="zoom"
               className="relative overflow-hidden rounded-3xl bg-logo-blue px-6 py-12 text-white sm:px-12 sm:py-14">
        <span aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <span aria-hidden className="absolute -bottom-28 right-24 h-56 w-56 rounded-full bg-white/[0.07]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
              <Building2 className="h-4 w-4" aria-hidden /> Work with us
            </p>
            <h2 className="mt-3 font-display text-2xl !text-white sm:text-3xl">Looking for a reliable ferrochrome supplier?</h2>
            <p className="mt-3 text-white/85">Tell us your grade, size and quantity, and our marketing team will get back to you.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/product-enquiry" className="inline-flex items-center gap-2 bg-white px-5 py-3 text-sm font-semibold text-[#13679f] transition hover:bg-[#eef6fc]">
              Product enquiry <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/customer-feedback" className="inline-flex items-center gap-2 border border-white/70 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              <MessageSquareText className="h-4 w-4" aria-hidden /> Customer feedback
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
