import Link from "next/link";
import { CalendarDays, ImageIcon } from "lucide-react";

import { stripHtml } from "@/lib/html";
import type { MediaSummary } from "@/lib/types";

export default function MediaCard({ item, tag }: { item: MediaSummary; tag?: string }) {
  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link href={item.url} tabIndex={-1} aria-hidden className="relative block aspect-[16/10] overflow-hidden bg-ink-100">
        {item.image ? (
          <>
            {/* News images are often press clippings or posters with text to the edges: show
                the whole picture, over a blurred copy of itself so the frame is never empty. */}
            <img src={item.image} alt="" aria-hidden loading="lazy"
                 className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
            <img src={item.image} alt="" loading="lazy"
                 className="relative h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" />
          </>
        ) : (
          <span className="flex h-full items-center justify-center bg-gradient-to-br from-ink-50 to-gold-50 text-gold-300">
            <ImageIcon className="h-10 w-10" />
          </span>
        )}
        {tag && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-700 backdrop-blur">{tag}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {item.dateLabel && (
          <time dateTime={item.date ?? undefined} className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ink-400">
            <CalendarDays className="h-3.5 w-3.5 text-gold-500" aria-hidden /> {item.dateLabel}
          </time>
        )}
        <h3 className="text-base font-semibold leading-snug text-ink-900">
          <Link href={item.url} className="hover:text-gold-700">{item.title}</Link>
        </h3>
        {item.brief && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-500">{stripHtml(item.brief, 220)}</p>}
        <Link href={item.url} className="mt-auto pt-4 text-sm font-semibold text-gold-700 hover:text-gold-800">Read more →</Link>
      </div>
    </article>
  );
}
