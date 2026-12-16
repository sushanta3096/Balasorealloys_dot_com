import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Crumb } from "@/lib/types";
import { heroImageFor } from "@/lib/heroImages";
import { GoldTitle } from "./ui";

type CrumbLike = Pick<Crumb, "title" | "url"> & { id?: number | string };

/**
 * Inner-page frame: a full-bleed photographic hero — eyebrow, large heading, subtitle and
 * breadcrumb over the image — followed by the page content.
 *
 * The image comes from `banner` when a page names one, otherwise it is chosen from the
 * heading (see lib/heroImages.ts), so CMS sections get a relevant photograph without
 * anyone wiring one up. Pass `banner={null}` for the plain tinted hero instead.
 */
export default function PageShell({
  title, gold, subtitle, badge, badgeIcon: BadgeIcon = Sparkles, banner, bannerCarriesTitle = false,
  bannerNarrow, bannerNarrowCarriesTitle = false, bannerTextAt, crumbs = [], children, wide = false,
}: {
  title: string;
  gold?: string;
  subtitle?: string | null;
  badge?: string | null;
  badgeIcon?: LucideIcon;
  /** hero photograph; omit to pick one from the heading, or pass null for no image */
  banner?: string | null;
  /** the banner already has the title set into it: the hero keeps the heading for
      screen readers and search, and does not print it over the picture again */
  bannerCarriesTitle?: boolean;
  /** the banner cut down, used below xl where the whole one will not fit */
  bannerNarrow?: string;
  /** that narrow crop still shows the title, so the page never prints its own */
  bannerNarrowCarriesTitle?: boolean;
  /** "sky": on wide screens the heading sits in the open middle of the banner, over a
      soft blue glow instead of the dark scrim (see HeroBanner.textAt) */
  bannerTextAt?: "sky" | "panel";
  crumbs?: CrumbLike[];
  children: React.ReactNode;
  wide?: boolean;
}) {
  const pill = badge ?? crumbs.find((c) => c.title && c.title !== title)?.title ?? null;
  const image = banner === null ? null : (banner || heroImageFor(title));
  // When the banner has the title set into it the page does not print its own. A banner
  // that comes with a narrow crop is one whose title sits off to one side: below xl that
  // crop is served instead, the set title is not in it, and the page prints the heading
  // again over the heavier scrim. A banner without one carries a centred title that
  // survives any crop, so the heading stays for screen readers only at every width.
  const owned = Boolean(image) && bannerCarriesTitle;
  const ownedAtEveryWidth = owned && (!bannerNarrow || bannerNarrowCarriesTitle);
  const ownedWhenWide = owned && Boolean(bannerNarrow) && !bannerNarrowCarriesTitle;
  // banner artwork fills the lower left, so the heading moves into the sky (wide screens);
  // the hero is then as tall as the banner is, a third of its width, so little is cropped
  const sky = Boolean(image) && !owned && bannerTextAt === "sky";
  // light banner, empty pale panel on the left: dark heading there with no scrim (wide
  // screens; the hero is 30vw tall, cropped from the top so the wave at the foot stays). Phones crop to the
  // artwork on the right and keep the white heading over the usual scrim.
  const panel = Boolean(image) && !owned && bannerTextAt === "panel";
  return (
    <>
      <section className={`relative isolate flex min-h-[18rem] w-full items-end overflow-hidden lg:min-h-[26rem]
                           ${sky ? "lg:min-h-[33.33vw] lg:items-center" : ""}
                           ${panel ? "lg:min-h-[30vw] lg:items-center" : ""}
                           ${ownedWhenWide ? "xl:min-h-[27vw]" : ""}
                           ${image ? "bg-ink-950" : "hero-bg border-b border-ink-100"}`}>
        {image ? (
          <>
            <picture>
              {owned && bannerNarrow ? <source media="(min-width: 1280px)" srcSet={image} /> : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={owned && bannerNarrow ? bannerNarrow : image} alt="" aria-hidden
                   className={`banner-3d absolute inset-0 -z-10 h-full w-full object-cover ${sky ? "object-[64%_50%] lg:object-center" : ""} ${panel ? "object-[78%_50%] lg:object-[50%_85%]" : ""}`} />
            </picture>
            {/* light moving across the picture, as on water (globals.css .banner-shimmer) */}
            <div aria-hidden className="banner-shimmer pointer-events-none absolute inset-0 -z-10" />
            {/* Scrim weighted to the lower left, where the text sits: heavy enough to hold
                white type at AA on a bright photograph, light enough to keep the picture. */}
            {/* only the breadcrumb sits on the lighter scrim, so the banner is left to be read */}
            <div aria-hidden
                 className={`absolute inset-0 -z-10 ${sky
                   ? "bg-[linear-gradient(to_top,rgb(9_40_82/0.9),rgb(9_40_82/0.5)_45%,rgb(9_40_82/0.12))] lg:bg-[radial-gradient(34%_52%_at_57%_50%,rgb(9_40_82/0.5),transparent_75%)]"
                   : panel
                   ? "bg-[linear-gradient(to_top,rgb(7_13_28/0.92),rgb(7_13_28/0.55)_45%,rgb(7_13_28/0.25))] lg:bg-[linear-gradient(to_right,rgb(255_255_255/0.45),rgb(255_255_255/0.15)_32%,transparent_48%)]"
                   : ownedAtEveryWidth
                   ? "bg-[linear-gradient(to_top,rgb(7_13_28/0.72),rgb(7_13_28/0.18)_38%,transparent_62%)]"
                   : `bg-[linear-gradient(to_top,rgb(7_13_28/0.92),rgb(7_13_28/0.55)_45%,rgb(7_13_28/0.25))]
                      ${ownedWhenWide
                        ? "xl:bg-[linear-gradient(to_top,rgb(9_40_82/0.7),rgb(9_40_82/0.12)_30%,transparent_50%)]"
                        : ""}`}`} />
          </>
        ) : (
          <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        )}
        <div className={`container-x relative py-12 sm:py-16 ${image ? "banner-rise" : ""}
                         ${sky ? "lg:pl-[37%] [text-shadow:0_1px_2px_rgb(12_62_118/0.8),0_2px_22px_rgb(29_143_216/0.5)]" : ""}
                         ${ownedWhenWide ? "xl:py-7" : ""}
                         ${panel ? `lg:[&_h1]:max-w-[38%] lg:[&_h1]:text-ink-900 lg:[&>span]:text-[#13679f] lg:[&_p]:max-w-[38%] lg:[&_p]:text-ink-600
                                    lg:[&_ol]:text-ink-500 lg:[&_ol_span]:text-ink-800 lg:[&_a:hover]:text-[#13679f]` : ""}`}>
          {/* With the banner carrying the title there is nothing to label, and the breadcrumb
              right below already names the section; on a narrow screen the pill lands on the
              banner's own artwork. */}
          {pill && !ownedAtEveryWidth && (
            <span className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em]
                              ${image ? "text-white/85" : "text-gold-600"} ${ownedWhenWide ? "xl:hidden" : ""}`}>
              <BadgeIcon className="h-3.5 w-3.5" aria-hidden />{pill}
            </span>
          )}
          <h1 className={ownedAtEveryWidth ? "sr-only"
            : `mt-5 max-w-4xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl
               ${image ? "text-white" : ""} ${ownedWhenWide ? "xl:sr-only" : ""}`}>
            {image ? title : <GoldTitle text={title} gold={gold} />}
          </h1>
          {subtitle && (
            <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${image ? "text-white/80" : "text-ink-500"}`}>{subtitle}</p>
          )}
          <nav aria-label="Breadcrumb" className="mt-8">
            <ol className={`flex flex-wrap items-center gap-1 text-xs font-medium ${image ? "text-white/60" : "text-ink-400"}`}>
              <li><Link href="/" className={image ? "hover:text-white" : "hover:text-gold-700"}>Home</Link></li>
              {crumbs.map((c, i) => (
                <li key={c.id ?? i} className="flex items-center gap-1">
                  <ChevronRight className="h-3 w-3" aria-hidden />
                  {c.url
                    ? <Link href={c.url} className={image ? "hover:text-white" : "hover:text-gold-700"}>{c.title}</Link>
                    : <span className={i === crumbs.length - 1 ? (image ? "text-white" : "text-ink-600") : ""}>{c.title}</span>}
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
