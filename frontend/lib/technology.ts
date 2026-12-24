import { decodeEntities } from "./html";

/**
 * The Technology Adoption page is one hand-built CMS block (#technology-adoption): a heading,
 * a three-step automation timeline, six capability cards and a closing strip. Its words are
 * read out here and the page renders them as a designed page with a photograph per capability
 * (components/TechnologyShowcase.tsx). Editors keep changing the words in the admin; the page
 * follows. If the block is changed beyond recognition the CMS HTML is shown as it is.
 */
export interface TechMilestone { year: string; title: string; text: string }

export interface TechStat { value: string; unit: string; label: string }

export interface TechCapability {
  title: string;
  /** the card's paragraphs */
  paragraphs: string[];
  /** its bullet points, each split into a short lead ("Metal recovery plant") and the rest */
  points: { lead: string | null; text: string }[];
  tags: string[];
  /** the first figure, such as "20 MT/Hr Beneficiation Throughput" */
  stat: TechStat | null;
  /** every figure in the card */
  stats: TechStat[];
  image: string | null;
}

export interface TechnologyPage {
  heading: string | null;
  intro: string | null;
  timelineTitle: string | null;
  timelineText: string | null;
  milestones: TechMilestone[];
  capabilities: TechCapability[];
  /** the closing strip, split at its middle dots */
  closing: string[];
}

/** A photograph for each capability, matched by its title (public/images/technology, or a full path). */
const PICTURES: [RegExp, string][] = [
  [/electri|\bmine\b|mining fleet/i, "/images/hero/mining.jpg"],          // the electric excavator at the mine
  [/automated plants|\bplants\b/i, "/images/hero/ai-plant.jpg"],
  [/process technology|world.class/i, "process-technology"],
  [/automat|control/i, "automated-control"],
  [/monitor/i, "global-monitoring"],
  [/recover|sustainab|beneficiat/i, "recovery-beneficiation"],
  [/safety|surveil|cctv/i, "safety-surveillance"],
  [/enterprise|business|sap\b|\bit\b/i, "enterprise-systems"],
];

const EMOJI = /[\p{Extended_Pictographic}️‍]/gu;

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const text = (html: string) =>
  decodeEntities(html
    // CO<sub>2</sub> → CO₂, so a formula is not broken up by the spaces put in for tags
    .replace(/<sub[^>]*>\s*(\d+)\s*<\/sub>/gi, (_, d: string) => [...d].map((c) => SUB[+c]).join(""))
    .replace(/<[^>]+>/g, " ")).replace(EMOJI, "").replace(/\s+/g, " ").trim();

const all = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => text(m[1])).filter(Boolean);

/** The page data, or null when the HTML is not the technology block. */
export function parseTechnology(html: string | null | undefined): TechnologyPage | null {
  if (!html || !/id="technology-adoption"/i.test(html)) return null;

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>\s*(?:<p[^>]*>([\s\S]*?)<\/p>)?/i);
  const h2 = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>\s*(?:<p[^>]*>([\s\S]*?)<\/p>)?/i);

  const milestones: TechMilestone[] = [];
  const capabilities: TechCapability[] = [];
  let closing: string[] = [];
  const used = new Set<string>();

  // Each item starts at its <h3>; what sits just before it (a year in a circle, or an icon)
  // says which kind it is. An item's own content ends where the next one's coloured badge
  // (or the closing strip) begins: both are drawn with a gradient.
  const segs = html.split(/<h3\b[^>]*>/i);
  for (let i = 1; i < segs.length; i++) {
    const before = segs[i - 1].match(/<div[^>]*>([^<]*)<\/div>\s*$/)?.[1] ?? "";
    const [titleHtml, rest = ""] = segs[i].split(/<\/h3>/i);
    const title = text(titleHtml);
    const cut = rest.search(/linear-gradient/i);
    const body = cut >= 0 ? rest.slice(0, cut) : rest;
    const paragraphs = all(body, /<p\b[^>]*>([\s\S]*?)<\/p>/gi);
    // bullet points: "Metal recovery plant. Fully automated, ..." → a short lead and the rest
    const points = all(body, /<li\b[^>]*>([\s\S]*?)<\/li>/gi).map((t) => {
      const m = t.match(/^([^.]{3,70})\.\s+(.+)$/);
      return m ? { lead: m[1], text: m[2] } : { lead: null, text: t };
    });
    if (!title) continue;

    const mark = text(before);
    // a year in the circle, or a short label ("SAP", "LIVE", "AI") while still in the timeline;
    // capability cards carry an emoji there, which text() strips to nothing
    if (/^(\d{4}|now|today)$/i.test(mark) || (mark.length > 0 && mark.length <= 6 && !capabilities.length)) {
      milestones.push({ year: mark.toUpperCase() === "NOW" ? "Now" : mark, title, text: [...paragraphs, ...points.map((p) => p.text)].join(" ") });
    } else {
      const stats = [...body.matchAll(/>\s*([\d][\d.,]*)\s*<span[^>]*>([\s\S]*?)<\/span>\s*<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>/gi)]
        .map((m) => ({ value: text(m[1]), unit: text(m[2]), label: text(m[3]) }));
      const picture = PICTURES.find(([re, name]) => !used.has(name) && re.test(title))?.[1] ?? null;
      if (picture) used.add(picture);
      capabilities.push({
        title,
        paragraphs,
        points,
        tags: all(body, /<span\b[^>]*border-radius:\s*20px[^>]*>([\s\S]*?)<\/span>/gi),
        stat: stats[0] ?? null,
        stats,
        image: picture ? (picture.startsWith("/") ? picture : `/images/technology/${picture}.jpg`) : null,
      });
    }
    if (i === segs.length - 1 && cut >= 0) {
      const last = rest.slice(cut).match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
      if (last) closing = text(last[1]).split(/\s*·\s*/).filter(Boolean);
    }
  }

  if (capabilities.length < 3) return null;
  return {
    heading: h1 ? text(h1[1]) || null : null,
    intro: h1?.[2] ? text(h1[2]) || null : null,
    timelineTitle: h2 ? text(h2[1]) || null : null,
    timelineText: h2?.[2] ? text(h2[2]) || null : null,
    milestones,
    capabilities,
    closing,
  };
}
