"use client";

/**
 * Home-hero text as two scenes that take turns in the same place, on a loop:
 *
 *   scene 1  the red rule draws in, the eyebrow types out, and the headline writes itself
 *            letter by letter — each letter flipping up into place in 3D behind a blue
 *            cursor — holds, then vanishes in 3D (the letters scatter back into the depth)
 *   scene 2  the lead paragraph comes in word by word, each word tilting up out of the
 *            page, while 1984 and 175,000 count up — holds, then vanishes the same way
 *
 * Both scenes sit in one grid cell, so the block is always as tall as the taller of the two
 * and nothing below it (the buttons) ever moves. The server renders both scenes' text, so
 * search engines, screen readers and visitors without JavaScript get all of it; visitors
 * who ask for reduced motion get both, still, one under the other.
 */
import { useEffect, useLayoutEffect, useRef } from "react";

type Piece = string | { count: number; from: number; grouping?: boolean };

const CURSOR = "3px 0 0 0 #6ec4f5";                  // the mark's blue, lifted for the dark film
const EYEBROW_MS = 30, TYPE_MS = 55, FLIP_MS = 520;   // writing
const HOLD_HEADLINE_MS = 3200, HOLD_LEAD_MS = 4800;   // how long each scene stays
const VANISH_MS = 1300, GAP_MS = 450;                 // leaving, and the pause before the next scene
const EASE_OUT = "cubic-bezier(.2,.8,.2,1)", EASE_AWAY = "cubic-bezier(.55,0,.75,.4)";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const fmt = (n: number, grouping = true) => Math.round(n).toLocaleString("en-US", { useGrouping: grouping });
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroCopy({ eyebrow, headline, lead, headlineClass, leadClass }: {
  eyebrow: string; headline: string; lead: Piece[]; headlineClass?: string; leadClass?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  // Moving version: stack the two scenes in one grid cell and hide everything before the
  // first paint, so the finished text does not flash before scene 1 starts writing.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || calm()) return;
    Array.from(el.children).forEach((c) => { (c as HTMLElement).style.gridArea = "1 / 1"; });
    el.querySelectorAll<HTMLElement>("[data-ch],[data-w]").forEach((c) => { c.style.opacity = "0"; });
    el.querySelectorAll<HTMLElement>("[data-rule]").forEach((r) => { r.style.transform = "scaleX(0)"; });
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || calm()) return;
    let alive = true;
    const timers = new Set<number>();
    const wait = (ms: number) => new Promise<void>((done) => {
      const t = window.setTimeout(() => { timers.delete(t); done(); }, ms);
      timers.add(t);
    });

    const eyebrowEl = el.querySelector<HTMLElement>("[data-eyebrow]")!;
    const rule = el.querySelector<HTMLElement>("[data-rule]")!;
    const brow = Array.from(el.querySelectorAll<HTMLElement>("[data-eyebrow] [data-ch]"));
    const chars = Array.from(el.querySelectorAll<HTMLElement>("h1 [data-ch]"));
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-lead] [data-w]"));
    const counts = Array.from(el.querySelectorAll<HTMLElement>("[data-lead] [data-count]"));

    let caret: HTMLElement | null = null;
    const setCaret = (c: HTMLElement | null) => {
      if (caret) caret.style.boxShadow = "";
      caret = c;
      if (caret) caret.style.boxShadow = CURSOR;
    };

    const countUp = () => counts.forEach((n) => {
      const to = Number(n.dataset.count), from = Number(n.dataset.from), grouping = n.dataset.grouping !== "0";
      const t0 = performance.now();
      const tick = (now: number) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / 1700);
        n.textContent = fmt(from + (to - from) * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)), grouping);
        if (p < 1) requestAnimationFrame(tick);
      };
      n.textContent = fmt(from, grouping);
      requestAnimationFrame(tick);
    });

    /** 3D exit: every piece flies back into the depth at its own random angle, blurring out. */
    const scatter = (pieces: HTMLElement[], stagger: number) => pieces.map((c, i) => {
      const r = (a: number) => (Math.random() * 2 - 1) * a;
      return c.animate(
        [{ opacity: 1, transform: "perspective(500px) translate3d(0,0,0) rotateX(0) rotateY(0)", filter: "blur(0)" },
         { opacity: 0, filter: "blur(6px)",
           transform: `perspective(500px) translate3d(${r(40)}px, ${r(30) - 20}px, ${-260 - Math.random() * 200}px) rotateX(${r(120)}deg) rotateY(${r(160)}deg)` }],
        { duration: VANISH_MS, delay: i * stagger, easing: EASE_AWAY, fill: "forwards" });
    });
    /** after an exit: hide the pieces for real and drop the finished animations */
    const reset = (pieces: HTMLElement[], anims: Animation[]) => {
      pieces.forEach((c) => { c.style.opacity = "0"; c.getAnimations().forEach((a) => a.cancel()); });
      anims.forEach((a) => a.cancel());
    };

    (async () => {
      await wait(400);
      while (alive) {
        // ---- scene 1: eyebrow, then the headline written letter by letter in 3D
        const ruleIn = rule.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
          { duration: 500, easing: EASE_OUT, fill: "forwards" });
        await wait(350);
        for (const c of brow) { if (!alive) return; c.style.opacity = "1"; await wait(EYEBROW_MS); }
        await wait(200);
        for (const c of chars) {
          if (!alive) return;
          c.style.opacity = "1";
          c.animate(
            [{ opacity: 0, transform: "perspective(500px) rotateX(-95deg) translateZ(18px)", filter: "blur(2px)" },
             { opacity: 1, offset: 0.55 },
             { opacity: 1, transform: "perspective(500px) rotateX(0) translateZ(0)", filter: "blur(0)" }],
            { duration: FLIP_MS, easing: "cubic-bezier(.2,.9,.25,1.15)" });
          setCaret(c);
          await wait(c.dataset.end ? TYPE_MS * 3 : TYPE_MS);   // a beat between words, as a hand writes
        }
        await wait(FLIP_MS);
        setCaret(null);                                         // no cursor left blinking on the hold
        await wait(HOLD_HEADLINE_MS);
        if (!alive) return;

        // scene 1 vanishes: letters scatter into the depth, the eyebrow tilts away
        const out1 = scatter(chars, 9);
        out1.push(eyebrowEl.animate(
          [{ opacity: 1, transform: "perspective(900px) rotateX(0) translateZ(0)", filter: "blur(0)" },
           { opacity: 0, transform: "perspective(900px) rotateX(38deg) translateZ(-120px)", filter: "blur(4px)" }],
          { duration: VANISH_MS, easing: EASE_AWAY, fill: "forwards" }));
        await wait(VANISH_MS + chars.length * 9 + 100);
        if (!alive) return;
        reset([...chars, ...brow], out1);
        ruleIn.cancel();
        rule.style.transform = "scaleX(0)";
        await wait(GAP_MS);

        // ---- scene 2: the lead paragraph, word by word, each tilting up out of the page
        words.forEach((w, i) => {
          w.style.opacity = "1";
          w.animate(
            [{ opacity: 0, transform: "perspective(600px) rotateX(-70deg) translateY(.4em)", filter: "blur(4px)" },
             { opacity: 1, transform: "perspective(600px) rotateX(0) translateY(0)", filter: "blur(0)" }],
            { duration: 700, delay: i * 45, easing: EASE_OUT, fill: "backwards" });
        });
        await wait(500);
        countUp();
        await wait(words.length * 45 + 700 + HOLD_LEAD_MS);
        if (!alive) return;

        // scene 2 vanishes the same way, and scene 1 writes itself again
        const out2 = scatter(words, 22);
        await wait(VANISH_MS + words.length * 22 + 100);
        if (!alive) return;
        reset(words, out2);
        await wait(GAP_MS);
      }
    })();

    return () => { alive = false; timers.forEach((t) => window.clearTimeout(t)); };
  }, []);

  const headWords = headline.split(/\s+/).filter(Boolean);
  return (
    <div ref={root} className="grid">
      {/* scene 1 */}
      <div>
        <span data-eyebrow="" className="inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-white/85">
          <span data-rule="" aria-hidden className="h-[2px] w-7 origin-left bg-logo-red [box-shadow:0_0_10px_rgb(0_0_0/0.4)]" />
          <span className="sr-only">{eyebrow}</span>
          <span aria-hidden>{Array.from(eyebrow).map((c, i) => <span key={i} data-ch="">{c}</span>)}</span>
        </span>

        <h1 className={headlineClass}>
          <span className="sr-only">{headline}</span>
          <span aria-hidden>
            {headWords.map((w, i) => (
              <span key={i}>
                {/* a word never breaks across lines while it is being written */}
                <span className="inline-block whitespace-nowrap">
                  {Array.from(w).map((c, j) => (
                    // inline-block so each letter can turn in 3D; hinged on its baseline
                    <span key={j} data-ch="" data-end={j === w.length - 1 ? "" : undefined}
                          className="inline-block origin-bottom">{c}</span>
                  ))}
                </span>
                {i < headWords.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
        </h1>
      </div>

      {/* scene 2: level with the middle of scene 1 while they share the cell */}
      <p data-lead="" className={`${leadClass ?? ""} self-center`}>
        {lead.map((p, i) =>
          typeof p === "string"
            ? p.split(/(\s+)/).map((w, j) => (/^\s*$/.test(w) ? w
                : <span key={`${i}-${j}`} data-w="" className="inline-block origin-bottom">{w}</span>))
            : (
              <span key={i} data-w="" className="inline-block origin-bottom">
                <span data-count={p.count} data-from={p.from} data-grouping={p.grouping === false ? "0" : "1"} className="tabular-nums">
                  {fmt(p.count, p.grouping !== false)}
                </span>
              </span>
            ))}
      </p>
    </div>
  );
}
