import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";

import CmsHtml from "@/components/CmsHtml";
import DynamicForm from "@/components/DynamicForm";
import Gallery from "@/components/Gallery";
import MediaCard from "@/components/MediaCard";
import PageShell from "@/components/PageShell";
import AwardsShowcase from "@/components/AwardsShowcase";
import CustomersShowcase from "@/components/CustomersShowcase";
import TechnologyShowcase from "@/components/TechnologyShowcase";
import TrainingGrid from "@/components/TrainingGrid";
import VisionMissionValues from "@/components/VisionMissionValues";
import { heroBannerFor, heroImageForTrail, heroKeysFor } from "@/lib/heroImages";
import Pagination from "@/components/Pagination";
import { NotFoundError, api } from "@/lib/api";
import { normalizeHtml, stripHtml } from "@/lib/html";
import { parseAwards } from "@/lib/awards";
import { parseCustomers } from "@/lib/customers";
import { parseTechnology } from "@/lib/technology";
import { parseTrainings } from "@/lib/trainings";
import type { SectionResponse } from "@/lib/types";
import { Briefcase, CalendarDays, Camera, FileText, GraduationCap, MapPin, Sparkles } from "lucide-react";

type Query = { year?: string; page?: string; album?: string };

function pick(sp: Record<string, string | string[] | undefined>): Query {
  const one = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    return s && /^\d{1,4}$/.test(s) ? s : undefined;
  };
  return { year: one("year"), page: one("page"), album: one("album") };
}

async function load(slug: string, query: Query = {}): Promise<SectionResponse> {
  try {
    return await api.section(slug, query);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (data.redirect) return {};
  const { section } = data;
  return {
    title: section.meta.title || section.title,
    description: section.meta.description || undefined,
    keywords: section.meta.keywords || undefined,
    alternates: { canonical: section.url || `/${slug}` },
  };
}

export default async function SectionPage({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const query = pick(await searchParams);
  const data = await load(slug, query);

  if (data.redirect) (data.permanent ? permanentRedirect : redirect)(data.redirect);

  const { section } = data;
  const base = section.url || `/${slug}`;
  // the API breadcrumb ends with the section itself
  const parents = section.breadcrumb.filter((c) => c.id !== section.id);
  const crumbs = [...parents, { id: section.id, title: section.title, url: null }];
  // CMS pages that bring their own designed layout get the full width and no extra card
  // (so do pages whose tables lib/html.ts turns into card grids, which also need no outer shadow box)
  const cardGrid = !!data.html && /class="(info-grid|doc-list)\b/.test(normalizeHtml(data.html));
  // the hero has first claim on its photograph; the body then picks different ones
  const heroKey = [section.title, ...parents.map((p) => p.title).reverse()].flatMap(heroKeysFor)[0] ?? "default";
  const richHtml = cardGrid || (!!data.html && /display:\s*(grid|flex)|linear-gradient|grid-template/i.test(data.html));
  const href = (q: Query) => {
    const qs = new URLSearchParams(Object.entries({ ...query, ...q }).filter(([, v]) => v) as [string, string][]).toString();
    return qs ? `${base}?${qs}` : base;
  };

  let body: React.ReactNode = null;
  // the Learning & Development training table, shown as cards instead (lib/trainings.ts)
  const trainings = parseTrainings(data.html);
  // the Award & Recognition table, shown as a featured award and a timeline (lib/awards.ts)
  const awards = trainings ? null : parseAwards(data.html);
  // Vision, Mission & Values is two pictures of text in the CMS; while it still is, their words
  // are shown as a designed page instead (components/VisionMissionValues.tsx)
  const visionPictures = /Vision2030ImageWebsite|CoreValuesImage/i.test(data.html ?? "");
  // the Valued Customers logo strip, shown as a customer directory and map (lib/customers.ts)
  const customers = trainings || awards ? null : parseCustomers(data.html);
  // the Technology Adoption block, shown with a photograph per capability (lib/technology.ts)
  const technology = trainings || awards || customers ? null : parseTechnology(data.html);

  if (trainings) {
    body = <TrainingGrid items={trainings} />;
  } else if (awards) {
    body = <AwardsShowcase items={awards} />;
  } else if (visionPictures) {
    body = <VisionMissionValues />;
  } else if (customers) {
    body = <CustomersShowcase data={customers} />;
  } else if (technology) {
    body = <TechnologyShowcase data={technology} />;
  } else if (data.html !== undefined) {
    body = data.html ? <CmsHtml html={data.html} plain={richHtml} taken={[heroKey]} className={richHtml && !cardGrid ? "overflow-hidden rounded-3xl shadow-[var(--shadow-card)]" : ""} /> : <p className="card p-10 text-center text-ink-500">This page has no content yet.</p>;
  } else if (data.media) {
    const m = data.media;
    body = (
      <>
        {m.years.length > 0 && (
          <nav aria-label="Filter by year" className="mb-10 flex flex-wrap justify-center gap-2">
            {[null, ...m.years].map((y) => {
              const activeYear = (m.year ?? null) === y;
              return (
                <Link key={y ?? "all"} href={href({ year: y ? String(y) : undefined, page: undefined })}
                      aria-current={activeYear ? "true" : undefined}
                      className={`chip ${activeYear ? "chip-active" : ""}`}>
                  {y ?? "All"}
                </Link>
              );
            })}
          </nav>
        )}
        {m.items.length === 0 ? (
          <p className="card p-10 text-center text-ink-500">Nothing has been published here yet.</p>
        ) : m.rawContent ? (
          <div className="space-y-6">
            {m.items.map((i) => (
              <article key={i.id} className="card p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="icon-tile shrink-0"><FileText className="h-5 w-5" /></span>
                  <div>
                    <h2 className="text-lg font-semibold">{i.title}</h2>
                    {i.dateLabel && <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-400"><CalendarDays className="h-3.5 w-3.5 text-gold-500" />{i.dateLabel}</p>}
                  </div>
                </div>
                <CmsHtml html={i.content || i.brief} plain className="mt-4" />
              </article>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {m.items.map((i) => <MediaCard key={i.id} item={i} />)}
          </div>
        )}
        <Pagination page={m.page} pages={m.pages} href={(p) => href({ page: p > 1 ? String(p) : undefined })} />
      </>
    );
  } else if (data.gallery) {
    const g = data.gallery;
    body = (
      <>
        {g.policyPdf && (
          <p className="mb-8 text-center">
            <a href={g.policyPdf} target="_blank" rel="noopener" className="btn-gold">
              <FileText className="h-4 w-4" /> Download CSR Policy (PDF)
            </a>
          </p>
        )}
        {g.albums.length > 1 && (
          <nav aria-label="Albums" className="mb-10 flex flex-wrap justify-center gap-2">
            {[{ id: 0, title: "All photos" }, ...g.albums].map((a) => {
              const activeAlbum = (query.album ?? "") === (a.id ? String(a.id) : "");
              return (
                <Link key={a.id} href={href({ album: a.id ? String(a.id) : undefined })}
                      className={`chip ${activeAlbum ? "chip-active" : ""}`}>
                  {a.title}
                </Link>
              );
            })}
          </nav>
        )}
        <Gallery photos={g.photos} />
      </>
    );
  } else if (data.positions) {
    body = (
      <>
        {data.positions.length === 0 ? (
          <div className="card flex flex-col items-center p-10 text-center">
            <span className="icon-tile"><Briefcase className="h-6 w-6" /></span>
            <p className="mt-4 text-ink-600">There are no current openings. You can still send us your resume below.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.positions.map((j) => (
              <details key={j.id} className="card group overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center gap-4 p-5 sm:p-6">
                  <span className="icon-tile shrink-0"><Briefcase className="h-5 w-5" /></span>
                  <span className="flex-1">
                    <span className="block font-display text-lg font-semibold text-ink-900">{j.position}</span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
                      {j.code && <span>Code {j.code}</span>}
                      {j.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-gold-500" />{j.location}</span>}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-50 text-xl text-gold-600 transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <dl className="grid gap-4 border-t border-ink-100 bg-ink-50/50 p-6 text-sm sm:grid-cols-[11rem_1fr]">
                  {([["Qualification", j.qualification], ["Experience", j.experience], ["Responsibility", j.responsibility]] as const)
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="font-semibold text-ink-800">{k}</dt>
                        <dd className="text-ink-600" dangerouslySetInnerHTML={{ __html: normalizeHtml(v) }} />
                      </div>
                    ))}
                </dl>
              </details>
            ))}
          </div>
        )}
        <div className="mt-16 text-center">
          <span className="badge-pill"><GraduationCap className="h-3.5 w-3.5" /> Join us</span>
          <h2 className="mt-4 text-3xl font-bold">Apply <span className="text-gold">online</span></h2>
        </div>
        <div className="mt-8"><DynamicForm formKey="career-apply" /></div>
      </>
    );
  }

  const kindBadge = { page: null, "media-dated": "Newsroom", media: "Updates", careers: "Careers", gallery: "Gallery", link: null }[section.type];
  const subtitle = section.meta.description ? stripHtml(section.meta.description, 200) : null;

  return (
    <PageShell
      title={section.title}
      subtitle={subtitle}
      /* A page called "Overview" says nothing; the section above it does. */
      banner={heroImageForTrail(section.title, ...parents.map((p) => p.title).reverse())}
      bannerCarriesTitle={heroBannerFor(section.title)?.carriesTitle}
      bannerNarrow={heroBannerFor(section.title)?.narrow}
      bannerNarrowCarriesTitle={heroBannerFor(section.title)?.narrowCarriesTitle}
      bannerTextAt={heroBannerFor(section.title)?.textAt}
      badge={parents.at(-1)?.title ?? kindBadge}
      badgeIcon={data.gallery ? Camera : data.positions ? Briefcase : data.media ? CalendarDays : Sparkles}
      crumbs={crumbs}
      wide={!data.html || richHtml}
    >
      {body}
    </PageShell>
  );
}
