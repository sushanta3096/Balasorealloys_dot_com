import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Crumb } from "@/lib/types";
import { Badge, GoldTitle } from "./ui";

type CrumbLike = Pick<Crumb, "title" | "url"> & { id?: number | string };

/** Inner-page frame: light hero (badge, big title with a gold word, subtitle, breadcrumb) + content. */
export default function PageShell({
  title, gold, subtitle, badge, badgeIcon = Sparkles, crumbs = [], children, wide = false,
}: {
  title: string;
  gold?: string;
  subtitle?: string | null;
  badge?: string | null;
  badgeIcon?: LucideIcon;
  /** kept for API compatibility: legacy banner images are no longer shown */
  banner?: string | null;
  crumbs?: CrumbLike[];
  children: React.ReactNode;
  wide?: boolean;
}) {
  const pill = badge ?? crumbs.find((c) => c.title && c.title !== title)?.title ?? null;
  return (
    <>
      <section className="hero-bg relative overflow-hidden border-b border-ink-100">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div className="container-x relative py-14 text-center sm:py-20">
          {pill && <Badge icon={badgeIcon}>{pill}</Badge>}
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            <GoldTitle text={title} gold={gold} />
          </h1>
          {subtitle && <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-500">{subtitle}</p>}
          <nav aria-label="Breadcrumb" className="mt-8 flex justify-center">
            <ol className="flex flex-wrap items-center justify-center gap-1 text-xs font-medium text-ink-400">
              <li><Link href="/" className="hover:text-gold-700">Home</Link></li>
              {crumbs.map((c, i) => (
                <li key={c.id ?? i} className="flex items-center gap-1">
                  <ChevronRight className="h-3 w-3" aria-hidden />
                  {c.url ? <Link href={c.url} className="hover:text-gold-700">{c.title}</Link>
                         : <span className={i === crumbs.length - 1 ? "text-ink-600" : ""}>{c.title}</span>}
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
      <div className={`container-x py-12 sm:py-16 ${wide ? "" : "max-w-5xl"}`}>{children}</div>
    </>
  );
}
