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
      {item.image && <img src={item.image} alt="" className="mb-8 max-h-[520px] w-full rounded-3xl object-cover shadow-[var(--shadow-card-hover)]" />}
      <CmsHtml html={item.content || item.brief} />
      {item.section?.url && (
        <Link href={item.section.url} className="btn-outline mt-10">
          <ArrowLeft className="h-4 w-4" /> Back to {item.section.title}
        </Link>
      )}
    </PageShell>
  );
}
