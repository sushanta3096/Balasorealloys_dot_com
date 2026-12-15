"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, GraduationCap, Search, UserRound, Users, X, ZoomIn } from "lucide-react";

import type { Training } from "@/lib/trainings";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "15-10-2026" → { day: "15", month: "Oct", year: "2026" }; anything else is shown as typed. */
function splitDate(d: string) {
  const m = d.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (!m || +m[2] < 1 || +m[2] > 12) return null;
  return { day: m[1].padStart(2, "0"), month: MONTHS[+m[2] - 1], year: m[3] };
}

/** Learning & Development: the CMS training table as a grid of cards, with a photo viewer. */
export default function TrainingGrid({ items }: { items: Training[] }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags))], [items]);
  const trainers = useMemo(() => new Set(items.flatMap((i) => i.by.split(/\s+and\s+|,|&/i).map((s) => s.trim()).filter(Boolean))).size, [items]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => (!tag || i.tags.includes(tag))
      && (!q || `${i.topic} ${i.detail ?? ""} ${i.by} ${i.date}`.toLowerCase().includes(q)));
  }, [items, query, tag]);
  const photos = shown.filter((i) => i.img);

  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, move]);

  const current = open === null ? null : photos[open];
  const latest = splitDate(items[0]?.date ?? "");

  return (
    <div className="space-y-10">
      {/* summary + search */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
          {[
            { icon: GraduationCap, value: items.length, label: "Training sessions" },
            { icon: Users, value: trainers, label: "Trainers" },
            { icon: CalendarDays, value: latest ? `${latest.month} ${latest.year}` : items[0]?.date ?? "–", label: "Latest session" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="rounded-2xl border border-ink-100 bg-white px-4 py-3.5 shadow-[var(--shadow-card)]">
              <Icon className="h-5 w-5 text-logo-blue" aria-hidden />
              <div className="mt-2 font-display text-xl font-bold text-ink-900 sm:text-2xl">{value}</div>
              <div className="text-xs text-ink-500">{label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
              {[null, ...tags].map((t) => (
                <button key={t ?? "all"} type="button" onClick={() => setTag(t)} aria-pressed={tag === t}
                        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition
                          ${tag === t ? "border-logo-blue bg-logo-blue text-white" : "border-ink-100 bg-white text-ink-700 hover:border-logo-blue/40"}`}>
                  {t ?? "All"}
                </button>
              ))}
            </div>
          )}
          <label className="relative block sm:w-64">
            <span className="sr-only">Search trainings</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search topic or trainer"
                   className="w-full rounded-full border border-ink-100 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-800 shadow-sm outline-none transition focus:border-logo-blue focus:ring-2 focus:ring-logo-blue/20" />
          </label>
        </div>
      </div>

      {/* cards */}
      {shown.length === 0 ? (
        <p className="card p-10 text-center text-ink-500">No training matches “{query}”.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((t) => {
            const d = splitDate(t.date);
            const photoIndex = photos.indexOf(t);
            const isOpen = expanded.has(t.n + t.topic);
            return (
              <li key={t.n + t.topic} className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgb(12_20_40/0.3)]">
                <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
                  {t.img ? (
                    <button type="button" onClick={() => setOpen(photoIndex)} className="block h-full w-full" aria-label={`View photo: ${t.topic}`}>
                      <img src={t.img} alt={t.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                      <span className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" aria-hidden />
                      <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-800 opacity-0 shadow transition group-hover:opacity-100" aria-hidden>
                        <ZoomIn className="h-4 w-4" />
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink-300"><GraduationCap className="h-12 w-12" aria-hidden /></div>
                  )}
                  {/* date badge */}
                  <div className="pointer-events-none absolute left-3 top-3 rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-md backdrop-blur">
                    {d ? (
                      <>
                        <div className="font-display text-xl font-bold leading-none text-ink-900">{d.day}</div>
                        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-logo-blue">{d.month} {d.year}</div>
                      </>
                    ) : <div className="text-xs font-semibold text-ink-700">{t.date}</div>}
                  </div>
                  <span className="absolute right-3 top-3 rounded-full bg-ink-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">#{t.n}</span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  {t.tags.length > 0 && (
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {t.tags.map((g) => (
                        <span key={g} className="rounded-full bg-[#eef6fc] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#13679f]">{g}</span>
                      ))}
                    </div>
                  )}
                  <h3 className="font-display text-lg font-semibold leading-snug text-ink-900">{t.topic}</h3>
                  {t.detail && (
                    <>
                      <p className={`mt-2 text-sm leading-relaxed text-ink-600 ${isOpen ? "" : "line-clamp-2"}`}>{t.detail}</p>
                      <button type="button" className="mt-1 self-start text-sm font-semibold text-[#13679f] hover:underline"
                              onClick={() => setExpanded((s) => { const n = new Set(s); if (n.has(t.n + t.topic)) n.delete(t.n + t.topic); else n.add(t.n + t.topic); return n; })}>
                        {isOpen ? "Show less" : "Read more"}
                      </button>
                    </>
                  )}
                  <div className="mt-auto flex items-center gap-2.5 border-t border-ink-100 pt-4 text-sm text-ink-600">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-50 text-logo-blue"><UserRound className="h-4 w-4" aria-hidden /></span>
                    <span><span className="block text-[11px] uppercase tracking-wide text-ink-400">Conducted by</span>{t.by || "—"}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* photo viewer */}
      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.topic}
             className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur" onClick={() => setOpen(null)}>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={current.img!} alt={current.alt} className="max-h-[78vh] w-auto rounded-2xl shadow-2xl" />
            <figcaption className="mt-3 text-center text-white">
              <span className="font-semibold">{current.topic}</span>
              <span className="mt-1 block text-sm text-white/60">{current.by} · {current.date} · {open! + 1} / {photos.length}</span>
            </figcaption>
          </figure>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)}
                  className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><X className="h-5 w-5" /></button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }}
                      className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }}
                      className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
