"use client";

/**
 * Small motion toolkit for the public site (no extra libraries).
 * Everything runs on the Web Animations API / requestAnimationFrame and starts when the element scrolls into view.
 * Visitors who ask their system for reduced motion get short fades only: no sliding, parallax or rising sparks.
 */
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

const EASE = "cubic-bezier(.2,.8,.2,1)";

export type RevealFrom = "up" | "down" | "left" | "right" | "zoom" | "fade";

function calm() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function startPose(from: RevealFrom, distance: number) {
  switch (from) {
    case "up": return `translate3d(0, ${distance}px, 0)`;
    case "down": return `translate3d(0, ${-distance}px, 0)`;
    case "left": return `translate3d(${-distance * 1.4}px, 0, 0)`;
    case "right": return `translate3d(${distance * 1.4}px, 0, 0)`;
    case "zoom": return "scale(.92)";
    default: return "none";
  }
}

/** Calls `onEnter` once, the first time the element is (mostly) on screen. */
function useOnEnter<T extends Element>(onEnter: (el: T) => void, rootMargin = "0px 0px -10% 0px") {
  const ref = useRef<T>(null);
  const cb = useRef(onEnter);
  useEffect(() => { cb.current = onEnter; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cb.current(el);
    }, { rootMargin, threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return ref;
}

/**
 * Fades/slides its content in when it scrolls into view.
 * With `stagger` (ms), each direct child animates in turn instead of the whole block.
 */
export function Reveal({
  as = "div", from = "up", delay = 0, duration = 850, distance = 40, stagger, className, style, children,
}: {
  as?: "div" | "section" | "ol" | "ul" | "dl" | "li" | "span";
  from?: RevealFrom; delay?: number; duration?: number; distance?: number; stagger?: number;
  className?: string; style?: CSSProperties; children: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const ref = useOnEnter<HTMLElement>((el) => {
    const quiet = calm();
    const targets = stagger != null ? (Array.from(el.children) as HTMLElement[]) : [el];
    targets.forEach((t, i) =>
      t.animate(
        [{ opacity: 0, transform: quiet ? "none" : startPose(from, distance) }, { opacity: 1, transform: "none" }],
        { duration: quiet ? 400 : duration, delay: delay + (stagger ?? 0) * i, easing: EASE, fill: "backwards" },
      ),
    );
    setShown(true);
  });
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} data-reveal={stagger != null ? "group" : "self"} data-shown={shown ? "" : undefined}
         className={className} style={style}>
      {children}
    </Tag>
  );
}

/** Headline that rises in word by word from behind a mask. `gold` parts use the accent:
 *  the orange gradient by default, or the navy gradient with accent="blue". Over a
 *  photograph use a flat colour — "solid" (orange) or "solidBlue" (the mark's blue,
 *  lifted) — because a clipped gradient cannot take the text-shadow that keeps the rest
 *  of the headline legible. */
export function RevealWords({ parts, delay = 150, stagger = 75, accent = "gold" }: {
  parts: { text: string; gold?: boolean }[]; delay?: number; stagger?: number; accent?: "gold" | "blue" | "solid" | "solidBlue";
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const quiet = calm();
    el.querySelectorAll<HTMLElement>("[data-word]").forEach((w, i) =>
      w.animate(
        [{ opacity: 0, transform: quiet ? "none" : "translate3d(0, 105%, 0) rotate(3deg)" }, { opacity: 1, transform: "none" }],
        { duration: quiet ? 400 : 900, delay: delay + i * stagger, easing: EASE, fill: "backwards" },
      ),
    );
    setShown(true);
  }, [delay, stagger]);

  const ACCENT = {
    gold: "text-gold", blue: "text-blue",
    solid: "text-gold-solid", solidBlue: "text-blue-solid",
  } as const;
  const words = parts.flatMap((p) => p.text.split(/\s+/).filter(Boolean).map((w) => ({ w, gold: p.gold })));
  return (
    <span ref={ref} data-words="" data-shown={shown ? "" : undefined}>
      {words.map(({ w, gold }, i) => (
        <span key={i}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <span data-word="" className={`inline-block ${gold ? ACCENT[accent] : ""}`}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

/** Number that counts up when it scrolls into view. The server renders the final value (good for search engines). */
export function CountUp({ to, from = 0, duration = 2000, grouping = true }: { to: number; from?: number; duration?: number; grouping?: boolean }) {
  const fmt = (n: number) => Math.round(n).toLocaleString("en-US", { useGrouping: grouping });
  const ref = useOnEnter<HTMLSpanElement>((el) => {
    const t0 = performance.now();
    const ms = calm() ? 600 : duration;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(2, -10 * p);          // ease-out expo
      el.textContent = fmt(from + (to - from) * (p === 1 ? 1 : eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, "0px 0px -5% 0px");
  // start from `from` as soon as the page is interactive, so the count is visible
  useEffect(() => { if (ref.current && ref.current.dataset.started !== "1") { ref.current.dataset.started = "1"; ref.current.textContent = fmt(from); } });
  return <span ref={ref} className="tabular-nums">{fmt(to)}</span>;
}

/** Moves its content slower/faster than the page while scrolling (depth). */
export function Parallax({ speed = 0.2, className, style, children }: { speed?: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = (el.parentElement ?? el).getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const offset = (r.top + r.height / 2 - innerHeight / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [speed]);
  return <div ref={ref} className={className} style={{ willChange: "transform", ...style }}>{children}</div>;
}

/** Thin gold bar showing how far down the page the reader is. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div ref={ref} aria-hidden
         className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-gold-300 via-gold-500 to-gold-600"
         style={{ transform: "scaleX(0)" }} />
  );
}

/** Rising furnace sparks (decorative). Positions are fixed per index so server and browser render the same. */
export function Sparks({ count = 28 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    const anims = Array.from(el.children).map((s, i) => {
      const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;   // stable pseudo-random
      const drift = (r(3) - 0.5) * 120;
      return (s as HTMLElement).animate(
        [
          { transform: "translate3d(0, 0, 0) scale(1)", opacity: 0 },
          { opacity: 0.95, offset: 0.15 },
          { transform: `translate3d(${drift}px, -${260 + r(4) * 260}px, 0) scale(.3)`, opacity: 0 },
        ],
        { duration: 3500 + r(5) * 4000, delay: r(6) * 5000, iterations: Infinity, easing: "cubic-bezier(.3,.6,.4,1)" },
      );
    });
    return () => anims.forEach((a) => a.cancel());
  }, []);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
        const size = 2 + Math.round(r(2) * 3);
        return (
          <span key={i} className="absolute rounded-full bg-gold-300 opacity-0 shadow-[0_0_8px_2px_rgb(240_170_60/0.7)]"
                style={{ left: `${(r(1) * 100).toFixed(2)}%`, bottom: "-10px", width: size, height: size }} />
        );
      })}
    </div>
  );
}

/**
 * Endless scrolling strip of logos; pauses while hovered or focused.
 * (Runs on the Web Animations API, so it keeps moving smoothly and loops without a visible jump.)
 */
export function LogoMarquee({ logos, speed = 45, reverse = false }: { logos: { src: string; alt: string }[]; speed?: number; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const start = () => {
      const half = el.scrollWidth / 2;                 // the list is rendered twice
      if (!half) return;
      const at = anim.current?.effect?.getComputedTiming().progress ?? 0;
      anim.current?.cancel();
      const frames = [{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(${-half}px, 0, 0)` }];
      anim.current = el.animate(reverse ? frames.reverse() : frames, { duration: (half / speed) * 1000, iterations: Infinity });
      anim.current.currentTime = (at ?? 0) * (half / speed) * 1000;
    };
    start();
    const ro = new ResizeObserver(start);              // logos finish loading → widths change
    ro.observe(el);
    return () => { ro.disconnect(); anim.current?.cancel(); };
  }, [speed, reverse]);

  const pause = () => anim.current?.pause();
  const play = () => anim.current?.play();
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
         onMouseEnter={pause} onMouseLeave={play} onFocus={pause} onBlur={play}>
      <div ref={track} className="flex w-max gap-4 py-1.5">
        {[...logos, ...logos].map((l, i) => (
          <span key={i} aria-hidden={i >= logos.length}
                className="group flex h-16 w-36 shrink-0 items-center justify-center rounded-xl bg-white px-3 ring-1 ring-ink-100 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]">
            <img src={l.src} alt={i < logos.length ? l.alt : ""} loading="lazy"
                 className="max-h-11 max-w-full object-contain grayscale transition duration-300 group-hover:grayscale-0" />
          </span>
        ))}
      </div>
    </div>
  );
}

const BLOCKS ="section,article,div,p,h1,h2,h3,h4,ul,ol,li,dl,table,figure,form,blockquote,img,iframe,a";

/**
 * Scroll reveals for any page, without marking anything up: picks the outermost "block-sized" elements below the
 * first screen (cards, paragraphs, headings, tables, images; not whole page-tall wrappers) and fades/slides each in
 * as it scrolls into view. Elements that already have their own animation (Reveal, RevealWords) are left alone.
 * Returns a cleanup function.
 */
function autoReveal(root: HTMLElement) {
  const quiet = calm();
  const vh = innerHeight;
  const picked: HTMLElement[] = [];
  const pickedSet = new Set<Element>();
  for (const el of Array.from(root.querySelectorAll<HTMLElement>(BLOCKS))) {
    if (picked.length >= 400) break;
    if (el.closest("[data-reveal],[data-words],[data-no-reveal],[aria-roledescription=carousel]")) continue;
    let p = el.parentElement, inside = false;
    while (p && p !== root) { if (pickedSet.has(p)) { inside = true; break; } p = p.parentElement; }
    if (inside) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 24 || r.width < 40 || r.height > vh * 0.75) continue;   // too small, or a wrapper: look inside
    if (r.top < vh * 0.92) continue;                                        // already on the first screen (the page fade covers it)
    if (el.querySelector("[data-reveal],[data-words]")) continue;
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.position === "sticky") continue;
    // grids and rows of several items: reveal the items one after another instead of the whole block
    if (el.children.length >= 2 && (cs.display.includes("grid") || (cs.display.includes("flex") && el.children.length >= 3))) continue;
    picked.push(el);
    pickedSet.add(el);
  }
  if (!picked.length) return () => {};

  // keep them hidden (without touching their own inline styles) until they come into view
  const holds = new Map<Element, Animation>();
  for (const el of picked) holds.set(el, el.animate({ opacity: [0, 0] }, { duration: 1, fill: "forwards" }));

  const io = new IntersectionObserver((entries) => {
    let n = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      // side-by-side blocks come in from their side; others rise
      const r = el.getBoundingClientRect();
      const from = quiet ? "none"
        : r.width < innerWidth * 0.45 && r.left > innerWidth * 0.55 ? "translate3d(48px, 0, 0)"
        : r.width < innerWidth * 0.45 && r.right < innerWidth * 0.45 ? "translate3d(-48px, 0, 0)"
        : "translate3d(0, 36px, 0)";
      holds.get(el)?.cancel();
      holds.delete(el);
      el.animate([{ opacity: 0, transform: from }, {}],
        { duration: quiet ? 400 : 800, delay: Math.min(n++, 6) * 80, easing: EASE, fill: "backwards" });
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
  picked.forEach((el) => io.observe(el));

  return () => {
    io.disconnect();
    holds.forEach((a) => a.cancel());
  };
}

/** Fades each page in after navigation and adds scroll reveals to its content (used by app/template.tsx). */
export function PageFade({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.animate(
      [{ opacity: 0, transform: calm() ? "none" : "translate3d(0, 14px, 0)" }, { opacity: 1, transform: "none" }],
      { duration: 450, easing: EASE },
    );
    let cleanup = () => {};
    // after layout has settled (fonts, first images), so sizes and positions are right
    const t = setTimeout(() => { cleanup = autoReveal(el); }, 60);
    return () => { clearTimeout(t); cleanup(); };
  }, []);
  return <div ref={ref}>{children}</div>;
}
