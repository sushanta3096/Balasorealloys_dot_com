"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Pause, Play } from "lucide-react";

export interface FillSlide {
  src: string;
  alt: string;
}

/**
 * Full-bleed photographic backdrop for the home hero: the images sit edge to edge behind
 * the page's own content and cross-fade in place.
 *
 * Deliberately plain. The corporate references this hero follows (Glencore, Outokumpu)
 * carry their authority through photography at scale and restraint, so there is no 3D,
 * no drift and no frame here — those belong to HeroSlider, which is still available for
 * a boxed treatment elsewhere.
 */
export default function HeroFill({ slides, interval = 6000, video }: {
  slides: FillSlide[]; interval?: number;
  /** Background loop (muted, no sound track) that replaces the slides when given. */
  video?: HeroVideoProps | null;
}) {
  return (
    <>
      {video ? <HeroVideo {...video} /> : <HeroSlides slides={slides} interval={interval} />}
      <ScrollCue />
    </>
  );
}

/** Animated chevrons at the foot of the hero: a hint that the page goes on below the film. */
function ScrollCue() {
  const next = () => {
    const hero = document.querySelector("main > section");
    const below = hero?.getBoundingClientRect().bottom ?? window.innerHeight;
    window.scrollBy({ top: below - 74, behavior: "smooth" }); // land just under the header
  };
  return (
    <button type="button" onClick={next} aria-label="Scroll to content"
            className="hero-cue absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center text-white/80 transition hover:text-white sm:flex">
      <ChevronDown className="h-7 w-7" strokeWidth={1.5} aria-hidden />
      <ChevronDown className="h-7 w-7" strokeWidth={1.5} aria-hidden />
    </button>
  );
}

/**
 * Muted looping film behind the hero, as on the reference sites. Visitors who ask their
 * system for reduced motion get the poster still; everyone gets a pause button (WCAG 2.2.2).
 */
interface HeroVideoProps {
  src: string;
  /** VP9 copy, offered first; browsers without it fall back to the mp4. */
  webm?: string | null;
  poster: string;
  /** Accessible description of the film. */
  label: string;
  /** One short line naming what the film shows, set beside the pause button. */
  description?: string;
  /** Upright cut for phones and tablets held upright: smaller, and framed for a tall screen. */
  mobile?: { src: string; poster: string } | null;
}

/** Screens that get the upright cut: phones, and tablets held upright. */
const UPRIGHT = "(orientation: portrait) and (max-width: 1024px)";

/** The choice is made once per page view, so there is nothing to subscribe to. */
const noSubscribe = () => () => {};

function pickCut(hasUpright: boolean): "wide" | "upright" | null {
  const no = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  if (no) return null;
  return hasUpright && window.matchMedia(UPRIGHT).matches ? "upright" : "wide";
}

function HeroVideo({ src, webm, poster, label, description, mobile }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Which film to play, read once in the browser: the upright cut on an upright phone or
  // tablet, the 1080p film elsewhere. Visitors who ask for reduced motion or for data saving
  // keep the poster frame. The server (and hydration) render the poster, so the markup matches.
  const cut = useSyncExternalStore(noSubscribe, () => pickCut(!!mobile), () => null);
  const wanted = cut !== null;

  useEffect(() => {
    const v = ref.current;
    if (!v || !wanted) return;
    // autoPlay on the element starts it without waiting for this; the call is here for
    // the browsers that want a gesture-adjacent play(), and to settle the button's state
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); // refused: poster stays
  }, [wanted]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
    else { v.pause(); setPlaying(false); }
  };

  return (
    <>
      <div className="absolute inset-0 -z-10 bg-ink-950">
        {cut === "upright" && mobile ? (
          // muted + playsInline is what lets phones (iOS included) start it without a tap
          <video key="upright" ref={ref} poster={mobile.poster} autoPlay muted loop playsInline preload="auto"
                 aria-label={label} className="h-full w-full object-cover">
            <source src={mobile.src} type="video/mp4" />
          </video>
        ) : cut === "wide" ? (
          <video key="wide" ref={ref} poster={poster} autoPlay muted loop playsInline preload="auto"
                 aria-label={label} className="h-full w-full object-cover">
            {webm ? <source src={webm} type="video/webm" /> : null}
            <source src={src} type="video/mp4" />
          </video>
        ) : (
          <picture className="contents">
            {mobile ? <source media={UPRIGHT} srcSet={mobile.poster} /> : null}
            <img src={poster} alt={label} className="h-full w-full object-cover"
                 fetchPriority="high" />
          </picture>
        )}
      </div>
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 sm:bottom-8 sm:right-10">
        {description ? (
          <p className="hidden max-w-[19rem] text-right text-[11px] leading-snug text-white/70 md:block">
            {description}
          </p>
        ) : null}
        {wanted ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause background video" : "Play background video"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-white/80 backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
          >
            {playing ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          </button>
        ) : null}
      </div>
    </>
  );
}

function HeroSlides({ slides, interval }: { slides: FillSlide[]; interval: number }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const faces = useRef<(HTMLDivElement | null)[]>([]);

  const go = useCallback((to: number) => {
    if (n < 2) return;
    const next = (to + n) % n;
    setIndex((cur) => {
      if (next === cur) return cur;
      const opts: KeyframeAnimationOptions = { duration: 1200, easing: "cubic-bezier(.4,0,.2,1)" };
      // A slow counter-zoom on the incoming frame keeps a still photograph from feeling
      // static, without any of the movement reading as an effect.
      faces.current[cur]?.animate([{ opacity: 1 }, { opacity: 0 }], opts);
      faces.current[next]?.animate(
        [{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "scale(1)" }], opts);
      return next;
    });
  }, [n]);

  // A lone photograph gets a very slow push-in instead of a cross-fade, so it still breathes.
  useEffect(() => {
    const face = faces.current[0];
    if (n !== 1 || !face || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = face.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }],
      { duration: 24000, easing: "ease-in-out", direction: "alternate", iterations: Infinity });
    return () => a.cancel();
  }, [n]);

  useEffect(() => {
    if (stopped || n < 2) return;
    const t = setTimeout(() => go(index + 1), interval);
    return () => clearTimeout(t);
  }, [index, stopped, interval, go, n]);

  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink-950">
        {slides.map((s, i) => (
          <div
            key={s.src}
            ref={(el) => { faces.current[i] = el; }}
            className="absolute inset-0"
            style={{ opacity: i === index ? 1 : 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.alt} className="h-full w-full object-cover"
                 fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>

      {n > 1 && (
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2.5 sm:bottom-8 sm:right-10">
          <button
            type="button"
            onClick={() => setStopped((v) => !v)}
            aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
            className="flex h-7 w-7 items-center justify-center text-white/70 transition hover:text-white"
          >
            {stopped ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5 fill-current" />}
          </button>
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={`h-[3px] transition-all ${i === index ? "w-8 bg-white" : "w-4 bg-white/45 hover:bg-white/80"}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
