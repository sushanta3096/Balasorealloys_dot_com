import { decodeEntities } from "./html";

/**
 * The Our Valued Customers page is one hand-built CMS block: a banner, a scrolling strip of
 * customer logos driven by an inline script (#balCustTrack), and a supply map. Its logos,
 * intro and map are read out here and the page renders them as a designed showcase
 * (components/CustomersShowcase.tsx). Editors keep adding logos to the same strip in the
 * admin; the showcase follows.
 */
export interface Customer {
  name: string;
  logo: string;
  /** where the company is based, for the names we know; null shows no label */
  country: string | null;
}

export interface CustomersPage {
  intro: string | null;
  customers: Customer[];
  map: { src: string; alt: string; text: string | null } | null;
}

/** Head-office country by name. Only names we are sure of; others show without a label. */
const COUNTRY: [RegExp, string][] = [
  [/\bAIA\b/i, "India"], [/jindal/i, "India"], [/mukand/i, "India"], [/\bSAIL\b/i, "India"],
  [/vardh/i, "India"], [/aichi/i, "Japan"], [/bao ?steel/i, "China"], [/dongbei/i, "China"],
  [/china steel/i, "Taiwan"], [/dragon steel/i, "Taiwan"], [/posco/i, "South Korea"],
  [/\bseah\b/i, "South Korea"], [/hyundai/i, "South Korea"], [/glencore/i, "Switzerland"],
];

const text = (html: string) =>
  decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const attr = (tag: string, name: string) =>
  decodeEntities(tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1] ?? "").trim();

/** The showcase data, or null when the HTML is not the customers block. */
export function parseCustomers(html: string | null | undefined): CustomersPage | null {
  if (!html || !/id="balCustTrack"/i.test(html)) return null;

  const track = html.slice(html.search(/id="balCustTrack"/i));
  const stripEnd = track.search(/id="balCustView"|Global Reach|Where We Supply/i);
  const strip = stripEnd > 0 ? track.slice(0, stripEnd) : track;

  const seen = new Set<string>();
  const customers: Customer[] = [];
  for (const [tag] of strip.matchAll(/<img\b[^>]*>/gi)) {
    const logo = attr(tag, "src");
    const name = attr(tag, "alt");
    // the strip repeats itself for the loop in some versions: keep each logo once
    if (!logo || logo === "/" || !name || seen.has(logo)) continue;
    seen.add(logo);
    customers.push({ name, logo, country: COUNTRY.find(([re]) => re.test(name))?.[1] ?? null });
  }
  if (!customers.length) return null;

  // the banner's paragraph: the first <p> in the block
  const intro = html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];

  // the map: the first picture after the strip that is not a logo or the zoom placeholder
  let map: CustomersPage["map"] = null;
  const after = html.slice(html.search(/Where We Supply|Global Reach/i));
  if (after.length < html.length) {
    const tag = [...after.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
      .find((t) => { const s = attr(t, "src"); return s && s !== "/" && !seen.has(s); });
    if (tag) {
      const para = after.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      map = { src: attr(tag, "src"), alt: attr(tag, "alt") || "Where Balasore Alloys supplies", text: para ? text(para) : null };
    }
  }

  return { intro: intro ? text(intro) : null, customers, map };
}
