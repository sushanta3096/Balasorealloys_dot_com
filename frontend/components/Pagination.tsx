import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 2);
  const cls = "flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-medium transition";
  return (
    <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link aria-label="Previous page" className={`${cls} border-ink-200 bg-white hover:border-gold-300`} href={href(page - 1)}><ChevronLeft className="h-4 w-4" /></Link>}
      {nums.map((p, i) => (
        <span key={p} className="contents">
          {i > 0 && p - nums[i - 1] > 1 && <span className="px-1 text-ink-400">…</span>}
          {p === page ? (
            <span aria-current="page" className={`${cls} border-gold-400 bg-gold-400 font-semibold text-ink-900`}>{p}</span>
          ) : (
            <Link className={`${cls} border-ink-200 bg-white hover:border-gold-300 hover:text-gold-700`} href={href(p)}>{p}</Link>
          )}
        </span>
      ))}
      {page < pages && <Link aria-label="Next page" className={`${cls} border-ink-200 bg-white hover:border-gold-300`} href={href(page + 1)}><ChevronRight className="h-4 w-4" /></Link>}
    </nav>
  );
}
