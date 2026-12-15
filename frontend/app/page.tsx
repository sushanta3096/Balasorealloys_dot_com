import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import Link from "next/link";
import {
  ArrowRight, Building2, CalendarDays, Cpu, ExternalLink, Factory, Filter, Flame, Globe2, HeartHandshake, Leaf,
  Mountain, Newspaper, Recycle, Ship, Sparkles, Target, Users, Zap,
} from "lucide-react";

import HeroCopy from "@/components/HeroCopy";
import HeroFill from "@/components/HeroFill";
import ValueChain from "@/components/ValueChain";
import MediaCard from "@/components/MediaCard";
import { CountUp, LogoMarquee, Parallax, Reveal, Sparks } from "@/components/Motion";
import Tabs from "@/components/Tabs";
import { ArrowLink, Badge, SectionHeading } from "@/components/ui";
import { api } from "@/lib/api";

export const revalidate = 60;

// The ferrochrome photograph asked for as the lead hero image. The copy in the project
// (banners/products_new.jpg) is 892x453 with a "Products" panel baked into it, which is
// too small and too busy for a window-height hero, so it is not used here. Drop the
// original — at least 1800px wide, no baked text — at the path below and it becomes the
// first slide, and takes precedence over the background film: no code change needed.
const PRODUCT_HERO = "images/banners/products_hires.jpg";
const PRODUCT_HERO_READY = existsSync(join(process.cwd(), "public", PRODUCT_HERO));

// First one leads, and is the only slide fetched at high priority.
const SLIDES = [
  ...(PRODUCT_HERO_READY
    ? [{ src: `/${PRODUCT_HERO}`, alt: "High carbon ferrochrome lumps produced at Balasore Alloys" }]
    : []),
  { src: "/images/banners/plant_exterior.jpg", alt: "Balasore Alloys Limited ferrochrome plant at Balasore, Odisha" },
  { src: "/images/banners/4.jpg", alt: "Balasore Connect – digital procurement platform", href: "https://connect.balasorealloys.in/" },
  { src: "/images/banners/advanced_tech.jpg", alt: "Advanced technology" },
  { src: "/images/banners/products_new.jpg", alt: "Our products" },
  { src: "/images/banners/3.jpg", alt: "Balasore Alloys plant" },
];

// Background film for the hero (public/videos). Replace hero.mp4 and hero-poster.jpg to change
// it; if hero.mp4 is missing the hero falls back to the SLIDES photos above.
// ?v= is the file's modified time, so browsers fetch a re-rendered film instead of a cached one.
const HERO_MP4 = join(process.cwd(), "public", "videos", "hero.mp4");
const HERO_WEBM = join(process.cwd(), "public", "videos", "hero.webm");
// A function, read on each render (every 60 s at most), so a re-rendered film is picked up
// without restarting the server.
function heroVideo() {
  const v = existsSync(HERO_MP4) ? Math.floor(statSync(HERO_MP4).mtimeMs / 1000) : 0;
  if (!v) return null;
  return {
    src: `/videos/hero.mp4?v=${v}`,
    webm: existsSync(HERO_WEBM) ? `/videos/hero.webm?v=${v}` : null,
    poster: `/videos/hero-poster.jpg?v=${v}`,
    label: "Balasore Alloys in film: chrome ore from the captive mines at Sukinda, the plant "
      + "from the air, the furnace charge bed, tapping into the ladles, and the high carbon "
      + "ferrochrome it yields",
    description: "Mine to metal: Sukinda chrome ore, smelting and tapping at Balasore, "
      + "and the ferrochrome it yields.",
  };
}

// Photos for the "mine to metal" stages: public/images/mine-to-metal/<stage>.(jpg|jpeg|png|webp),
// named after the stage slugs in components/ValueChain.tsx (mines, beneficiation, smelting,
// quality, despatch, stainless).
const STAGE_DIR = join(process.cwd(), "public", "images", "mine-to-metal");
const STAGE_IMAGES: Record<string, string> = existsSync(STAGE_DIR)
  ? Object.fromEntries(readdirSync(STAGE_DIR)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .map((f) => [f.replace(/\.[^.]+$/, "").toLowerCase(), `/images/mine-to-metal/${encodeURIComponent(f)}`]))
  : {};

// Figures from the Profile page in the CMS. Edit here when they change.
const STATS = [
  { icon: Factory, value: 175000, from: 0, grouping: true, unit: "MTPA", label: "Total capacity" },
  { icon: Building2, value: 2, from: 0, grouping: true, unit: "", label: "Manufacturing plants" },
  { icon: Flame, value: 6, from: 0, grouping: true, unit: "", label: "Submerged arc furnaces" },
  { icon: Mountain, value: 1984, from: 1900, grouping: false, unit: "", label: "Established" },
];

// Card photos live in public/images/value-chain/<slug>.jpg. A card whose photo is missing
// falls back to its icon, so photos can be added one at a time.
// Logos from the "Our Valued Customers" page (upload/media/Logo/).
const CUSTOMERS = [
  ["POSCO.png", "POSCO"], ["Jindal Stainless.jpg", "Jindal Stainless"], ["BAO Steel.png", "Baosteel"],
  ["SAIL.jpg", "SAIL"], ["China Steel.png", "China Steel"], ["Mukand1.jpg", "Mukand"],
  ["HyundaiSteelLogo.jpg", "Hyundai Steel"], ["Glencore.png", "Glencore"],
  ["AICHI.jpg", "Aichi Steel"], ["SEAH.jpg", "SeAH"], ["Dongbei.jpg", "Dongbei Special Steel"],
  ["DragonSteelLogo.jpg", "Dragon Steel"], ["AIA Engineering.png", "AIA Engineering"],
  ["Vardhaman Special Steel.jpg", "Vardhman"], ["Sarlal Engineering.jpg", "Sarlal Engineering"],
].map(([file, alt]) => ({ src: `/upload/media/Logo/${encodeURIComponent(file)}`, alt }));

const VALUE_CHAIN = [
  { icon: Mountain, slug: "ore-mining", title: "Ore Mining", text: "Chrome ore from our mining operations.", href: "/Ore-Mining-Facilities" },
  { icon: Filter, slug: "beneficiation", title: "Beneficiation", text: "Ore processing and concentration.", href: "/Benefication-Facilities" },
  { icon: Zap, slug: "power-sourcing", title: "Power Sourcing", text: "Reliable power for the furnaces.", href: "/Power-Sourcing" },
  { icon: Flame, slug: "production-process", title: "Production Process", text: "Smelting in submerged arc furnaces.", href: "/Production-Process" },
  { icon: Cpu, slug: "technology", title: "Technology", text: "Equipment from world leaders in ferro alloys.", href: "/Technology-Adoption" },
  { icon: Recycle, slug: "metal-recovery", title: "Metal Recovery", text: "Recovering metal from slag.", href: "/Metal-Recovery-Facilities" },
  { icon: Ship, slug: "port-facility", title: "Port Facility", text: "Shipping to customers worldwide.", href: "/Port-Facility" },
].map((step) => {
  const image = `/images/value-chain/${step.slug}.jpg`;
  return { ...step, image: existsSync(join(process.cwd(), "public", image)) ? image : null };
});

export default async function Home() {
  const home = await api.home();
  const news = home?.news.items ?? [];
  const events = home?.events.items ?? [];

  return (
    <>
      {/* ---------------------------------------------------------------- hero
          One photograph, the height of the window, carrying the page on its own — after
          the Triveni and Outokumpu references. No panel over it: the picture is darkened
          evenly instead, so it stays legible as a picture while white type sits on it.
          No grid, glow, ember or 3D either — restraint is the point.
          74px is the header above it, so the hero ends exactly at the fold. */}
      <section className="relative isolate flex min-h-svh w-full items-end overflow-hidden">
        {/* The photograph wins over the film once it is in place — that is what the
            file is dropped in for. Remove it again to get the film back. */}
        <HeroFill slides={SLIDES} video={PRODUCT_HERO_READY ? null : heroVideo()} />
        {/* The words sit along the foot of the picture, where the ground and the plant
            are, and the sky is left alone. That lets the shading be a short rise from
            the bottom edge — the way a caption sits under a photograph — instead of a
            band drawn across the middle of the image, which read as a smear. Measured
            on these frames it holds white type above 7:1 while the top two thirds of
            the photograph are untouched. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(9_40_82/0.92)_0%,rgb(9_40_82/0.78)_28%,rgb(9_40_82/0.42)_52%,rgb(9_40_82/0.12)_74%,transparent_90%)] lg:bg-[linear-gradient(to_top,rgb(9_40_82/0.92)_0%,rgb(9_40_82/0.74)_26%,rgb(9_40_82/0.34)_50%,transparent_78%)]" />
        <div className="container-x relative w-full pb-16 pt-24 sm:pb-20 lg:pb-24 lg:pt-32">
          {/* No text shadow anywhere in the hero: the type is held legible by the gradient
              above, which is measured against these frames, not by a glow behind the glyphs. */}
          <div className="max-w-[28.5rem]">
            {/* Writes itself, holds, vanishes and writes again on a loop (components/HeroCopy).
                Capitals, as on the reference: at this size it reads as a wordmark. */}
            <HeroCopy
              eyebrow="Since 1984 · Balasore, Odisha"
              headline="Powering stainless steel with quality ferrochrome"
              headlineClass="mt-4 text-[1.625rem] font-bold uppercase leading-[1.1] tracking-[0.005em] text-white sm:text-[2rem] xl:text-[2.25rem]"
              leadClass="mt-4 text-base leading-[1.7] text-white/90 sm:text-[1.0625rem]"
              lead={[
                "Part of the Ispat group, producing ferrochrome from captive chrome-ore mines since ",
                { count: 1984, from: 1900, grouping: false },
                ". Two plants with a combined capacity of ",
                { count: 175000, from: 0 },
                " MTPA.",
              ]}
            />
            <Reveal delay={600} stagger={120} className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/Products"
                    className="group inline-flex items-center gap-2 bg-logo-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1774b4]">
                Discover our offering <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener"
                 className="inline-flex items-center gap-2 border border-white/70 bg-transparent px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15">
                Request a quote <ExternalLink className="h-4 w-4" />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- value chain */}
      <section className="bg-steel-50 py-20 sm:py-28">
        <div className="container-x">
          <Reveal from="down">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">The value chain</span>
            <h2 className="mt-5 max-w-3xl font-display text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl">
              From mine to metal, and the <span className="text-gold">stainless steel</span> it becomes
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-500">
              Owning every step from the ore body to the despatched consignment is what lets us hold a grade
              steady — and change it when a customer needs something different.
            </p>
          </Reveal>
          <div className="mt-14 border border-steel-200">
            <ValueChain images={STAGE_IMAGES} />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- stats */}
      <section className="border-y border-ink-100 bg-white">
        <Reveal as="dl" stagger={130} className="container-x grid grid-cols-2 divide-ink-100 lg:grid-cols-4 lg:divide-x">
          {STATS.map(({ icon: Icon, value, from, grouping, unit, label }) => (
            <div key={label} className="group flex flex-col items-center px-4 py-10 text-center">
              <Icon className="h-6 w-6 text-gold-500 transition duration-500 group-hover:-translate-y-1 group-hover:scale-110" aria-hidden />
              <dd className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
                <CountUp to={value} from={from} grouping={grouping} />
                {unit && <span className="ml-1.5 text-2xl sm:text-3xl">{unit}</span>}
              </dd>
              <dt className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-ink-400">{label}</dt>
              <span aria-hidden className="mt-3 h-0.5 w-6 rounded-full bg-gold-400 transition-all duration-500 group-hover:w-14" />
            </div>
          ))}
        </Reveal>
      </section>

      {/* --------------------------------------------------------- value chain */}
      <section className="container-x py-20 sm:py-24">
        <Reveal>
          <SectionHeading
            badge="Facilities" icon={Factory}
            title={<>Our Integrated <span className="text-gold">Value Chain</span></>}
            subtitle="From chrome ore to finished ferrochrome, every step under one roof."
          />
        </Reveal>
        <Reveal as="ol" stagger={90} from="zoom" className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_CHAIN.map(({ icon: Icon, image, title, text, href }, i) => (
            <li key={href} className="relative">
              <Link href={href} className="card card-hover group relative flex h-full flex-col overflow-hidden">
                {/* gold fill rising from the bottom on hover */}
                <span aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-1 origin-left scale-x-0 bg-gradient-to-r from-gold-300 to-gold-600 transition-transform duration-500 group-hover:scale-x-100" />
                {image && (
                  <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
                    <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent" />
                  </div>
                )}
                <div className={`flex flex-1 flex-col p-6 ${image ? "pt-0" : "pt-7"}`}>
                  <span className={`icon-tile transition duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-gold-400 group-hover:text-white ${image ? "relative -mt-6 bg-white shadow-[var(--shadow-card)]" : ""}`}>
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm text-ink-500">{text}</p>
                  <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-gold-700 opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    Learn more <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
              <span className="absolute -left-2 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 font-display text-sm font-bold text-white shadow-[var(--shadow-gold)] ring-4 ring-ink-50">
                {i + 1}
              </span>
            </li>
          ))}
          <li className="relative">
            <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener"
               className="group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 to-ink-800 p-6 text-white shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1">
              <span aria-hidden className="glow-breathe absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/25 blur-2xl" />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300 transition duration-500 group-hover:rotate-12"><Globe2 className="h-6 w-6" /></span>
              <span className="relative">
                <span className="block font-display text-lg font-semibold text-white">Order online</span>
                <span className="mt-1.5 block text-sm text-ink-200">Enquire, get quotes and track orders on Balasore Connect.</span>
              </span>
              <span className="relative text-sm font-semibold text-gold-300">Open Balasore Connect →</span>
            </a>
          </li>
        </Reveal>
      </section>

      {/* ------------------------------------------------- furnace band (parallax) */}
      <section className="relative isolate overflow-hidden bg-ink-950 py-24 sm:py-32">
        <div aria-hidden className="absolute inset-0 -z-10">
          <span className="glow-breathe absolute bottom-[-30%] left-[55%] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(240_150_40/0.45),rgb(200_80_20/0.15)_45%,transparent_70%)]" />
          <span className="absolute inset-0 bg-[radial-gradient(50rem_20rem_at_10%_0%,rgb(29_143_216/0.14),transparent_70%)]" />
          <div className="hero-grid absolute inset-0 opacity-30 invert" />
        </div>
        <Sparks />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <Reveal stagger={140} from="left">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              <Flame className="h-3.5 w-3.5" /> Inside our plants
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Six furnaces. Two plants. <span className="text-gold">One standard of quality.</span>
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-200">
              Chrome ore from our own mines is smelted in submerged arc furnaces into high carbon ferrochrome, the alloy that gives
              stainless steel its strength and resistance to corrosion.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/Production-Process" className="btn-gold btn-sheen group px-6 py-3">
                See the production process <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link href="/Products" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Product specifications
              </Link>
            </div>
          </Reveal>
          {/* ferrochrome = chromium + iron: two element tiles floating at different depths */}
          <div aria-hidden className="relative mx-auto h-80 w-full max-w-md sm:h-96">
            <span className="glow-breathe absolute inset-[15%] rounded-full bg-gold-400/25 blur-3xl" />
            <Parallax speed={0.08} className="absolute right-0 top-4 w-40 sm:w-44">
              <Reveal from="right" delay={350} duration={1100}>
                <div className="float-turn rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-ink-200 shadow-2xl backdrop-blur-md" style={{ animationDelay: "-3s" }}>
                  <div className="flex justify-between text-sm font-semibold"><span>26</span><span className="text-ink-400">55.845</span></div>
                  <div className="mt-3 font-display text-6xl font-extrabold text-white/80">Fe</div>
                  <div className="mt-2 text-xs uppercase tracking-[0.2em] text-ink-400">Iron</div>
                </div>
              </Reveal>
            </Parallax>
            <Parallax speed={0.22} className="absolute bottom-0 left-2 w-56 sm:left-6 sm:w-64">
              <Reveal from="zoom" duration={1100}>
                <div className="float-turn rounded-3xl border border-gold-300/40 bg-gradient-to-br from-gold-300/25 via-gold-500/10 to-transparent p-6 shadow-[0_30px_60px_-20px_rgb(29_143_216/0.5)] backdrop-blur-md">
                  <div className="flex justify-between text-base font-semibold text-gold-200"><span>24</span><span className="text-gold-300/80">51.996</span></div>
                  <div className="text-gold mt-4 font-display text-8xl font-extrabold leading-none">Cr</div>
                  <div className="mt-3 text-sm uppercase tracking-[0.25em] text-gold-200">Chromium</div>
                  <div className="mt-4 h-px bg-gradient-to-r from-gold-300/60 to-transparent" />
                  <div className="mt-3 text-xs text-ink-200">50–70% of every tonne of ferrochrome</div>
                </div>
              </Reveal>
            </Parallax>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- about */}
      <section className="overflow-hidden bg-white py-20 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal from="left">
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
          </Reveal>
          <Reveal stagger={130} from="right" className="grid gap-5 sm:grid-cols-2">
            <Link href="/Products" className="card card-hover group p-6 sm:col-span-2 sm:flex sm:items-center sm:gap-6">
              <img src="/images/ferro_chrome.png" alt="Ferrochrome" className="mx-auto h-32 w-auto shrink-0 transition duration-700 group-hover:-rotate-6 group-hover:scale-110" />
              <div>
                <h3 className="text-xl font-semibold">High Carbon Ferrochrome</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  An alloy of chromium and iron with 50–70% chromium, the key ingredient that gives stainless steel its corrosion resistance.
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gold-700">View products <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
            <Link href="/Quality-Assurance" className="card card-hover group p-6">
              <span className="icon-tile transition duration-500 group-hover:-rotate-6 group-hover:bg-gold-400 group-hover:text-white"><Leaf className="h-6 w-6" /></span>
              <h3 className="mt-4 font-semibold">Quality Assurance</h3>
              <p className="mt-1 text-sm text-ink-500">ISO certified systems and processes.</p>
            </Link>
            <Link href="/Location-with-Road-Map" className="card card-hover group p-6">
              <span className="icon-tile transition duration-500 group-hover:-rotate-6 group-hover:bg-gold-400 group-hover:text-white"><Globe2 className="h-6 w-6" /></span>
              <h3 className="mt-4 font-semibold">Global Presence</h3>
              <p className="mt-1 text-sm text-ink-500">Serving customers across the world.</p>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- news/events */}
      <section className="container-x py-20 sm:py-24">
        <Reveal>
          <SectionHeading
            badge="Newsroom" icon={Newspaper}
            title={<>Latest <span className="text-gold">News</span> &amp; Events</>}
            subtitle="What is happening at Balasore Alloys."
          />
        </Reveal>
        {news.length + events.length === 0 ? (
          <p className="text-center text-ink-500">News will appear here soon.</p>
        ) : (
          <Reveal stagger={110} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 3).map((n) => <MediaCard key={`n${n.id}`} item={n} tag="News" />)}
            {events.slice(0, 3).map((n) => <MediaCard key={`e${n.id}`} item={n} tag="Event" />)}
          </Reveal>
        )}
        <Reveal className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={home?.news.url || "/Current-News"} className="btn-outline"><Newspaper className="h-4 w-4" /> All news</Link>
          <Link href={home?.events.url || "/Events"} className="btn-outline"><CalendarDays className="h-4 w-4" /> All events</Link>
        </Reveal>
      </section>

      {/* ---------------------------------------------------- CSR + customers */}
      <Reveal as="section" stagger={150} className="container-x grid gap-6 pb-20 lg:grid-cols-2">
        <Link href="/CSR" className="card card-hover group grid overflow-hidden sm:grid-cols-2">
          <span className="overflow-hidden">
            <img src="/images/csr_pic.jpg" alt="CSR activities" className="h-full min-h-48 w-full object-cover transition duration-700 group-hover:scale-110" />
          </span>
          <div className="p-7">
            <span className="icon-tile transition duration-500 group-hover:-rotate-6 group-hover:bg-gold-400 group-hover:text-white"><HeartHandshake className="h-6 w-6" /></span>
            <h3 className="mt-4 text-xl font-semibold">Corporate Social Responsibility</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">Our initiatives for the communities around our operations.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold-700">Our CSR work <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
          </div>
        </Link>
        <div className="card min-w-0 overflow-hidden p-7">
          <span className="icon-tile"><Users className="h-6 w-6" /></span>
          <h3 className="mt-4 text-xl font-semibold">Trusted by industry leaders</h3>
          <p className="mt-2 text-sm text-ink-500">Some of the companies that rely on our ferrochrome.</p>
          <div className="mt-6 space-y-3">
            <LogoMarquee logos={CUSTOMERS.slice(0, 8)} />
            <LogoMarquee logos={CUSTOMERS.slice(8)} reverse speed={38} />
          </div>
          <div className="mt-6"><ArrowLink href="/Our-Valued-Customers">See our valued customers</ArrowLink></div>
        </div>
      </Reveal>

      {/* ----------------------------------------------------------- Connect */}
      <section className="container-x">
        <Reveal from="zoom" duration={1000}>
          {/* a light runs round the border */}
          <div className="relative overflow-hidden rounded-3xl p-0.5">
            <span aria-hidden className="border-spin absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,rgb(134_193_236/0.9)_40deg,transparent_100deg,transparent_180deg,rgb(29_143_216/0.6)_220deg,transparent_280deg)]" style={{ transformOrigin: "center" }} />
            <div className="relative overflow-hidden rounded-[calc(1.5rem-2px)] bg-ink-950 px-6 py-14 text-center sm:px-12 lg:py-20">
              <div aria-hidden className="glow-breathe absolute inset-0 bg-[radial-gradient(40rem_20rem_at_50%_0%,rgb(29_143_216/0.25),transparent_70%)]" />
              <div aria-hidden className="hero-grid absolute inset-0 opacity-40 invert" />
              <Reveal stagger={120} delay={200} className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
                  <Globe2 className="h-3.5 w-3.5" /> Balasore Connect
                </span>
                <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  Source ferrochrome <span className="text-gold">smarter &amp; faster</span>
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-200">
                  Our digital procurement platform: structured enquiries, faster commercial responses, product visibility and order tracking.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a href="https://connect.balasorealloys.in/" target="_blank" rel="noopener" className="btn-gold btn-sheen px-6 py-3">
                    Open Balasore Connect <ExternalLink className="h-4 w-4" />
                  </a>
                  <Link href="/customer-connect" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                    Talk to our account managers
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
