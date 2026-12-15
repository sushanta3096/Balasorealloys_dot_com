"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface Slide {
  src: string;
  alt: string;
  href?: string;
}

/**
 * "float": one large banner that drifts gently up and down; each new slide flies forward
 *   out of depth towards the viewer.
 * "coverflow": the current banner in front, its neighbours angled at the sides; the row glides round.
 * "cube": the banners are faces of a cube that turns.
 */
export type SliderEffect = "float" | "coverflow" | "cube";

const CUBE_MS = 1200;
const FLOW_MS = 900;
const DEPTH_MS = 1050;
const EASE = "cubic-bezier(.65,.05,.25,1)";
const FLOW_EASE = "cubic-bezier(.25,.8,.25,1)";

interface Turn { from: number; to: number; dir: 1 | -1; id: number }

/** position of a card in the coverflow row: 0 = front, ±1 = sides, ±2 = hidden behind */
function flowPose(o: number) {
  const a = Math.min(Math.abs(o), 2);
  const s = Math.sign(o);
  const x = [0, 40, 70][a] * s;           // % of the card width
  const z = [0, -300, -600][a];
  const ry = [0, 50, 62][a] * -s;       // side cards turn their face towards the centre
  return {
    transform: `translateX(${x}%) translateZ(${z}px) rotateY(${ry}deg)`,
    opacity: a === 2 ? 0 : 1,
    shade: [0, 0.5, 0.8][a],
  };
}

/**
 * 3D banner carousel. The stage swings in on load and tilts towards the mouse.
 * Motion runs on the Web Animations API (not CSS transitions), so it plays reliably on every turn.
 * (Banners keep their own aspect ratio because they contain text.)
 */
export default function HeroSlider({ slides, interval = 5000, effect = "float" }:
  { slides: Slide[]; interval?: number; effect?: SliderEffect }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [half, setHalf] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stage = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const faces = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const busy = useRef(false);
  const current = useRef(0);
  const turnCount = useRef(0);

  // relative position of slide i when slide `at` is in front (wraps round)
  const offset = useCallback((i: number, at: number) => {
    let o = (i - at + n) % n;
    if (o > n / 2) o -= n;
    return o;
  }, [n]);

  // cube depth follows the frame width
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setHalf(e.contentRect.width / 2));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // entrance: the 3D stages swing in from the side; "float" simply rises into place, since
  // a perspective swing would reintroduce exactly the 3D look it is meant to replace.
  useEffect(() => {
    stage.current?.animate(
      effect === "float"
        ? [
            { opacity: 0, transform: "perspective(1200px) translateZ(-620px)" },
            { opacity: 1, transform: "perspective(1200px) translateZ(0)" },
          ]
        : [
            { opacity: 0, transform: "rotateY(-32deg) rotateX(10deg) translateZ(-260px) translateX(60px)" },
            { opacity: 1, transform: "rotateY(0) rotateX(0) translateZ(0) translateX(0)" },
          ],
      { duration: effect === "float" ? 1000 : 1400, delay: 150, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
    );
  }, [effect]);

  const cubeFace = useCallback((deg: number) => `translateZ(${-half}px) rotateY(${deg}deg) translateZ(${half}px)`, [half]);

  const go = useCallback((target: number, dir: 1 | -1) => {
    if (busy.current || n < 2) return;
    const to = (target + n) % n;
    if (to === current.current) return;
    busy.current = true;
    const from = current.current;
    current.current = to;
    setIndex(to);
    setTurn({ from, to, dir, id: ++turnCount.current });
  }, [n]);

  // run the turn right after React has put every card in its final place
  useLayoutEffect(() => {
    if (!turn) return;
    const { from, to, dir } = turn;
    let anims: (Animation | undefined)[] = [];
    if (effect === "cube") {
      const opts: KeyframeAnimationOptions = { duration: CUBE_MS, easing: EASE };
      anims = [
        faces.current[from]?.animate([{ transform: cubeFace(0) }, { transform: cubeFace(-90 * dir) }], opts),
        faces.current[to]?.animate([{ transform: cubeFace(90 * dir) }, { transform: cubeFace(0) }], opts),
        shades.current[from]?.animate([{ opacity: 0 }, { opacity: 0.7 }], opts),
        shades.current[to]?.animate([{ opacity: 0.7 }, { opacity: 0 }], opts),
        cube.current?.animate(
          [
            { transform: "translateZ(0) rotateX(0deg)" },
            { transform: "translateZ(-220px) rotateX(4deg)", offset: 0.5 },
            { transform: "translateZ(0) rotateX(0deg)" },
          ],
          { duration: CUBE_MS, easing: "ease-in-out" },
        ),
      ];
    } else if (effect === "float") {
      // The new banner travels toward the viewer: it starts far back down the z-axis —
      // perspective makes that read as small and distant — rushes forward, overshoots
      // very slightly past the frame, then settles. The outgoing one keeps coming and
      // passes the viewer, fading as it goes, so the two read as a stack of images
      // flying at you rather than a dissolve.
      //
      // The frame clips them (overflow-hidden), so it acts as a window onto that depth.
      // The floating drift lives on a wrapper element above this one, which is why these
      // keyframes can own `transform` outright without the two fighting over it.
      const opts: KeyframeAnimationOptions = { duration: DEPTH_MS, easing: "cubic-bezier(.22,.7,.26,1)" };
      anims = [
        faces.current[from]?.animate([
          { opacity: 1, transform: "translateZ(0)" },
          { opacity: 0, transform: "translateZ(240px)" },
        ], { ...opts, easing: "cubic-bezier(.5,0,.85,.4)" }),
        faces.current[to]?.animate([
          { opacity: 0, transform: "translateZ(-760px)", offset: 0 },
          { opacity: 1, transform: "translateZ(-180px)", offset: 0.45 },
          { opacity: 1, transform: "translateZ(54px)", offset: 0.78 },
          { opacity: 1, transform: "translateZ(0)", offset: 1 },
        ], opts),
      ];
    } else {
      const opts: KeyframeAnimationOptions = { duration: FLOW_MS, easing: FLOW_EASE };
      slides.forEach((_, i) => {
        let a = offset(i, from);
        let b = offset(i, to);
        if (Math.abs(a) > 1 && Math.abs(b) > 1) return;          // hidden before and after
        // cards enter from / leave to the hidden slot on the side they travel towards
        if (Math.abs(a) > 1) a = (b === 0 ? dir : Math.sign(b)) * 2;
        if (Math.abs(b) > 1) b = -dir * 2;
        if (Math.abs(a - b) > 2) a = b + dir;                    // wrapped round: come in from the near side
        const pa = flowPose(a), pb = flowPose(b);
        anims.push(
          faces.current[i]?.animate(
            [{ transform: pa.transform, opacity: pa.opacity }, { transform: pb.transform, opacity: pb.opacity }], opts),
          shades.current[i]?.animate([{ opacity: pa.shade }, { opacity: pb.shade }], opts),
        );
      });
    }
    const list = anims.filter(Boolean) as Animation[];
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      busy.current = false;
      setTurn((t) => (t?.id === turn.id ? null : t));
    };
    if (!list.length) finish();
    else Promise.all(list.map((a) => a.finished)).then(finish, finish);
  }, [turn, effect, cubeFace, offset, slides]);

  // autoplay: restarts after every turn, pauses while hovered or when stopped
  useEffect(() => {
    if (hovered || stopped || n < 2) return;
    const t = setTimeout(() => go(current.current + 1, 1), interval);
    return () => clearTimeout(t);
  }, [index, hovered, stopped, interval, go, n]);

  function onMove(e: React.MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  }

  const coverflow = effect === "coverflow";
  const floating = effect === "float";
  // coverflow and float both sit their dots under the image; the cube keeps them inside it
  const controlsBelow = coverflow || floating;

  const controls = n > 1 && (
    <>
      <button type="button" aria-label="Previous slide" onClick={() => go(index - 1, -1)}
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink-800 opacity-0 shadow backdrop-blur transition hover:bg-white group-hover:opacity-100 focus:opacity-100">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" aria-label="Next slide" onClick={() => go(index + 1, 1)}
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink-800 opacity-0 shadow backdrop-blur transition hover:bg-white group-hover:opacity-100 focus:opacity-100">
        <ChevronRight className="h-5 w-5" />
      </button>
      <div className={`absolute left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-2.5 py-1.5 backdrop-blur ${controlsBelow ? "-bottom-12 bg-ink-900/80" : "bottom-3 bg-black/30"}`}>
        <button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                className="mr-1 flex h-4 w-4 items-center justify-center text-white/80 hover:text-white">
          {stopped ? <Play className="h-3 w-3 fill-current" /> : <Pause className="h-3 w-3 fill-current" />}
        </button>
        {slides.map((s, i) => (
          <button key={s.src} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === index}
                  onClick={() => i !== index && go(i, offset(i, index) > 0 ? 1 : -1)}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-gold-300" : "w-1.5 bg-white/70 hover:bg-white"}`} />
        ))}
      </div>
    </>
  );

  return (
    <div style={floating ? undefined : { perspective: "1600px" }} className={controlsBelow ? "pb-14" : undefined}>
      <section
        ref={stage}
        aria-roledescription="carousel"
        aria-label="Highlights"
        className="group relative"
        style={floating ? undefined : {
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: hovered ? "transform 0.15s ease-out" : "transform 0.8s cubic-bezier(.2,.8,.2,1)",
          transformStyle: "preserve-3d",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); if (!floating) setTilt({ x: 0, y: 0 }); }}
        onMouseMove={floating ? undefined : onMove}
      >
        {floating ? (
          // ----------------------------------------------------------------- float
          // One banner at full column width — no side cards and no 3D, so it reads much
          // larger than coverflow, where the front card was inset 12% on each side.
          <div ref={frame} className="relative aspect-[892/453] w-full">
            {/* The drift sits on its own wrapper so the cross-fade below can animate the
                slides' own transform without the two fighting over one property. */}
            <div className="hero-float absolute inset-0">
              {/* perspective makes the slides' translateZ read as real depth; without it
                  they would simply fade. overflow-hidden turns this into a window onto it. */}
              <div className="relative h-full w-full overflow-hidden rounded-3xl bg-ink-950 shadow-[0_50px_90px_-30px_rgb(15_22_38/0.55)] ring-1 ring-ink-900/10"
                   style={{ perspective: "1200px" }}>
                {slides.map((s, i) => {
                  const img = <img src={s.src} alt={s.alt} draggable={false} className="h-full w-full object-cover"
                                   fetchPriority={i === 0 ? "high" : "low"} />;
                  return (
                    <div
                      key={s.src}
                      ref={(el) => { faces.current[i] = el; }}
                      aria-hidden={i !== index}
                      className="absolute inset-0"
                      style={{ opacity: i === index ? 1 : 0, pointerEvents: i === index ? "auto" : "none" }}
                    >
                      {s.href
                        ? <a href={s.href} target="_blank" rel="noopener" tabIndex={i === index ? 0 : -1}>{img}</a>
                        : img}
                    </div>
                  );
                })}
              </div>
            </div>
            {controls}
            {/* Soft contact shadow, breathing in time with the drift so the banner looks
                lifted off the page rather than sliding across it. */}
            <div aria-hidden className="hero-float-shadow pointer-events-none absolute -bottom-7 left-[10%] right-[10%] h-10 rounded-[50%] bg-ink-900/30 blur-2xl" />
          </div>
        ) : coverflow ? (
          // ------------------------------------------------------------ coverflow
          <div ref={frame} className="relative aspect-[892/453] w-full" style={{ perspective: "1400px" }}>
            <div className="absolute inset-y-0 left-[12%] right-[12%]" style={{ transformStyle: "preserve-3d" }}>
              {slides.map((s, i) => {
                const o = offset(i, index);
                const p = flowPose(o);
                const front = o === 0;
                const img = <img src={s.src} alt={s.alt} draggable={false} className="h-full w-full object-cover" fetchPriority={i === 0 ? "high" : "low"} />;
                return (
                  <div
                    key={s.src}
                    ref={(el) => { faces.current[i] = el; }}
                    aria-hidden={!front}
                    className="absolute inset-0 overflow-hidden rounded-2xl bg-ink-950 shadow-[0_30px_60px_-25px_rgb(15_22_38/0.7)] ring-1 ring-white/10"
                    style={{
                      transform: p.transform,
                      opacity: p.opacity,
                      backfaceVisibility: "hidden",
                      cursor: front ? undefined : "pointer",
                    }}
                    onClick={front ? undefined : () => go(i, o > 0 ? 1 : -1)}
                  >
                    {front && s.href ? <a href={s.href} target="_blank" rel="noopener">{img}</a> : img}
                    <span
                      ref={(el) => { shades.current[i] = el; }}
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-ink-950"
                      style={{ opacity: p.shade }}
                    />
                  </div>
                );
              })}
            </div>
            {controls}
            {/* floor reflection under the row */}
            <div aria-hidden className="pointer-events-none absolute -bottom-6 left-[14%] right-[14%] h-10 rounded-[50%] bg-ink-900/30 blur-2xl" />
          </div>
        ) : (
          // ----------------------------------------------------------------- cube
          <>
            <div
              ref={frame}
              className="relative aspect-[892/453] w-full overflow-hidden rounded-3xl bg-ink-950 shadow-[0_40px_80px_-30px_rgb(15_22_38/0.6)] ring-1 ring-ink-900/10"
              style={{ perspective: "1400px" }}
            >
              <div ref={cube} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                {slides.map((s, i) => {
                  const shown = i === index || (turn !== null && i === turn.from);
                  const img = <img src={s.src} alt={s.alt} draggable={false} className="h-full w-full object-cover" fetchPriority={i === 0 ? "high" : "low"} />;
                  return (
                    <div
                      key={s.src}
                      ref={(el) => { faces.current[i] = el; }}
                      aria-hidden={i !== index}
                      className="absolute inset-0 overflow-hidden"
                      style={{
                        transform: cubeFace(i === index ? 0 : -90 * (turn?.dir ?? 1)),
                        backfaceVisibility: "hidden",
                        visibility: shown ? "visible" : "hidden",
                        pointerEvents: i === index ? "auto" : "none",
                      }}
                    >
                      {s.href ? <a href={s.href} target="_blank" rel="noopener" tabIndex={i === index ? 0 : -1}>{img}</a> : img}
                      <span
                        ref={(el) => { shades.current[i] = el; }}
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-black"
                        style={{ opacity: i === index ? 0 : 0.7 }}
                      />
                    </div>
                  );
                })}
              </div>
              {controls}
            </div>
            <div aria-hidden className="pointer-events-none absolute -bottom-6 left-[8%] right-[8%] h-10 rounded-[50%] bg-ink-900/25 blur-2xl" />
          </>
        )}
      </section>
    </div>
  );
}
