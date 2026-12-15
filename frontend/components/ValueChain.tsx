"use client";

import { useEffect, useRef, useState } from "react";
import { Factory, FlaskConical, Mountain, Ship, Sparkles, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Stage {
  icon: LucideIcon;
  step: string;
  /** photo: public/images/mine-to-metal/<slug>.jpg (optional, see STAGE_SLUGS) */
  slug: string;
  title: string;
  body: string;
  figure?: string;
  figureLabel?: string;
}

/**
 * Mine to metal: the journey from chrome ore to ferrochrome and the products it ends up in.
 *
 * Drawn in markup rather than shipped as a picture. An infographic is the one thing on a
 * page that must stay legible at every width and in every pixel density, and it carries
 * text — a flattened image would blur on retina screens, break on a phone, be invisible to
 * search engines and unreadable to a screen reader. Here each stage is a real list item.
 */
const STAGES: Stage[] = [
  {
    icon: Mountain,
    step: "01",
    slug: "mines",
    title: "Captive chrome-ore mines",
    body: "Chromite is mined from our own leases in Odisha, giving us control of grade and supply from the very first step.",
    figure: "100%",
    figureLabel: "Captive ore",
  },
  {
    icon: Truck,
    step: "02",
    slug: "beneficiation",
    title: "Beneficiation",
    body: "Run-of-mine ore is crushed, screened and concentrated to raise its chrome content and strip waste rock.",
    figure: "Cr:Fe",
    figureLabel: "Ratio upgraded",
  },
  {
    icon: Factory,
    step: "03",
    slug: "smelting",
    title: "Submerged arc smelting",
    body: "Six furnaces across two plants reduce the concentrate at temperatures beyond 1,600 °C into high carbon ferrochrome.",
    figure: "6",
    figureLabel: "Furnaces",
  },
  {
    icon: FlaskConical,
    step: "04",
    slug: "quality",
    title: "Quality assurance",
    body: "Every heat is sampled and assayed, so each consignment leaves with a certified chemistry against the customer's grade.",
    figure: "50–70%",
    figureLabel: "Chromium content",
  },
  {
    icon: Ship,
    step: "05",
    slug: "despatch",
    title: "Despatch worldwide",
    body: "Sized and packed ferrochrome moves through Indian ports to stainless mills across Asia, Europe and beyond.",
    figure: "175k",
    figureLabel: "MTPA capacity",
  },
  {
    icon: Sparkles,
    step: "06",
    slug: "stainless",
    title: "Stainless steel",
    body: "Chromium is what gives stainless its corrosion resistance — in cutlery, transport, construction and energy.",
    figure: "∞",
    figureLabel: "Infinitely recyclable",
  },
];

/**
 * `images` maps a stage slug to its photo URL. The page builds it on the server from the files
 * in public/images/mine-to-metal (mines.jpg, beneficiation.jpg, smelting.jpg, quality.jpg,
 * despatch.jpg, stainless.jpg); a stage without a photo keeps its plain panel, so photos can
 * be added one at a time.
 */
export default function ValueChain({ images = {} }: { images?: Record<string, string> }) {
  const ref = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(0);

  // Stages light up as the chain scrolls past, so the eye is walked along it in order
  // rather than meeting six finished panels at once.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setLit(STAGES.length); return; }
    const items = Array.from(el.children);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = items.indexOf(e.target);
            if (i >= 0) setLit((v) => Math.max(v, i + 1));
          }
        });
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0.25 },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} className="relative grid gap-px bg-steel-200 sm:grid-cols-2 lg:grid-cols-3">
      {STAGES.map((s, i) => {
        const on = i < lit;
        const Icon = s.icon;
        const image = images[s.slug];
        return (
          <li
            key={s.step}
            className="group relative bg-white p-7 transition-colors duration-500 sm:p-9"
            style={{ transitionDelay: `${(i % 3) * 90}ms` }}
          >
            {/* progress rule: fills as the stage lights up, so the six panels read as one chain */}
            <span aria-hidden
                  className={`absolute left-0 top-0 z-10 h-[3px] bg-gold-500 transition-[width] duration-700 ease-out ${on ? "w-full" : "w-0"}`}
                  style={{ transitionDelay: `${(i % 3) * 120}ms` }} />
            {/* photo across the top of the panel, edge to edge; eases in slightly on hover */}
            {image && (
              <div className="-mx-7 -mt-7 mb-7 aspect-[16/10] overflow-hidden bg-steel-100 sm:-mx-9 sm:-mt-9 sm:mb-8">
                <img src={image} alt="" loading="lazy"
                     className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
              </div>
            )}
            <div className="flex items-start justify-between gap-4">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center transition-colors duration-500
                                ${on ? "bg-ink-900 text-gold-400" : "bg-steel-100 text-steel-400"}`}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-display text-4xl font-bold leading-none text-steel-200 transition-colors duration-500 group-hover:text-gold-200">
                {s.step}
              </span>
            </div>
            <h3 className="mt-6 font-display text-lg font-bold tracking-tight text-ink-900">{s.title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-500">{s.body}</p>
            {s.figure && (
              <div className="mt-6 border-t border-steel-200 pt-4">
                <div className="font-display text-2xl font-extrabold leading-none text-gold-600">{s.figure}</div>
                <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-steel-500">{s.figureLabel}</div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
