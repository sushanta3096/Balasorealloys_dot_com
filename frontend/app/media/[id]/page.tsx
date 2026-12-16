import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import CmsHtml from "@/components/CmsHtml";
import PageShell from "@/components/PageShell";
import { NotFoundError, api } from "@/lib/api";
import { stripHtml } from "@/lib/html";
import { ArrowLeft, CalendarDays } from "lucide-react";

async function load(id: string) {
  if (!/^\d+$/.test(id)) notFound();
  try {
    return await api.media(id);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps<"/media/[id]">): Promise<Metadata> {
  const item = await load((await params).id);
  return {
    title: item.title,
    description: stripHtml(item.brief || item.content, 160) || undefined,
    openGraph: item.image ? { images: [item.image] } : undefined,
  };
}

export default async function MediaPage({ params }: PageProps<"/media/[id]">) {
  const item = await load((await params).id);
  const crumbs = item.section ? [{ title: item.section.title, url: item.section.url || null }] : [];
  return (
    <PageShell title={item.title} crumbs={crumbs} badge={item.section?.title ?? "News"} badgeIcon={CalendarDays}
      subtitle={item.dateLabel}>
      {/* the whole picture, never cropped: news images are often clippings with text to the edges */}
      {/* set in a frame: white mat, fine double rule, soft shadow. Kept to a moderate size so
          small originals are not blown up; the full file opens on click (clippings stay readable). */}
      {item.image && (
        <figure className="mx-auto mb-10 w-fit max-w-full">
          <a href={item.image} target="_blank" rel="noopener" aria-label="Open the full picture"
             className="group block rounded-[4px] bg-white p-3 shadow-[0_1px_2px_rgb(15_22_38/0.06),0_22px_48px_-24px_rgb(15_22_38/0.35)] ring-1 ring-ink-100 sm:p-5">
            <span className="block border border-ink-100 p-2 sm:p-3">
              <img src={item.image} alt="" className="block h-auto max-h-[440px] w-auto max-w-full transition duration-500 group-hover:opacity-95" />
            </span>
          </a>
        </figure>
      )}
      <CmsHtml html={item.content || item.brief} />
      {item.section?.url && (
        <Link href={item.section.url} className="btn-outline mt-10">
          <ArrowLeft className="h-4 w-4" /> Back to {item.section.title}
        </Link>
      )}
    </PageShell>
  );
}
