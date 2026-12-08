import Link from "next/link";
import {
  ArrowRight, Building2, CalendarDays, Cpu, ExternalLink, Factory, Filter, Flame, Globe2, HeartHandshake, Leaf,
  Mountain, Newspaper, Recycle, Ship, Sparkles, Target, Users, Zap,
} from "lucide-react";

import HeroSlider from "@/components/HeroSlider";
import MediaCard from "@/components/MediaCard";
import Tabs from "@/components/Tabs";
import { ArrowLink, Badge, SectionHeading } from "@/components/ui";
import { api } from "@/lib/api";

export const revalidate = 60;

const SLIDES = [
  { src: "/images/banners/4.jpg", alt: "Balasore Connect – digital procurement platform", href: "https://connect.balasorealloys.in/" },
  { src: "/images/banners/advanced_tech.jpg", alt: "Advanced technology" },
  { src: "/images/banners/products_new.jpg", alt: "Our products" },
  { src: "/images/banners/3.jpg", alt: "Balasore Alloys plant" },
];

// Figures from the Profile page in the CMS. Edit here when they change.
const STATS = [
  { icon: Factory, value: "175,000", unit: "MTPA", label: "Total capacity" },
  { icon: Building2, value: "2", unit: "", label: "Manufacturing plants" },
  { icon: Flame, value: "6", unit: "", label: "Submerged arc furnaces" },
  { icon: Mountain, value: "1984", unit: "", label: "Established" },
];

const VALUE_CHAIN = [
  { icon: Mountain, title: "Ore Mining", text: "Chrome ore from our mining operations.", href: "/Ore-Mining-Facilities" },
  { icon: Filter, title: "Beneficiation", text: "Ore processing and concentration.", href: "/Benefication-Facilities" },
  { icon: Zap, title: "Power Sourcing", text: "Reliable power for the furnaces.", href: "/Power-Sourcing" },
  { icon: Flame, title: "Production Process", text: "Smelting in submerged arc furnaces.", href: "/Production-Process" },
  { icon: Cpu, title: "Technology", text: "Equipment from world leaders in ferro alloys.", href: "/Technology-Adoption" },
  { icon: Recycle, title: "Metal Recovery", text: "Recovering metal from slag.", href: "/Metal-Recovery-Facilities" },
  { icon: Ship, title: "Port Facility", text: "Shipping to customers worldwide.", href: "/Port-Facility" },
];

export default async function Home() {
  const home = await api.home();
  const news = home?.news.items ?? [];
  const events = home?.events.items ?? [];

  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="hero-bg relative overflow-hidden">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[1fr_1.15fr] lg:py-20">
          <div className="text-center lg:text-left">
            <Badge icon={Sparkles}>Since 1984 · Balasore, Odisha</Badge>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              Powering <span className="text-gold">Stainless Steel</span> with Quality <span className="text-gold">Ferrochrome</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-500 lg:mx-0">
              Part of the Ispat group, producing ferrochrome from captive chrome-ore mines since 1984. Two plants with a combined
              capacity of 175,000 MTPA give us the flexibility to produce different grades as markets change.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="/Products" className="btn-gold px-6 py-3">Explore products <ArrowRight className="h-4 w-4" /></Link>
              <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener" className="btn-outline px-6 py-3">
                Request a quote <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-gold-200/40 via-transparent to-logo-blue/10 blur-2xl" />
            <HeroSlider slides={SLIDES} />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- stats */}
      <section className="border-y border-ink-100 bg-white">
        <dl className="container-x grid grid-cols-2 divide-ink-100 lg:grid-cols-4 lg:divide-x">
          {STATS.map(({ icon: Icon, value, unit, label }) => (
            <div key={label} className="flex flex-col items-center px-4 py-10 text-center">
              <Icon className="h-6 w-6 text-gold-500" aria-hidden />
              <dd className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                {value}{unit && <span className="ml-1.5 text-2xl sm:text-3xl">{unit}</span>}
              </dd>
              <dt className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-ink-400">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* --------------------------------------------------------- value chain */}
      <section className="container-x py-20 sm:py-24">
        <SectionHeading
          badge="Facilities" icon={Factory}
          title={<>Our Integrated <span className="text-gold">Value Chain</span></>}
          subtitle="From chrome ore to finished ferrochrome, every step under one roof."
        />
        <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_CHAIN.map(({ icon: Icon, title, text, href }, i) => (
            <li key={href} className="relative">
              <Link href={href} className="card card-hover group flex h-full flex-col p-6 pt-7">
                <span className="absolute -left-2 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 font-display text-sm font-bold text-white shadow-[var(--shadow-gold)] ring-4 ring-ink-50">
                  {i + 1}
                </span>
                <span className="icon-tile transition group-hover:bg-gold-400 group-hover:text-white"><Icon className="h-6 w-6" aria-hidden /></span>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-ink-500">{text}</p>
                <span className="mt-auto pt-4 text-sm font-semibold text-gold-700 opacity-0 transition group-hover:opacity-100">Learn more →</span>
              </Link>
            </li>
          ))}
          <li className="relative">
            <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener"
               className="group flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-ink-900 to-ink-800 p-6 text-white shadow-[var(--shadow-card)] transition hover:-translate-y-0.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300"><Globe2 className="h-6 w-6" /></span>
              <span>
                <span className="block font-display text-lg font-semibold text-white">Order online</span>
                <span className="mt-1.5 block text-sm text-ink-200">Enquire, get quotes and track orders on Balasore Connect.</span>
              </span>
              <span className="text-sm font-semibold text-gold-300">Open Balasore Connect →</span>
            </a>
          </li>
        </ol>
      </section>

      {/* --------------------------------------------------------------- about */}
      <section className="bg-white py-20 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge icon={Building2}>About us</Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Four decades of <span className="text-gold">ferro alloy</span> excellence
            </h2>
            <div className="mt-8">
              <Tabs tabs={[
                { label: "Profile", content: (
                  <div className="space-y-4 leading-relaxed text-ink-600">
                    <p>Balasore Alloys, formerly Ispat Alloys Limited, is part of the Ispat group of companies, a major business house promoted by the Mittals, with companies spread across several countries.</p>
                    <p>Incorporated in 1984 at Balasore, Odisha, it has two plants with six submerged electric arc furnaces. Multiple furnaces of different capacities give the flexibility to produce different types of ferro alloys as per market dynamics.</p>
                    <ArrowLink href="/Profile">Read our profile</ArrowLink>
                  </div>) },
                { label: "Vision & Mission", content: (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-100">
                      <Target className="h-5 w-5 text-gold-500" />
                      <h3 className="mt-3 font-semibold">Vision</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">Continuously achieve value creation by optimizing resources through operational excellence, enabled by technology and driven by innovation.</p>
                    </div>
                    <div className="rounded-2xl bg-ink-50 p-5 ring-1 ring-ink-100">
                      <Sparkles className="h-5 w-5 text-gold-500" />
                      <h3 className="mt-3 font-semibold">Mission</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">To be amongst the world&apos;s top five new generation ferrochrome manufacturing companies.</p>
                    </div>
                    <div className="sm:col-span-2"><ArrowLink href="/Vision-Mission-Values">Our values</ArrowLink></div>
                  </div>) },
              ]} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Link href="/Products" className="card card-hover group p-6 sm:col-span-2 sm:flex sm:items-center sm:gap-6">
              <img src="/images/ferro_chrome.png" alt="Ferrochrome" className="mx-auto h-32 w-auto shrink-0 transition group-hover:scale-105" />
              <div>
                <h3 className="text-xl font-semibold">High Carbon Ferrochrome</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  An alloy of chromium and iron with 50–70% chromium, the key ingredient that gives stainless steel its corrosion resistance.
                </p>
                <span className="mt-3 inline-block text-sm font-semibold text-gold-700">View products →</span>
              </div>
            </Link>
            <Link href="/Quality-Assurance" className="card card-hover p-6">
              <span className="icon-tile"><Leaf className="h-6 w-6" /></span>
              <h3 className="mt-4 font-semibold">Quality Assurance</h3>
              <p className="mt-1 text-sm text-ink-500">ISO certified systems and processes.</p>
            </Link>
            <Link href="/Location-with-Road-Map" className="card card-hover p-6">
              <span className="icon-tile"><Globe2 className="h-6 w-6" /></span>
              <h3 className="mt-4 font-semibold">Global Presence</h3>
              <p className="mt-1 text-sm text-ink-500">Serving customers across the world.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- news/events */}
      <section className="container-x py-20 sm:py-24">
        <SectionHeading
          badge="Newsroom" icon={Newspaper}
          title={<>Latest <span className="text-gold">News</span> &amp; Events</>}
          subtitle="What is happening at Balasore Alloys."
        />
        {news.length + events.length === 0 ? (
          <p className="text-center text-ink-500">News will appear here soon.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 3).map((n) => <MediaCard key={`n${n.id}`} item={n} tag="News" />)}
            {events.slice(0, 3).map((n) => <MediaCard key={`e${n.id}`} item={n} tag="Event" />)}
          </div>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={home?.news.url || "/Current-News"} className="btn-outline"><Newspaper className="h-4 w-4" /> All news</Link>
          <Link href={home?.events.url || "/Events"} className="btn-outline"><CalendarDays className="h-4 w-4" /> All events</Link>
        </div>
      </section>

      {/* ---------------------------------------------------- CSR + customers */}
      <section className="container-x grid gap-6 pb-20 lg:grid-cols-2">
        <Link href="/CSR" className="card card-hover group grid overflow-hidden sm:grid-cols-2">
          <img src="/images/csr_pic.jpg" alt="CSR activities" className="h-full min-h-48 w-full object-cover transition duration-500 group-hover:scale-105" />
          <div className="p-7">
            <span className="icon-tile"><HeartHandshake className="h-6 w-6" /></span>
            <h3 className="mt-4 text-xl font-semibold">Corporate Social Responsibility</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">Our initiatives for the communities around our operations.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-gold-700">Our CSR work →</span>
          </div>
        </Link>
        <div className="card p-7">
          <span className="icon-tile"><Users className="h-6 w-6" /></span>
          <h3 className="mt-4 text-xl font-semibold">Trusted by industry leaders</h3>
          <p className="mt-2 text-sm text-ink-500">Some of the companies that rely on our ferrochrome.</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {["pos", "mukand2", "kores"].map((c) => (
              <span key={c} className="flex h-16 w-32 items-center justify-center rounded-xl bg-white ring-1 ring-ink-100">
                <img src={`/images/${c}.jpg`} alt="" className="max-h-10 w-auto" />
              </span>
            ))}
          </div>
          <div className="mt-6"><ArrowLink href="/Our-Valued-Customers">See our valued customers</ArrowLink></div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Connect */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-ink-950 px-6 py-14 text-center sm:px-12 lg:py-20">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(40rem_20rem_at_50%_0%,rgb(214_176_67/0.25),transparent_70%)]" />
          <div aria-hidden className="hero-grid absolute inset-0 opacity-40 invert" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">
              <Globe2 className="h-3.5 w-3.5" /> Balasore Connect
            </span>
            <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Source ferrochrome <span className="text-gold">smarter &amp; faster</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-200">
              Our digital procurement platform: structured enquiries, faster commercial responses, product visibility and order tracking.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener" className="btn-gold px-6 py-3">
                Open Balasore Connect <ExternalLink className="h-4 w-4" />
              </a>
              <Link href="/customer-connect" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Talk to our account managers
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
