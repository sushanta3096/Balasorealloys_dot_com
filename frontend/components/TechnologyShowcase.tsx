import { createElement, type CSSProperties } from "react";
import Link from "next/link";
import {
  Activity, ArrowRight, BrainCircuit, CircleCheck, Cpu, Database, Factory, Flame, Gauge, Radar, Recycle, Zap, type LucideIcon,
} from "lucide-react";

import type { TechnologyPage, TechStat } from "@/lib/technology";
import { Reveal } from "./Motion";
import TechJumpBar from "./TechJumpBar";

/**
 * Technology Adoption, set as a designed page from the CMS block's own words
 * (lib/technology.ts): the headline with the page's key figures, the automation journey as a
 * timeline band, a jump bar over the capabilities, each capability beside its photograph
 * (alternating sides) with its points, figures and tags, and the closing pillars.
 */

/** an icon for a closing pillar, by its words */
const PILLAR_ICONS: [RegExp, LucideIcon][] = [
  [/\bai\b|machine learning|intelligen/i, BrainCircuit],
  [/monitor|real.time/i, Activity],
  [/electri|mining|fleet/i, Zap],
  [/sustain|recover|green|carbon/i, Recycle],
  [/safety|surveil/i, Radar],
  [/automat|control/i, Cpu],
  [/plant|process/i, Factory],
];
const pillarIcon = (s: string) => PILLAR_ICONS.find(([re]) => re.test(s))?.[1] ?? Gauge;

/** an icon for a journey step, by its words */
const MILESTONE_ICONS: [RegExp, LucideIcon][] = [
  [/\bai\b|machine learning|intelligen/i, BrainCircuit],
  [/\bsap\b|erp|enterprise|data layer/i, Database],
  [/monitor|real.time|live/i, Activity],
  [/furnace|electrode/i, Flame],
  [/scada|supervisory/i, Radar],
  [/automat|control/i, Cpu],
];
const milestoneIcon = (s: string) => MILESTONE_ICONS.find(([re]) => re.test(s))?.[1] ?? Gauge;

function Figure({ s, dark = false }: { s: TechStat; dark?: boolean }) {
  return (
    <>
      <span className={`flex items-baseline gap-1.5 font-display leading-none ${dark ? "text-white" : "text-logo-blue"}`}>
        <span className="text-[2.1rem] sm:text-[2.4rem]">{s.value}</span>
        <span className={`text-base font-sans font-semibold ${dark ? "text-white/70" : "text-ink-500"}`}>{s.unit}</span>
      </span>
      <span className={`mt-2 block text-[0.72rem] font-semibold uppercase leading-snug tracking-[0.14em] ${dark ? "text-white/60" : "text-ink-500"}`}>{s.label}</span>
    </>
  );
}

export default function TechnologyShowcase({ data }: { data: TechnologyPage }) {
  const { heading, intro, timelineTitle, timelineText, milestones, capabilities, closing } = data;
  const total = String(capabilities.length).padStart(2, "0");
  // the page's headline figures, gathered from the capabilities that carry them
  const kpis = capabilities.flatMap((c) => c.stats.map((s) => ({ ...s, from: c.title }))).slice(0, 4);

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* A — the headline and the figures */}
      <section className={`grid items-center gap-12 ${kpis.length ? "lg:grid-cols-[1.05fr_1fr] lg:gap-16" : ""}`}>
        <Reveal>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-logo-blue">
            <span aria-hidden className="h-px w-8 bg-logo-blue" /> Technology adoption
          </p>
          {heading && <h2 className="mt-4 font-display text-[2.2rem] leading-[1.08] text-ink-900 sm:text-[3.1rem]">{heading}</h2>}
          {intro && <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">{intro}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#tech-capabilities" className="inline-flex items-center gap-2 rounded-full bg-logo-blue px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_94_160/0.9)] transition hover:bg-[#0b4f86]">
              Explore {capabilities.length} capabilities <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            {milestones.length > 0 && (
              <a href="#tech-journey" className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-logo-blue hover:text-logo-blue">
                Our journey
              </a>
            )}
          </div>
        </Reveal>

        {kpis.length > 0 && (
          <Reveal as="dl" stagger={90} className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-[#dcebf8] ring-1 ring-[#dcebf8] shadow-[0_30px_60px_-36px_rgb(15_22_38/0.45)]">
            {kpis.map((k, i) => (
              <div key={k.value + k.label} className={`relative p-6 sm:p-8 ${i === 0 ? "bg-logo-blue" : "bg-white"}`}>
                <dt className="sr-only">{k.label}</dt>
                <dd><Figure s={k} dark={i === 0} /></dd>
                <p className={`mt-4 text-xs ${i === 0 ? "text-white/70" : "text-ink-400"}`}>{k.from}</p>
              </div>
            ))}
          </Reveal>
        )}
      </section>

      {/* B — the journey */}
      {milestones.length > 0 && (
        <Reveal as="section" from="zoom" className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#1d8fd8_0%,#1670b0_60%,#125f99_100%)] px-6 py-12 text-white sm:px-12 sm:py-16">
          <span id="tech-journey" className="absolute -top-28" aria-hidden />
          <span aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgb(56_152_230/0.35),transparent_65%)]" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:44px_44px]" />

          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">Our journey</p>
            {timelineTitle && <h2 className="mt-3 font-display text-[1.7rem] leading-tight text-white sm:text-[2.2rem]">{timelineTitle}</h2>}
            {timelineText && <p className="mt-3 text-white/85 sm:text-lg">{timelineText}</p>}
          </div>

          {/* a staircase on wide screens: each step stands a little higher than the one before,
              climbing to the newest; on phones the steps stack down a line */}
          <Reveal
            as="ol"
            stagger={110}
            className="relative mt-12 grid gap-5 pl-9 lg:mt-14 lg:items-end lg:gap-4 lg:pl-0 lg:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
            style={{ "--n": milestones.length } as CSSProperties}
          >
            <span aria-hidden className="absolute bottom-4 left-[0.85rem] top-4 w-px bg-gradient-to-b from-white/25 via-white/50 to-white lg:hidden" />
            {milestones.map((m, i) => {
              const now = i === milestones.length - 1;
              const lift = i * 2.4; // rem of ground below each step on wide screens: the newest stands highest
              return (
                <li key={m.year + m.title} className="relative lg:pb-[var(--lift)]" style={{ "--lift": `${lift}rem` } as CSSProperties}>
                  {/* phones: the dot on the line */}
                  <span aria-hidden className={`absolute -left-9 top-6 z-10 h-[0.85rem] w-[0.85rem] translate-x-[0.43rem] rounded-full ring-4 lg:hidden ${now ? "bg-white ring-white/35" : "bg-[#1670b0] ring-white/30"}`} />
                  {/* wide screens: the riser down to the ground line */}
                  <span aria-hidden className={`absolute bottom-0 left-7 hidden w-px lg:block ${now ? "bg-white/70" : "bg-white/30"}`} style={{ height: `${lift}rem` }} />

                  <div className={`group relative flex flex-col overflow-hidden rounded-2xl p-5 lg:min-h-[20rem] xl:min-h-[16.5rem] transition duration-300 hover:-translate-y-1 ${
                    now ? "bg-white shadow-[0_24px_50px_-18px_rgb(8_40_80/0.6)] ring-2 ring-white"
                        : "bg-white shadow-[0_18px_40px_-20px_rgb(8_40_80/0.5)]"}`}>
                    <span aria-hidden className={`pointer-events-none absolute -right-2 -top-3 font-display text-[4.5rem] leading-none text-logo-blue/10`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${now ? "bg-logo-blue text-white" : "bg-[#e9f4fc] text-logo-blue"}`}>
                        {createElement(milestoneIcon(`${m.title} ${m.year}`), { className: "h-5 w-5", "aria-hidden": true })}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] ${now ? "bg-logo-blue text-white" : "bg-[#e9f4fc] text-[#1670b0]"}`}>
                        {m.year}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[1.05rem] font-semibold leading-snug text-ink-900">{m.title}</h3>
                    {m.text && <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-600">{m.text}</p>}
                  </div>
                </li>
              );
            })}
          </Reveal>
          {/* the ground line under the staircase, from the first year to the newest */}
          <div aria-hidden className="relative mt-0 hidden items-center gap-3 lg:flex">
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-white/80">{milestones[0].year}</span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/30 via-white/55 to-white" />
            <ArrowRight className="h-4 w-4 text-white" />
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-white">Today</span>
          </div>
        </Reveal>
      )}

      {/* C — the capabilities */}
      <section aria-labelledby="tech-caps" className="relative">
        <span id="tech-capabilities" className="absolute -top-28" aria-hidden />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-logo-blue">What runs the plant</p>
            <h2 id="tech-caps" className="mt-2 font-display text-[1.9rem] text-ink-900 sm:text-[2.4rem]">Our technology, furnace to boardroom</h2>
          </div>
          <p className="text-sm text-ink-500">{capabilities.length} capabilities</p>
        </div>

        {/* the jump bar, kept in view while reading */}
        <TechJumpBar titles={capabilities.map((c) => c.title)} />

        <div className="mt-14 space-y-20 sm:mt-20 sm:space-y-28">
          {capabilities.map((c, i) => {
            const flip = i % 2 === 1;
            const n = String(i + 1).padStart(2, "0");
            const [lead, ...more] = c.paragraphs;
            return (
              <article key={c.title} id={`tech-${i + 1}`} className="grid scroll-mt-40 items-center gap-8 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
                {c.image && (
                  <Reveal from={flip ? "right" : "left"} className={flip ? "lg:order-2" : ""}>
                    <figure className="group relative">
                      <span aria-hidden className={`absolute -bottom-4 h-2/3 w-2/3 rounded-3xl bg-[#e8f2fb] ${flip ? "-left-4" : "-right-4"}`} />
                      <div className="relative overflow-hidden rounded-3xl bg-ink-100 shadow-[0_34px_70px_-34px_rgb(15_22_38/0.6)]">
                        <img src={c.image} alt="" width={1600} height={1000} loading={i < 2 ? "eager" : "lazy"}
                             className="block aspect-[16/10] w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.05]" />
                        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0a1a33]/55 via-transparent to-transparent" />
                        <span className="absolute bottom-5 left-5 font-display text-[3.4rem] leading-none text-white/90 drop-shadow">{n}</span>
                      </div>
                    </figure>
                  </Reveal>
                )}

                <Reveal from={flip ? "left" : "right"} className={c.image ? "" : "lg:col-span-2"}>
                  <p className="font-display text-sm tracking-wide text-logo-blue">{n} <span className="text-ink-300">/ {total}</span></p>
                  <h3 className="mt-2 font-display text-[1.75rem] leading-tight text-ink-900 sm:text-[2.1rem]">{c.title}</h3>
                  <span aria-hidden className="mt-5 block h-[3px] w-12 rounded-full bg-logo-blue" />
                  {lead && <p className="mt-5 leading-relaxed text-ink-600 sm:text-[1.05rem]">{lead}</p>}

                  {c.points.length > 0 && (
                    <ul className="mt-6 space-y-3.5">
                      {c.points.map((p) => (
                        <li key={p.text} className="flex gap-3">
                          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-logo-blue" aria-hidden />
                          <span className="leading-relaxed text-ink-600">
                            {p.lead && <strong className="font-semibold text-ink-900">{p.lead}. </strong>}
                            {p.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {c.stats.length > 0 && (
                    <dl className={`mt-7 grid divide-x divide-[#dcebf8] overflow-hidden rounded-2xl bg-[#f3f8fd] ring-1 ring-[#dcebf8] ${
                      c.stats.length >= 3 ? "grid-cols-3" : c.stats.length === 2 ? "grid-cols-2" : "max-w-xs grid-cols-1"}`}>
                      {c.stats.map((s) => (
                        <div key={s.value + s.label} className="px-4 py-4 sm:px-5">
                          <dt className="sr-only">{s.label}</dt>
                          <dd>
                            <span className="flex items-baseline gap-1 font-display leading-none text-logo-blue">
                              <span className="text-[1.6rem] sm:text-[1.9rem]">{s.value}</span>
                              <span className="font-sans text-sm font-semibold text-ink-500">{s.unit}</span>
                            </span>
                            <span className="mt-1.5 block text-[0.68rem] font-semibold uppercase leading-snug tracking-[0.12em] text-ink-500">{s.label}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {more.map((p) => (
                    <p key={p} className="mt-4 text-sm leading-relaxed text-ink-500">{p}</p>
                  ))}

                  {c.tags.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {c.tags.map((t) => (
                        <li key={t} className="rounded-full border border-[#cfe3f5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#13679f]">{t}</li>
                      ))}
                    </ul>
                  )}
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      {/* D — the closing pillars */}
      {closing.length > 0 && (
        <Reveal as="section" from="zoom" className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#0b5ea0,#0f3d6e)] px-6 py-12 text-white sm:px-12 sm:py-14">
          <span aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/[0.06]" />
          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-md">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">Built on</p>
              <h2 className="mt-2 font-display text-[1.7rem] leading-tight text-white sm:text-[2rem]">Technology that makes every tonne count</h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/Production-Process" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-logo-blue transition hover:bg-[#eaf4fd]">
                  See the production process <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/enquiry" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
                  Talk to us
                </Link>
              </div>
            </div>
            <ul className={`grid flex-1 grid-cols-2 gap-3 lg:max-w-2xl ${closing.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {closing.map((c) => (
                <li key={c} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    {createElement(pillarIcon(c), { className: "h-5 w-5", "aria-hidden": true })}
                  </span>
                  <span className="mt-4 block font-semibold leading-snug text-white">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      )}
    </div>
  );
}
