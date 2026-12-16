/**
 * CMS HTML was written for pages at the site root ("upload/x.pdf", "images/y.png")
 * and sometimes with the full old domain. Make every such link root-relative so it
 * works from any page depth and on any host.
 */
const SITE = /^https?:\/\/(www\.)?balasorealloys\.com(?=\/|$)/i;

import { cardImageFor } from "./cardImages";
import { HERO_FILLERS, heroImagePath, heroKeysFor } from "./heroImages";

/**
 * @param taken images already used on this page — the hero, typically — so the body does
 *   not show the same photograph a second time.
 */
export function normalizeHtml(html: string | undefined | null, taken: Iterable<string> = []): string {
  if (!html) return "";
  const cms = documentTablesToCards(infoTablesToCards(html.replace(/<script[\s\S]*?<\/script>/gi, "")));
  return assignImages(iconCardsToPhotoCards(featureGridsToRows(cms)), taken)
    .replace(/\s(src|href)\s*=\s*(["'])\s*([^"']*)\2/gi, (_m, attr: string, q: string, url: string) => {
      let u = url.trim().replace(SITE, "");
      if (u === "") u = "/";
      if (!/^(\/|#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(u)) u = "/" + u.replace(/^\.\//, "");
      return ` ${attr}=${q}${u}${q}`;
    });
}

/* ---------------------------------------------------------------- feature rows
 * Editors build feature blocks in the admin as a grid of narrow cards, each an emoji in
 * a coloured tile beside an <h3> and a paragraph. Four of those side by side give every
 * block the same cramped column and the same stock emoji.
 *
 * Here such a grid becomes a run of full-width rows that alternate: picture left and
 * words right, then the other way about — the layout the corporate sites in ref_images
 * use. The picture is chosen from the row's own heading, the way page heroes are.
 *
 * Deliberately narrow. Every child of the grid must parse as one of these cards — an
 * emoji-only tile, a heading, and a body — or the grid is left exactly as written, which
 * is what keeps the stat tiles (no heading) and every other editor table untouched.
 */
const EMOJI_TILE =
  /<div\s+style="([^"]*?)"\s*>\s*((?:&#(?:x[0-9a-f]+|\d+);|[\s←-⯿\u{1F000}-\u{1FAFF}️‍])+)\s*<\/div>/giu;
const H3 = /<h3\b[^>]*>([\s\S]*?)<\/h3>/i;

/** The inner HTML of the <div> opening at `open`, and the offset just past its </div>. */
function balancedDiv(html: string, open: number): { inner: string; end: number } | null {
  const gt = html.indexOf(">", open);
  if (gt < 0) return null;
  const tags = /<\/?div\b/gi;
  tags.lastIndex = gt + 1;
  let depth = 1;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    depth += m[0][1] === "/" ? -1 : 1;
    if (depth === 0) {
      const close = html.indexOf(">", m.index);
      return close < 0 ? null : { inner: html.slice(gt + 1, m.index), end: close + 1 };
    }
  }
  return null;
}

/** The <div> children of a block, each as its own inner HTML. */
function childDivs(inner: string): string[] {
  const out: string[] = [];
  for (let i = 0; ; ) {
    const open = inner.indexOf("<div", i);
    if (open < 0) return out;
    const block = balancedDiv(inner, open);
    if (!block) return out;
    out.push(block.inner);
    i = block.end;
  }
}

type Feature = { heading: string; body: string; glyph: string };

/** A card is an emoji tile, a heading and something to read. Anything else is not. */
function asFeature(card: string): Feature | null {
  EMOJI_TILE.lastIndex = 0;
  const tile = EMOJI_TILE.exec(card);
  if (!tile) return null;
  const [whole, style, glyph] = tile;
  // a fixed-size box, not a paragraph that happens to open with an emoji
  if (!/\bwidth\s*:/i.test(style) || !/\bheight\s*:/i.test(style)) return null;
  if (!decodeEntities(glyph).replace(/[\s️‍]/g, "")) return null;
  const h3 = card.match(H3);
  if (!h3) return null;
  const heading = textOf(h3[1]);
  if (!heading) return null;
  // Governance cards (board committees, directors) are lists of people: they stay a grid of
  // cards (a photo band each, from iconCardsToPhotoCards) rather than becoming wide rows.
  if (/committee|\bboard\b|director|governance|\bcouncil\b/i.test(heading)) return null;
  const body = card.replace(whole, "").replace(h3[0], "")
    .replace(/<div[^>]*>(?:\s|<br\s*\/?>)*<\/div>/gi, "")   // the flex row they shared
    .trim();
  return textOf(body) ? { heading, body, glyph } : null;
}

function featureGridsToRows(html: string): string {
  const GRIDS = /<div\s+[^>]*style="[^"]*display:\s*grid[^"]*"[^>]*>/gi;
  let out = "";
  let cursor = 0;
  for (let m = GRIDS.exec(html); m; m = GRIDS.exec(html)) {
    if (m.index < cursor) continue;
    const grid = balancedDiv(html, m.index);
    if (!grid) continue;
    const cards = childDivs(grid.inner);
    if (cards.length < 2) continue;
    const features = cards.map(asFeature);
    if (features.some((f) => !f)) continue;

    const rows = (features as Feature[]).map((f, i) =>
      `<section class="feature-row">` +
        `<figure class="feature-row-media" data-pick="${attr(f.heading)}"></figure>` +
        `<div class="feature-row-body"><span class="feature-row-index">${String(i + 1).padStart(2, "0")}</span>` +
        `<h3>${f.heading}</h3><div class="feature-row-text">${f.body}</div></div></section>`);
    out += html.slice(cursor, m.index) + `<div class="feature-rows not-prose">${rows.join("")}</div>`;
    cursor = grid.end;
    GRIDS.lastIndex = grid.end;
  }
  return out + html.slice(cursor);
}

const attr = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/**
 * Fills in the pictures once the page's shape is settled, left to right down the
 * document, so the block a visitor meets first gets the closest match. One photograph
 * per page: a heading whose own images are taken falls through to its rule's
 * alternates, then to a filler, because the same picture twice reads as a slip.
 */
function assignImages(html: string, taken: Iterable<string>): string {
  // The last few pictures placed, the page's hero among them. A photograph may come
  // round again further down the page — a repeat of the right one beats a stand-in —
  // but never close to itself, which is what reads as a mistake.
  const recent = [...taken];
  const apart = (k: string) => !recent.slice(-3).includes(k);

  return html.replace(/<figure class="([^"]*)" data-pick="([^"]*)"><\/figure>/g, (_m, cls: string, heading: string) => {
    const title = decodeEntities(heading);
    // a picture made for this very heading wins, and spends no keyword photograph
    let src = cardImageFor(title);
    if (!src) {
      const keys = heroKeysFor(title);
      const key = keys.find(apart) ?? HERO_FILLERS.find(apart) ?? keys[0] ?? "default";
      recent.push(key);
      src = heroImagePath(key);
    }
    return `<figure class="${cls}"><img src="${src}" alt="" loading="lazy" decoding="async"></figure>`;
  });
}

/**
 * Emoji tiles outside such a grid — the numbered steps of a value-chain strip, say, which
 * is a shape worth keeping — swap the emoji for a band of the same photography in place.
 */
function iconCardsToPhotoCards(html: string): string {
  return html.replace(new RegExp(EMOJI_TILE.source + /\s*(<h3\b[^>]*>)([\s\S]*?)<\/h3>/.source, "giu"),
    (whole, style: string, glyph: string, h3open: string, heading: string) => {
      if (!/\bwidth\s*:/i.test(style) || !/\bheight\s*:/i.test(style)) return whole;
      const title = textOf(heading);
      if (!title || !decodeEntities(glyph).replace(/[\s️‍]/g, "")) return whole;
      return `<figure class="cms-card-media not-prose" data-pick="${attr(title)}"></figure>${h3open}${heading}</h3>`;
    })
    // The row that sat the tile beside its heading: lift the photo out above it and keep the
    // row around the heading alone. The row carries the editor's spacing and the divider
    // under the title, so every card's title and content still line up across the grid.
    .replace(/<div\s+(style="[^"]*display:\s*flex[^"]*")\s*>\s*(<figure class="cms-card-media[^>]*>[\s\S]*?<\/figure>)\s*(<h3\b[\s\S]*?<\/h3>)\s*<\/div>/gi,
      "$2<div $1>$3</div>");
}

/* ---------------------------------------------------------------- document lists
 * Investor pages list their filings as a two-column table: "Particulars | Document",
 * each row a title and a "Click Here" link to the PDF. Those tables become a grid of
 * cards (styled by .doc-grid in globals.css). Any other table is left untouched.
 */
const DOC_HREF = /\.pdf(\?|#|$)|sharepoint\.com|\/upload\/|drive\.google\.com|onedrive|1drv\.ms/i;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FILE_ICON =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>';
const ARROW_ICON =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>';

const textOf = (cell: string) => cell.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();

/** "21-11-2026", "04.11.2026", "12.02.16" → "21 Nov 2026" */
function dateIn(title: string): string | null {
  const m = title.match(/(?<!\d)(\d{1,2})[-./](\d{1,2})[-./](\d{4}|\d{2})(?!\d)/);
  if (!m) return null;
  const [d, mo] = [Number(m[1]), Number(m[2])];
  if (d < 1 || d > 31 || mo < 1 || mo > 12) return null;
  const y = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${d} ${MONTHS[mo - 1]} ${y}`;
}

function documentTablesToCards(html: string): string {
  return html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (table, inner: string) => {
    if (/<table\b/i.test(inner)) return table; // nested tables: leave alone
    const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
      [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => c[1]));
    if (rows.length < 2 || rows.some((r) => r.length < 1 || r.length > 2)) return table;

    // optional header row: no links, and its second column names the document
    const body = rows[0].length === 2 && !/<a\b/i.test(rows[0].join("")) && /document|download|file|link|view|pdf/i.test(textOf(rows[0][1]))
      ? rows.slice(1) : rows;

    // one-cell rows ("Year : 2026") start a new group of cards under that heading
    type Item = { title: string; href: string | null; note: string | null };
    const groups: { heading: string | null; items: Item[] }[] = [{ heading: null, items: [] }];
    let docLinks = 0, linked = 0;
    for (const row of body) {
      if (row.length === 1) {
        const heading = textOf(row[0]);
        if (!heading || /<a\b/i.test(row[0])) return table;
        groups.push({ heading, items: [] });
        continue;
      }
      const [first, second] = row;
      const title = textOf(first);
      if (!title || /<a\b/i.test(first)) return table;
      const links = [...second.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)];
      if (links.length > 1) return table;
      // besides the link the cell may hold nothing, or a short note such as "Link unavailable"
      const rest = textOf(second.replace(/<a\b[\s\S]*?<\/a>/gi, ""));
      if (rest && (links.length || rest.length > 40)) return table;
      const href = links[0]?.[2]?.trim() || null;
      if (href) linked++;
      if (href && DOC_HREF.test(href)) docLinks++;
      groups.at(-1)!.items.push({ title, href, note: rest || null });
    }
    if (linked < 2 || docLinks < Math.ceil(linked / 2)) return table;

    const card = ({ title, href, note }: Item) => {
      const date = dateIn(title);
      const label = title.replace(/_/g, " ").replace(/\s+/g, " ");
      const inside =
        `<span class="doc-card-icon">${FILE_ICON}</span>` +
        `<span class="doc-card-body">${date ? `<span class="doc-card-date">${date}</span>` : ""}` +
        `<span class="doc-card-title">${label}</span></span>`;
      return href
        ? `<a class="doc-card" href="${href.replace(/"/g, "&quot;")}" target="_blank" rel="noopener">${inside}` +
          `<span class="doc-card-cta">View document ${ARROW_ICON}</span></a>`
        : `<div class="doc-card doc-card-missing">${inside}<span class="doc-card-cta">${note || "Document not available"}</span></div>`;
    };
    const out = groups
      .filter((g) => g.items.length || g.heading)
      .map((g) => (g.heading ? `<h3 class="doc-group">${g.heading}</h3>` : "") +
        (g.items.length ? `<div class="doc-grid">${g.items.map(card).join("")}</div>` : ""));
    return `<div class="doc-list not-prose">${out.join("")}</div>`;
  });
}

/* ---------------------------------------------------------------- contact panels
 * Pages such as Contact Information are built from tables of "panels": a row of short
 * headings ("COMPLIANCE OFFICER DETAILS | ADMINISTRATIVE OFFICE") over a row holding
 * each panel's details, one <p> per item with a <strong> label. Those become a grid of
 * contact cards (.info-grid in globals.css); adjacent tables share one grid.
 */
const svg = (paths: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICONS = {
  user: svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  idCard: svg('<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>'),
  building: svg('<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>'),
  factory: svg('<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>'),
  briefcase: svg('<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'),
  mountain: svg('<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'),
  mail: svg('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
  phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  fax: svg('<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'),
  globe: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
  pin: svg('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
};
const FIELD_KINDS: [RegExp, keyof typeof ICONS][] = [
  [/^e-?mail/i, "mail"], [/fax/i, "fax"], [/^(ph|phone|tel|mobile|contact)/i, "phone"],
  [/^(website|web)/i, "globe"], [/^name/i, "user"], [/^designation/i, "idCard"],
];
const PANEL_KINDS: [RegExp, keyof typeof ICONS][] = [
  [/officer|person|director|secretary/i, "user"], [/registrar|transfer|agent/i, "briefcase"],
  [/mine|mining/i, "mountain"], [/works|plant|factory/i, "factory"],
];

/** "REGISTRAR &amp; TRANSFER AGENT" → "Registrar &amp; Transfer Agent" */
const titleCase = (s: string) =>
  s.replace(/&[a-z]+;/gi, "") === s.replace(/&[a-z]+;/gi, "").toUpperCase() ? s.toLowerCase().replace(/(^|[\s:(/-])([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase()) : s;
/** keep links and line breaks, drop the editors' inline styles and handlers */
const cleanValue = (h: string) =>
  h.replace(/\s(?:style|on[a-z]+)\s*=\s*(["'])[\s\S]*?\1/gi, "").replace(/^(\s|<br\s*\/?>)+|(\s|<br\s*\/?>)+$/gi, "").trim();

function panelBody(cell: string): string {
  const paras = [...cell.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
  return (paras.length ? paras : [cell]).map((p) => {
    const m = p.match(/^\s*<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>([\s\S]*)$/i);
    if (!m) return `<div class="info-row"><span class="info-icon">${ICONS.pin}</span><div class="info-value">${cleanValue(p)}</div></div>`;
    const label = textOf(m[2]).replace(/[\s:,]+$/, "");
    const value = cleanValue(m[3]);
    const kind = FIELD_KINDS.find(([re]) => re.test(label))?.[1];
    return kind
      ? `<div class="info-row"><span class="info-icon">${ICONS[kind]}</span><div><div class="info-label">${label}</div><div class="info-value">${value}</div></div></div>`
      // a bold line that is not a field label is the start of an address ("Park Plaza,")
      : `<div class="info-row"><span class="info-icon">${ICONS.pin}</span><div><div class="info-title">${label}</div>${value ? `<div class="info-value">${value}</div>` : ""}</div></div>`;
  }).join("");
}

function infoTablesToCards(html: string): string {
  return html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (table, inner: string) => {
    if (/<table\b/i.test(inner)) return table;
    const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
      [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => c[1]));
    if (rows.length < 2 || rows.length % 2) return table;
    const cards: string[] = [];
    for (let i = 0; i < rows.length; i += 2) {
      const [heads, bodies] = [rows[i], rows[i + 1]];
      if (heads.length !== bodies.length) return table;
      for (let j = 0; j < heads.length; j++) {
        const heading = textOf(heads[j]);
        // headings: short text only; bodies: labelled paragraphs
        if (!heading || heading.length > 60 || /<(a|p|br|img)\b/i.test(heads[j])) return table;
        if (!/<(strong|b)\b/i.test(bodies[j]) || !/<(p|br)\b/i.test(bodies[j])) return table;
        const icon = PANEL_KINDS.find(([re]) => re.test(heading))?.[1] ?? "building";
        cards.push(
          `<section class="info-card"><header class="info-head"><span class="info-head-icon">${ICONS[icon]}</span>` +
          `<h3>${titleCase(heading)}</h3></header><div class="info-body">${panelBody(bodies[j])}</div></section>`);
      }
    }
    return `<div class="info-grid not-prose">${cards.join("")}</div>`;
  })
    // several panel tables in a row read as one grid
    .replace(/<\/section><\/div>((?:\s|<!--[\s\S]*?-->)*)<div class="info-grid not-prose">/g, "</section>$1");
}

const NAMED: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", middot: "·", bull: "•", laquo: "«", raquo: "»", times: "×", deg: "°" };

/** Decode HTML entities (numeric ones too: old CMS rows store Hindi/Odia text as &#2309;…). */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

export function stripHtml(html: string | undefined | null, max = 180): string {
  const text = decodeEntities((html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, "") + "…" : text;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
