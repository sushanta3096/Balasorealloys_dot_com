import { Cpu } from "lucide-react";

import type { TechnologyPage } from "@/lib/technology";
import { Reveal } from "./Motion";

/**
 * Technology Adoption, set as a designed page from the CMS block's own words
 * (lib/technology.ts): an introduction with the automation timeline, then each capability
 * beside its photograph, alternating sides, and the closing strip.
 */
export default function TechnologyShowcase({ data }: { data: TechnologyPage }) {
  const { heading, intro, timelineTitle, timelineText, milestones, capabilities, closing } = data;
  const total = String(capabilities.length).padStart(2, "0");

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* introduction and the timeline */}
      <section className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <Reveal>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-logo-blue">
            <span aria-hidden className="h-px w-8 bg-logo-blue" /> Technology adoption
          </p>
          {heading && <h2 className="mt-4 font-display text-3xl text-ink-900 sm:text-[2.6rem]">{heading}</h2>}
          {intro && <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">{intro}</p>}
        </Reveal>

        {milestones.length > 0 && (
          <Reveal from="right" className="rounded-3xl bg-[#f3f8fd] p-6 ring-1 ring-[#dcebf8] sm:p-8">
            {timelineTitle && <h2 className="font-display text-xl text-ink-900 sm:text-2xl">{timelineTitle}</h2>}
            {timelineText && <p className="mt-1.5 text-sm text-ink-500">{timelineText}</p>}
            <ol className="relative mt-7 space-y-6 before:absolute before:bottom-3 before:left-[2.375rem] before:top-3 before:w-px before:bg-logo-blue/30">
              {milestones.map((m, i) => (
                <li key={m.year + m.title} className="relative flex gap-5">
                  <span className={`relative z-10 flex h-[4.75rem] w-[4.75rem] shrink-0 items-center justify-center rounded-full border-4 border-[#f3f8fd] font-display text-lg ${
                    i === milestones.length - 1 ? "bg-logo-blue text-white" : "bg-white text-logo-blue ring-1 ring-[#cfe3f5]"}`}>
                    {m.year}
                  </span>
                  <span className="pt-3">
                    <span className="block font-semibold text-ink-900">{m.title}</span>
                    {m.text && <span className="mt-1 block text-sm leading-relaxed text-ink-600">{m.text}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        )}
      </section>

      {/* the capabilities, each beside its photograph */}
      <section aria-labelledby="tech-caps">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">What runs the plant</p>
            <h2 id="tech-caps" className="mt-2 font-display text-2xl text-ink-900 sm:text-3xl">Our technology</h2>
          </div>
          <p className="flex items-center gap-2 text-sm text-ink-500">
            <Cpu className="h-4 w-4 text-logo-blue" aria-hidden /> {capabilities.length} areas, from furnace to boardroom
          </p>
        </div>

        <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-24">
          {capabilities.map((c, i) => {
            const flip = i % 2 === 1;
            const n = String(i + 1).padStart(2, "0");
            return (
              <article key={c.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                {c.image && (
                  <Reveal from={flip ? "right" : "left"} className={flip ? "lg:order-2" : ""}>
                    <figure className="group relative overflow-hidden rounded-2xl bg-ink-100 shadow-[0_28px_60px_-30px_rgb(15_22_38/0.55)]">
                      <img src={c.image} alt="" width={1600} height={900} loading={i < 2 ? "eager" : "lazy"}
                           className="block aspect-[16/9] w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                      <span className="absolute left-4 top-4 bg-logo-blue px-3 py-1.5 font-display text-sm text-white">{n}</span>
                    </figure>
                  </Reveal>
                )}
                <Reveal from={flip ? "left" : "right"} className={c.image ? "" : "lg:col-span-2"}>
                  <p className="font-display text-sm text-logo-blue">{n} <span className="text-ink-300">/ {total}</span></p>
                  <h3 className="mt-2 font-display text-2xl text-ink-900 sm:text-[1.9rem]">{c.title}</h3>
                  <span aria-hidden className="mt-5 block h-[3px] w-12 bg-logo-blue" />
                  {c.paragraphs.slice(0, 1).map((p) => (
                    <p key={p} className="mt-5 leading-relaxed text-ink-600 sm:text-[1.05rem]">{p}</p>
                  ))}
                  {c.stat && (
                    <div className="mt-6 inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-[3px] border-logo-blue bg-[#f3f8fd] py-3 pl-4 pr-6">
                      <span className="font-display text-3xl text-logo-blue">{c.stat.value}</span>
                      <span className="text-sm font-semibold text-ink-500">{c.stat.unit}</span>
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">{c.stat.label}</span>
                    </div>
                  )}
                  {c.paragraphs.slice(1).map((p) => (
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

      {/* the closing strip */}
      {closing.length > 0 && (
        <Reveal as="section" from="zoom" className="relative overflow-hidden rounded-3xl bg-logo-blue px-6 py-10 text-white sm:px-12">
          <span aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-28 right-32 h-56 w-56 rounded-full bg-white/[0.07]" />
          <ul className="relative flex flex-col gap-6 text-center sm:flex-row sm:gap-0 sm:divide-x sm:divide-white/25">
            {closing.map((c) => (
              <li key={c} className="flex-1 px-4 font-display text-lg sm:text-xl">{c}</li>
            ))}
          </ul>
        </Reveal>
      )}
    </div>
  );
}
