import { decodeEntities } from "./html";

/**
 * The Award & Recognition page is a hand-built CMS table (# | Award / Reward | Scope |
 * Organised By | Year) inside its own banner and footer. Its rows are read out here and the
 * page renders them as a showcase (components/AwardsShowcase.tsx). Editors keep adding rows
 * to the same table in the admin; the showcase follows.
 */
export interface Award {
  title: string;
  /** the pill under the title: "National Winner", "Gold Winner", "Four-Star"… without its emoji */
  badge: string | null;
  /** stars set in the pill (★★★★), shown as icons */
  stars: number;
  scope: string;
  /** one entry per line as entered: the organiser, then "Supported by…" notes */
  organiser: string[];
  year: string;
  /** "11th October", "16 Apr" */
  date: string | null;
  /** "Bhubaneswar", "New Delhi" */
  place: string | null;
}

const text = (html: string) =>
  decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/** text per line: <br> and block ends split it */
const lines = (html: string) =>
  html.split(/<br\s*\/?>|<\/(?:div|p)>/i).map(text).filter(Boolean);

/** The award rows, or null when the HTML is not the awards table. */
export function parseAwards(html: string | null | undefined): Award[] | null {
  if (!html || !/<th[^>]*>\s*Award\s*\/\s*Reward\s*<\/th>/i.test(html)) return null;
  const body = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1];
  if (!body) return null;

  const rows: Award[] = [];
  for (const [, row] of body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (cells.length < 5) continue;
    const [, awardCell, scopeCell, byCell, yearCell] = cells;

    const pill = awardCell.match(/<span[^>]*>([\s\S]*?)<\/span>/i)?.[1];
    const title = text(pill ? awardCell.replace(/<span[^>]*>[\s\S]*?<\/span>/i, "") : awardCell);
    if (!title) continue;
    const pillText = pill ? text(pill) : "";
    const stars = (pillText.match(/[★⭐]/gu) ?? []).length;
    // drop emoji and stars, keep the words
    const badge = pillText.replace(/[\p{Extended_Pictographic}★☆]/gu, "").replace(/\s+/g, " ").trim() || null;

    const [year = "", ...rest] = lines(yearCell);
    // "11th October -Bhubaneswar", "16 Apr · New Delhi", "17 Jan"
    const [date, place] = rest.join(" ").split(/\s*(?:·|-|–|\|)\s*/).map((s) => s.trim() || null);

    rows.push({
      title, badge, stars,
      scope: text(scopeCell),
      organiser: lines(byCell),
      year: year.trim(),
      date: date ?? null,
      place: place ?? null,
    });
  }
  return rows.length ? rows : null;
}
