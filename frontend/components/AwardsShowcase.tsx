import { Award as AwardIcon, CalendarDays, Landmark, MapPin, Medal, Star, Trophy } from "lucide-react";

import type { Award } from "@/lib/awards";

/** Gold for winners, blue for everything else */
const isGold = (badge: string | null) => /winner|gold|first|1st/i.test(badge ?? "");

function Badge({ a, onDark = false }: { a: Award; onDark?: boolean }) {
  if (!a.badge && !a.stars) return null;
  const gold = isGold(a.badge) || a.stars > 0;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold
                      ${gold ? "bg-gradient-to-br from-[#f0d27a] to-[#c9a227] text-[#3a2e05]"
                             : onDark ? "bg-white/15 text-white" : "bg-[#eef6fc] text-[#13679f]"}`}>
      {a.stars > 0
        ? Array.from({ length: a.stars }, (_, i) => <Star key={i} className="h-3 w-3 fill-current" aria-hidden />)
        : <Medal className="h-3.5 w-3.5" aria-hidden />}
      {a.badge}
    </span>
  );
}

function When({ a, onDark = false }: { a: Award; onDark?: boolean }) {
  const tone = onDark ? "text-white/75" : "text-ink-500";
  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-1 text-sm ${tone}`}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className={`h-4 w-4 ${onDark ? "text-gold-300" : "text-gold-500"}`} aria-hidden />
        {a.date ? `${a.date} ${a.year}` : a.year}
      </span>
      {a.place && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className={`h-4 w-4 ${onDark ? "text-gold-300" : "text-gold-500"}`} aria-hidden />{a.place}
        </span>
      )}
    </div>
  );
}

function Organiser({ a, onDark = false }: { a: Award; onDark?: boolean }) {
  if (!a.organiser.length) return null;
  const [main, ...notes] = a.organiser;
  return (
    <div className="flex gap-3">
      <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg
                        ${onDark ? "bg-white/10 text-gold-300" : "bg-ink-50 text-[#13679f]"}`}>
        <Landmark className="h-4 w-4" aria-hidden />
      </span>
      <div className="text-sm leading-snug">
        <div className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${onDark ? "text-white/55" : "text-ink-400"}`}>Organised by</div>
        <div className={`mt-0.5 font-medium ${onDark ? "text-white" : "text-ink-800"}`}>{main}</div>
        {notes.map((n) => <div key={n} className={`mt-0.5 text-xs ${onDark ? "text-white/65" : "text-ink-500"}`}>{n}</div>)}
      </div>
    </div>
  );
}

/** Award & Recognition: the CMS awards table as a featured award, a few figures and a timeline. */
export default function AwardsShowcase({ items }: { items: Award[] }) {
  const [featured, ...rest] = items;
  const years = [...new Set(items.map((a) => a.year).filter(Boolean))].sort((x, y) => +y - +x);
  const span = years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : years[0] ?? "";
  const national = items.filter((a) => /national|global|gold/i.test(`${a.title} ${a.badge ?? ""}`)).length;
  const organisers = new Set(items.map((a) => a.organiser[0]).filter(Boolean)).size;
  const byYear = years.map((y) => ({ year: y, list: rest.filter((a) => a.year === y) })).filter((g) => g.list.length);

  const stats = [
    { icon: Trophy, value: items.length, label: "Awards & honours" },
    { icon: Medal, value: national, label: "National & global" },
    { icon: Landmark, value: organisers, label: "Conferring bodies" },
    { icon: CalendarDays, value: span, label: "Years recognised" },
  ];

  return (
    <div className="space-y-14">
      {/* figures */}
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label }) => (
          <li key={label} className="card flex min-w-0 items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#eef6fc] to-gold-50 text-[#13679f] sm:h-12 sm:w-12">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <div className="font-display text-lg font-bold text-ink-900 sm:text-2xl">{value}</div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-ink-400 sm:text-xs">{label}</div>
            </div>
          </li>
        ))}
      </ul>

      {/* the latest award, featured */}
      {featured && (
        <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143a7b] via-[#10306a] to-[#0a1f47] p-8 text-white shadow-[var(--shadow-card-hover)] sm:p-10 lg:p-12">
          <Trophy aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-64 w-64 text-white/[0.06]" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
          <div className="relative grid gap-8 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-12">
            <div className="flex items-center gap-4 lg:flex-col lg:items-start">
              <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-[#f0d27a] to-[#c9a227] text-[#3a2e05] shadow-lg">
                <Trophy className="h-10 w-10" aria-hidden />
              </span>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-300">Latest honour</div>
                <div className="font-display text-4xl font-bold">{featured.year}</div>
              </div>
            </div>
            <div className="space-y-5">
              <Badge a={featured} onDark />
              <h2 className="font-display text-2xl leading-tight text-white sm:text-3xl">{featured.title}</h2>
              {featured.scope && <p className="max-w-3xl text-base leading-relaxed text-white/80">{featured.scope}</p>}
              <div className="flex flex-col gap-5 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Organiser a={featured} onDark />
                <When a={featured} onDark />
              </div>
            </div>
          </div>
        </article>
      )}

      {/* the rest, by year */}
      {byYear.length > 0 && (
        <section aria-label="More awards" className="relative">
          <div aria-hidden className="absolute bottom-0 left-[15px] top-2 w-px bg-gradient-to-b from-gold-400 via-ink-200 to-transparent md:left-[111px]" />
          <div className="space-y-12">
            {byYear.map(({ year, list }) => (
              <div key={year} className="relative grid gap-6 md:grid-cols-[96px_1fr] md:gap-8">
                <div className="flex items-center gap-4 md:block md:pt-1 md:text-right">
                  <span className="relative z-10 grid h-8 w-8 place-items-center rounded-full border-4 border-white bg-gold-500 shadow md:absolute md:left-[96px] md:top-1">
                    <span className="sr-only">{year}</span>
                  </span>
                  <span className="font-display text-3xl font-bold text-[#13679f]">{year}</span>
                </div>
                <div className="grid gap-5 pl-12 md:pl-8 lg:grid-cols-2">
                  {list.map((a) => (
                    <article key={a.title} className="card card-hover flex flex-col gap-4 border-t-4 border-t-gold-400 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eef6fc] text-[#13679f]">
                          <AwardIcon className="h-5 w-5" aria-hidden />
                        </span>
                        <Badge a={a} />
                      </div>
                      <h3 className="text-lg font-semibold leading-snug text-ink-900">{a.title}</h3>
                      {a.scope && <p className="text-sm leading-relaxed text-ink-600">{a.scope}</p>}
                      <div className="mt-auto space-y-4 border-t border-ink-100 pt-4">
                        <Organiser a={a} />
                        <When a={a} />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
