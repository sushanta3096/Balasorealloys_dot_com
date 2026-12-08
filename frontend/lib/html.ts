/**
 * CMS HTML was written for pages at the site root ("upload/x.pdf", "images/y.png")
 * and sometimes with the full old domain. Make every such link root-relative so it
 * works from any page depth and on any host.
 */
const SITE = /^https?:\/\/(www\.)?balasorealloys\.com(?=\/|$)/i;

export function normalizeHtml(html: string | undefined | null): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\s(src|href)\s*=\s*(["'])\s*([^"']*)\2/gi, (_m, attr: string, q: string, url: string) => {
      let u = url.trim().replace(SITE, "");
      if (u === "") u = "/";
      if (!/^(\/|#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(u)) u = "/" + u.replace(/^\.\//, "");
      return ` ${attr}=${q}${u}${q}`;
    });
}

const NAMED: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };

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
