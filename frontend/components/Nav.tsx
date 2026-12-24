"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createElement, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, ExternalLink, FolderOpen, Globe2, Handshake, Headset, Landmark, Menu, TrendingUp, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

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

/**
 * The levels below a dropdown entry (Investors > Performance > Balasore Alloys > Financial
 * Reports, Customer Connect > Sales Enquiry, ...): an indented list under its parent, with an
 * entry that has its own children shown as a small heading over them. Any depth.
 */
function SubTree({ items, isActive, onPick, compact = false }: {
  items: NavItem[]; isActive: (i: NavItem) => boolean; onPick?: () => void; compact?: boolean;
}) {
  return (
    <ul className="ml-3.5 mt-0.5 space-y-0.5 border-l border-ink-100 pl-2">
      {items.map((c) => (
        <li key={c.id}>
          {c.children.length > 0 ? (
            <>
              <ItemLink item={c} onClick={onPick}
                        className="block px-2.5 pb-0.5 pt-2 text-[12.5px] font-semibold text-ink-600 transition-colors hover:text-[#13679f]" />
              <SubTree items={c.children} isActive={isActive} onPick={onPick} compact={compact} />
            </>
          ) : (
            <ItemLink item={c} onClick={onPick}
                      className={`block rounded-lg px-2.5 ${compact ? "py-1.5 text-[13.5px]" : "py-2 text-[13.5px]"} transition-colors
                        ${isActive(c) ? "bg-[#eef6fc] font-semibold text-[#13679f]" : "text-ink-700 hover:bg-ink-50 hover:text-ink-950"}`} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** An icon for a group of pages, by its title; a folder when nothing matches. */
const GROUP_ICONS: [RegExp, LucideIcon][] = [
  [/performance|financial|report/i, TrendingUp],
  [/stock|exchange|listing/i, Landmark],
  [/share ?holder|investor|meeting/i, Users],
  [/customer|connect|enquir/i, Handshake],
];
const groupIcon = (title: string) => GROUP_ICONS.find(([re]) => re.test(title))?.[1] ?? FolderOpen;

/** A page inside the wide panel: a ruled row with an arrow that slides in on hover. */
function PanelLink({ item, isActive, onPick }: { item: NavItem; isActive: (i: NavItem) => boolean; onPick: () => void }) {
  const on = isActive(item);
  return (
    <ItemLink item={item} onClick={onPick}
              className={`group/l flex items-center justify-between gap-3 border-b border-ink-100 py-2.5 text-[14px] leading-snug transition-colors
                ${on ? "font-semibold text-[#13679f]" : "text-ink-800 hover:text-[#13679f]"}`}>
      <span>{item.title}</span>
      <ArrowRight aria-hidden className={`h-4 w-4 shrink-0 transition duration-200 ${on ? "text-logo-blue" : "-translate-x-1.5 text-logo-blue opacity-0 group-hover/l:translate-x-0 group-hover/l:opacity-100"}`} />
    </ItemLink>
  );
}


/**
 * Wide dropdown for a menu with groups of pages (Investors), in the pattern of large corporate
 * sites: every entry down the left in CMS order, groups marked with a chevron; pointing at a
 * group (or tabbing to it) shows only that group's pages in the middle, so the reader never
 * has to untangle more than one level at a time. A help card sits on the right when the menu
 * has a contact page.
 */
function MegaPanel({ item, isActive, onPick }: { item: NavItem; isActive: (i: NavItem) => boolean; onPick: () => void }) {
  const groups = item.children.filter((c) => c.children.length > 0);
  // opens on the group holding the current page, else the first
  const [sel, setSel] = useState<number | undefined>(() => (groups.find(isActive) ?? groups[0])?.id);
  const group = groups.find((g) => g.id === sel) ?? groups[0];
  const contact = item.children.find((c) => c.children.length === 0 && /contact/i.test(c.title));
  if (!group) return null;
  const leaves = group.children.filter((c) => c.children.length === 0);
  const subgroups = group.children.filter((c) => c.children.length > 0);

  return (
    <div className="flex w-[min(62rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-ink-100 bg-white text-left shadow-[0_28px_60px_-20px_rgb(12_20_40/0.38)]">
      {/* every entry, in CMS order */}
      <div className="w-[16.5rem] shrink-0 border-r border-ink-100 bg-[#f5f8fb] px-3 py-5">
        <p className="mb-3 px-3 font-display text-[1.05rem] text-ink-900">{item.title}</p>
        <ul className="space-y-0.5">
          {item.children.map((c) => {
            const isGroup = c.children.length > 0;
            const on = isGroup && c.id === group.id;
            const here = isActive(c);
            const row = `flex w-full items-center justify-between gap-2 rounded-lg px-3 py-[9px] text-left text-[13.5px] transition
              ${on ? "bg-white font-semibold text-[#13679f] shadow-[0_1px_3px_rgb(15_22_38/0.08)] ring-1 ring-ink-100"
                   : here ? "font-semibold text-[#13679f] hover:bg-white/70" : "font-medium text-ink-700 hover:bg-white/70 hover:text-ink-950"}`;
            return (
              <li key={c.id}>
                {isGroup ? (
                  <button type="button" className={row} aria-expanded={on}
                          onMouseEnter={() => setSel(c.id)} onFocus={() => setSel(c.id)} onClick={() => setSel(c.id)}>
                    <span>{c.title}</span>
                    <ChevronRight aria-hidden className={`h-4 w-4 shrink-0 transition ${on ? "translate-x-0.5 text-logo-blue" : "text-ink-400"}`} />
                  </button>
                ) : (
                  <ItemLink item={c} onClick={onPick} className={row} />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* the chosen group's pages */}
      <div className="min-h-[21rem] flex-1 px-7 py-6">
        <div className="flex items-center gap-3.5 border-b border-ink-100 pb-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf4fc] text-logo-blue">
            {createElement(groupIcon(group.title), { className: "h-5 w-5", "aria-hidden": true })}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[1.3rem] leading-tight text-ink-900">{group.title}</p>
          </div>
          {group.url && (
            <ItemLink item={group} onClick={onPick}
                      className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-logo-blue/30 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#13679f] transition hover:bg-logo-blue hover:text-white">
              View page <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </ItemLink>
          )}
        </div>
        {subgroups.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-6">
            {subgroups.map((sg) => (
              <div key={sg.id}>
                <ItemLink item={sg} onClick={onPick}
                          className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 before:h-3 before:w-[3px] before:rounded-full before:bg-logo-blue" />
                <ul className="mt-1">
                  {sg.children.map((c) => (
                    <li key={c.id}>
                      {c.children.length > 0
                        ? <><p className="pt-3 text-[12.5px] font-semibold text-ink-600">{c.title}</p>
                            <ul>{c.children.map((d) => <li key={d.id}><PanelLink item={d} isActive={isActive} onPick={onPick} /></li>)}</ul></>
                        : <PanelLink item={c} isActive={isActive} onPick={onPick} />}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {leaves.length > 0 && (
          <ul className={`grid gap-x-8 ${leaves.length > 4 ? "grid-cols-2" : "grid-cols-1 max-w-sm"} ${subgroups.length ? "mt-6" : "mt-2"}`}>
            {leaves.map((c) => <li key={c.id}><PanelLink item={c} isActive={isActive} onPick={onPick} /></li>)}
          </ul>
        )}
      </div>

      {/* help */}
      {contact && (
        <div className="hidden w-[14.5rem] shrink-0 p-3 xl:block">
          <div className="relative flex h-full flex-col overflow-hidden rounded-xl bg-logo-blue p-5 text-white">
            <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <Headset className="relative h-6 w-6" aria-hidden />
            <p className="relative mt-4 font-display text-[1.05rem] leading-snug">Investor services</p>
            <p className="relative mt-2 text-[12.5px] leading-relaxed text-white/85">
              Questions about shares, dividends, transfers or filings? Our investor desk can help.
            </p>
            <ItemLink item={contact} onClick={onPick}
                      className="relative mt-auto inline-flex items-center gap-1.5 self-start bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#13679f] transition hover:bg-[#eef6fc]">
              {contact.title} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </ItemLink>
          </div>
        </div>
      )}
    </div>
  );
}

/** A menu whose dropdown has two or more groups of pages gets the wide panel. */
const isMega = (item: NavItem) => item.children.filter((c) => c.children.length > 0).length >= 2;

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
            const mega = isMega(item);
            // keep dropdowns on screen: the wide panel centres under the whole header (its item is
            // not the positioning box), the others open towards the middle of the page
            const align = mega ? "left-1/2 -translate-x-1/2 top-[calc(100%-8px)]" : `${index < items.length / 2 ? "left-0" : "right-0"} top-full`;
            return (
              <li key={item.id} className={`group py-4 ${mega ? "" : "relative"}`} onMouseLeave={() => { if (dismissed === item.id) setDismissed(null); }}>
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
                  <div className={`invisible absolute ${align} z-50 translate-y-1 ${mega ? "pt-2" : "pt-1"} opacity-0 transition
                                  ${dismissed === item.id ? "" : `group-hover:visible group-hover:translate-y-0 group-hover:opacity-100
                                  group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100`}`}>
                    {mega ? <MegaPanel item={item} isActive={isActive} onPick={() => dismiss(item.id)} /> : (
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
                          {child.children.length > 0 && (
                            <SubTree items={child.children} isActive={isActive} onPick={() => dismiss(item.id)} compact />
                          )}
                        </li>
                      ))}
                    </ul>
                    )}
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
                      <li key={c.id} className={c.highlight || c.children.length > 0 ? "sm:col-span-2" : ""}>
                        {c.highlight ? <HighlightLink item={c} /> : <ItemLink item={c} className={`block rounded-lg px-3 py-2 text-sm ${c.children.length > 0 ? "font-semibold text-ink-800" : ""} ${isActive(c) ? "bg-white font-semibold text-gold-700" : "text-ink-700"}`} />}
                        {c.children.length > 0 && <SubTree items={c.children} isActive={isActive} />}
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
