import { normalizeHtml } from "@/lib/html";

/** Renders trusted HTML written by editors in the CMS admin. */
export default function CmsHtml({ html, className = "", plain = false }: { html: string | null | undefined; className?: string; plain?: boolean }) {
  return (
    <div
      className={`cms-content prose prose-slate max-w-none prose-headings:font-display prose-headings:text-ink-900
        prose-a:text-gold-700 prose-a:decoration-gold-300 prose-strong:text-ink-800 prose-img:shadow-sm
        ${plain ? "" : "card p-6 sm:p-10"} ${className}`}
      dangerouslySetInnerHTML={{ __html: normalizeHtml(html) }}
    />
  );
}
