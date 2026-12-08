"use client";

import { useCallback, useEffect, useState } from "react";

export default function Gallery({ photos }: { photos: { id: number; src: string; caption: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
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
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, move]);

  if (!photos.length) return <p className="card p-10 text-center text-ink-500">No photos have been published yet.</p>;
  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(i)} className="card card-hover group block w-full overflow-hidden text-left">
              <img src={p.src} alt={p.caption || "Photo"} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105" />
              {p.caption && <span className="block truncate px-3 py-2.5 text-sm text-ink-600">{p.caption}</span>}
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.caption || "Photo"}
             className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur" onClick={() => setOpen(null)}>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={current.caption || "Photo"} className="max-h-[80vh] w-auto rounded-2xl shadow-2xl" />
            <figcaption className="mt-2 text-center text-sm text-white/90">
              {current.caption} <span className="text-white/50">({open! + 1} / {photos.length})</span>
            </figcaption>
          </figure>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 text-3xl text-white">×</button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-4xl text-white">‹</button>
              <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-4xl text-white">›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}
