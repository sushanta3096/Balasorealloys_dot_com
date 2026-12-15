"use client";

import { useEffect } from "react";

/**
 * Fades the feature rows in as they scroll into view.
 *
 * The rows come from CMS HTML, so they are plain markup rather than React elements and
 * cannot use <Reveal>. Nothing is hidden until this runs, and nothing is armed when the
 * visitor has asked for reduced motion — so the content is never trapped behind an
 * animation that will not play.
 */
export default function CmsReveal() {
  useEffect(() => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>(".feature-row"));
    if (!rows.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const row of rows) row.classList.add("reveal-armed");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("reveal-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const row of rows) io.observe(row);
    return () => io.disconnect();
  }, []);

  return null;
}
