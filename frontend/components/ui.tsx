import Link from "next/link";
import type { LucideIcon } from "lucide-react";

/** The B·A·L ring mark of the logo, drawn as SVG so it is sharp at every size. */
export function BalMark({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 114 40" className={className} role="img" aria-label="BAL">
      {[20, 57, 94].map((cx, i) => (
        <g key={cx}>
          <circle cx={cx} cy="20" r="17" fill="#fff" stroke="var(--color-logo-red)" strokeWidth="3.2" />
          <text x={cx} y="27.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700"
                fontSize="21" fill="var(--color-logo-blue)">{"BAL"[i]}</text>
        </g>
      ))}
    </svg>
  );
}

/** Renders a title with its last word (or the given words) in gold. */
export function GoldTitle({ text, gold }: { text: string; gold?: string }) {
  const t = text.trim();
  if (gold && t.includes(gold)) {
    const [a, ...rest] = t.split(gold);
    return <>{a}<span className="text-gold">{gold}</span>{rest.join(gold)}</>;
  }
  const i = t.lastIndexOf(" ");
  if (i < 0) return <span className="text-gold">{t}</span>;
  return <>{t.slice(0, i + 1)}<span className="text-gold">{t.slice(i + 1)}</span></>;
}

export function Badge({ icon: Icon, children }: { icon?: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="badge-pill">
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
      {children}
    </span>
  );
}

export function SectionHeading({
  badge, icon, title, subtitle, className = "",
}: { badge?: string; icon?: LucideIcon; title: React.ReactNode; subtitle?: React.ReactNode; className?: string }) {
  return (
    <div className={`mx-auto mb-12 max-w-3xl text-center ${className}`}>
      {badge && <Badge icon={icon}>{badge}</Badge>}
      <h2 className={`${badge ? "mt-5" : ""} text-3xl font-bold tracking-tight sm:text-4xl`}>{title}</h2>
      {subtitle && <p className="mt-4 text-base text-ink-500 sm:text-lg">{subtitle}</p>}
    </div>
  );
}

export function ArrowLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  const cls = "group inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:text-gold-800";
  const inner = <>{children}<span aria-hidden className="transition group-hover:translate-x-0.5">→</span></>;
  return external ? (
    <a href={href} target="_blank" rel="noopener" className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}
