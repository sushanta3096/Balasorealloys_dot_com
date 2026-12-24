"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The Technology Adoption jump bar: one chip per capability, kept under the header while the
 * capabilities are read. The chip of the capability in view is marked and scrolled into sight.
 */
export default function TechJumpBar({ titles }: { titles: string[] }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = titles.map((_, i) => document.getElementById(`tech-${i + 1}`)).filter((e): e is HTMLElement => !!e);
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      const first = items.findIndex((el) => seen.get(el));
      if (first >= 0) setActive(first);
    }, { rootMargin: "-35% 0px -55% 0px" });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [titles]);

  useEffect(() => {
    const ol = list.current;
    const chip = ol?.children[active] as HTMLElement | undefined;
    if (ol && chip) ol.scrollTo({ left: chip.offsetLeft - ol.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Capabilities" className="sticky top-[78px] z-20 -mx-4 mt-6 border-y border-ink-100 bg-white/90 px-4 backdrop-blur-md">
      <ol ref={list} className="relative flex gap-1 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {titles.map((t, i) => (
          <li key={t} className="shrink-0">
            <a href={`#tech-${i + 1}`} aria-current={i === active ? "true" : undefined}
               className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold transition ${
                 i === active ? "bg-logo-blue text-white" : "text-ink-600 hover:bg-[#eef6fd] hover:text-logo-blue"}`}>
              <span className={`font-display text-[0.72rem] ${i === active ? "text-white/75" : "text-logo-blue/70"}`}>{String(i + 1).padStart(2, "0")}</span>
              {t}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
