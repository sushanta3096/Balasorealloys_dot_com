import "server-only";

import { readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * A picture made for one heading. The keyword photographs (lib/heroImages.ts) can only ever
 * be near a heading; "Audit Committee" or "Used in Stainless Steel" needs its own image.
 *
 * Drop a file into public/images/cards/ named after the heading's slug — see cardSlug, and
 * docs/card-image-prompts.md for every heading on the site with a prompt for each — and that
 * card uses it. A heading without a file keeps its keyword photograph, so images can be
 * added one at a time and nothing ever renders empty.
 */
const DIR = join(process.cwd(), "public", "images", "cards");
const URL_BASE = "/images/cards";

/** "Nomination &amp; Remuneration Committee" → "nomination-and-remuneration-committee" */
export function cardSlug(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/&amp;|&/g, " and ")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// The folder is read at most every 30 s, not once per card.
let cache: { at: number; files: Map<string, string> } | null = null;

function files(): Map<string, string> {
  const now = Date.now();
  if (cache && now - cache.at < 30_000) return cache.files;
  const map = new Map<string, string>();
  try {
    for (const f of readdirSync(DIR)) {
      const m = f.match(/^(.+)\.(jpe?g|png|webp|avif)$/i);
      if (m) map.set(m[1].toLowerCase(), `${URL_BASE}/${encodeURIComponent(f)}`);
    }
  } catch {
    // no folder yet: every card keeps its keyword photograph
  }
  cache = { at: now, files: map };
  return map;
}

/** The image made for this heading, or null when there is none yet. */
export function cardImageFor(heading: string): string | null {
  return files().get(cardSlug(heading)) ?? null;
}
