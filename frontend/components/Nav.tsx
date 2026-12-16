"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, ExternalLink, Globe2, Menu, X } from "lucide-react";

import type { NavItem } from "@/lib/types";

const isExternal = (url: string) => /^https?:\/\//i.test(url);

/** Highlighted menu entry (Balasore Connect). */
function HighlightLink({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  return (
    <a href={item.url ?? "#"} target="_blank" rel="noopener" onClick={onClick}
       className="mt-1 flex items-center gap-3 rounded-xl border border-gold-200 bg-gradient-to-r from-gold-50 to-gold-100 px-3 py-2.5 transition hover:border-gold-400 hover:shadow-[var(--shadow-gold)]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-500 text-white">
        <Globe2 className="h-5 w-5" aria-hidden />
      </span>
      <span className="flex-1 leading-tight">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
          {item.title} <ExternalLink className="h-3.5 w-3.5 text-gold-600" aria-hidden />
        </span>
        <span className="text-xs text-ink-500">Enquire, get quotes &amp; track orders</span>
      </span>
    </a>
  );
}

function ItemLink({ item, className, children, onClick }:
  { item: NavItem; className: string; children?: React.ReactNode; onClick?: () => void }) {
  const body = children ?? item.title;
  if (!item.url) return <span className={className}>{body}</span>;
  if (isExternal(item.url))
    return <a href={item.url} target="_blank" rel="noopener" className={className} onClick={onClick}>{body}</a>;
  return <Link href={item.url} className={className} onClick={onClick}>{body}</Link>;
}

/** Desktop (xl+): centred menu with hover/focus dropdown cards. Smaller screens: slide-down panel. */
export default function Nav({ items }: { items: NavItem[] }) {
  const pathname = decodeURIComponent(usePathname()).toLowerCase();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  // desktop dropdown closed by a click on one of its links; it reopens once the mouse leaves and comes back
  const [dismissed, setDismissed] = useState<number | null>(null);
  const dismiss = (id: number) => {
    setDismissed(id);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  // close the mobile menu after navigating (state reset during render, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setExpanded(null);
  }

  const isActive = (item: NavItem): boolean =>
    (!!item.url && item.url.toLowerCase() === pathname) || item.children.some(isActive);

  return (
    <>
      {/* desktop */}
      <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
        <ul className="flex items-center gap-0">
          {items.map((item, index) => {
            const active = isActive(item);
            const align = index < items.length / 2 ? "left-0" : "right-0"; // keep dropdowns on screen
            return (
              <li key={item.id} className="group relative py-4" onMouseLeave={() => { if (dismissed === item.id) setDismissed(null); }}>
                <ItemLink
                  item={item}
                  onClick={item.children.length > 0 ? () => dismiss(item.id) : undefined}
                  className={`flex items-center gap-0.5 whitespace-nowrap rounded-full px-2 py-2 text-[13px] xl:px-2.5 font-medium tracking-[0] transition-colors
                    2xl:gap-1 2xl:px-3.5 2xl:text-[14px] 2xl:tracking-[0.005em]
                    ${active ? "bg-logo-blue/10 text-[#13679f]" : "text-ink-800 hover:bg-ink-50 hover:text-[#13679f] group-hover:bg-ink-50 group-hover:text-[#13679f]"}`}
                >
                  {item.title}
                  {item.children.length > 0 && <ChevronDown className="h-3 w-3 opacity-60 transition group-hover:rotate-180 group-hover:opacity-100 2xl:h-3.5 2xl:w-3.5" aria-hidden />}
                </ItemLink>
                {item.children.length > 0 && (
                  <div className={`invisible absolute ${align} top-full z-50 translate-y-1 pt-1 opacity-0 transition
                                  ${dismissed === item.id ? "" : `group-hover:visible group-hover:translate-y-0 group-hover:opacity-100
                                  group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100`}`}>
                    <ul className={`grid gap-0.5 rounded-2xl border border-ink-100 bg-white p-2 shadow-[0_18px_40px_-12px_rgb(12_20_40/0.28)]
                                    ${item.children.length > 6 ? "w-[30rem] grid-cols-2" : "w-72"}`}>
                      {item.children.map((child) => (
                        <li key={child.id} className={child.highlight ? "col-span-full" : ""}>
                          {child.highlight ? <HighlightLink item={child} onClick={() => dismiss(item.id)} /> : <ItemLink
                            item={child}
                            onClick={() => dismiss(item.id)}
                            className={`block rounded-lg px-3.5 py-2.5 text-[14px] font-medium transition-colors
                              ${isActive(child)
                                ? "bg-[#eef6fc] font-semibold text-[#13679f] shadow-[inset_3px_0_0_var(--color-logo-blue)]"
                                : "text-ink-800 hover:bg-ink-50 hover:text-ink-950"}`}
                          />}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* mobile */}
      <button
        type="button"
        className="order-last flex h-10 w-10 items-center justify-center rounded-xl border border-ink-100 bg-ink-50 text-ink-700 lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100vh-76px)] overflow-y-auto border-b border-ink-100 bg-white shadow-xl lg:hidden">
          <ul className="container-x divide-y divide-ink-100 py-2">
            <li><Link href="/" className="block py-3 font-medium text-ink-800">Home</Link></li>
            {items.map((item) => (
              <li key={item.id}>
                <div className="flex items-center">
                  <ItemLink item={item} className={`flex-1 py-3 font-medium ${isActive(item) ? "text-gold-600" : "text-ink-800"}`} />
                  {item.children.length > 0 && (
                    <button type="button" className="p-3 text-ink-500" aria-expanded={expanded === item.id}
                            aria-label={`Show ${item.title} pages`} onClick={() => setExpanded((v) => (v === item.id ? null : item.id))}>
                      <ChevronDown className={`h-4 w-4 transition ${expanded === item.id ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {expanded === item.id && (
                  <ul className="mb-3 grid gap-1 rounded-xl bg-ink-50 p-2 sm:grid-cols-2">
                    {item.children.map((c) => (
                      <li key={c.id} className={c.highlight ? "sm:col-span-2" : ""}>
                        {c.highlight ? <HighlightLink item={c} /> : <ItemLink item={c} className={`block rounded-lg px-3 py-2 text-sm ${isActive(c) ? "bg-white font-semibold text-gold-700" : "text-ink-700"}`} />}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
