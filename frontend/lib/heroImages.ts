/**
 * The photograph behind each page heading, and behind each feature card.
 *
 * Sections are CMS-driven, so pages appear and are renamed without a deploy. Matching on
 * the heading rather than a hard-coded route means a new section picks up a sensible
 * image on its own, and an unmatched one falls back rather than rendering a broken hero.
 *
 * Files live in public/images/hero/. They are currently stills from the company's own
 * photography, standing in for the commissioned set — see docs/image-brief.md, which has
 * one prompt per entry below. Replacing a file there needs no code change.
 */
const HERO_DIR = "/images/hero";

export const HERO_KEYS = [
  "about", "beneficiation", "careers", "contact", "customers", "default", "investors",
  "media", "mining", "operations", "products", "quality", "suppliers", "sustainability",
  "team", "technology",
] as const;

export type HeroKey = (typeof HERO_KEYS)[number];

/**
 * Matched in order: the first rule a heading satisfies wins. A rule may name more than
 * one image — the ones after the first are used when the first is already on the page,
 * so a grid of six cards does not show the same photograph three times.
 */
const BY_KEYWORD: [RegExp, HeroKey[]][] = [
  [/\bores?\b|mine|mining|chromite|raw material|captive/i, ["mining", "beneficiation"]],
  [/benefic|concentrat/i, ["beneficiation", "mining"]],
  [/pollution|emission|effluent|waste|recycl/i, ["sustainability", "operations"]],
  [/automat|control|monitor|real-?time|digital|enterprise|\berp\b|\bsap\b|system|instrument/i, ["technology", "quality", "about"]],
  [/certif|accredit|\bims\b|\biso\b|six sigma|excellence|quality|assurance|laborator|test/i, ["quality", "technology"]],
  [/furnace|smelt|production process|manufactur|capacity|flexib|mtpa|plant|facilit|technolog/i, ["operations", "products", "technology"]],
  [/product|ferrochrome|ferro chrome|charge chrome|grade/i, ["products", "operations"]],
  [/sustainab|environment|\bcsr\b|community|green/i, ["sustainability", "team"]],
  [/safety|training|induction|welfare/i, ["team", "sustainability"]],
  [/investor|shareholder|financial|annual report|dividend|disclosure|governance/i, ["investors", "about"]],
  [/career|job|opening|recruit|apply online|apply now|hr |people|learning/i, ["careers", "team"]],
  [/vendor|supplier|procure|tender|purchase|logistic|despatch|dispatch|port/i, ["suppliers", "operations"]],
  [/contact|location|reach|address|enquiry|feedback/i, ["contact", "about"]],
  [/news|media|press|event|gallery|photo/i, ["media", "team"]],
  [/board|director|committee|profile|about|vision|mission|award|history|ispat|group|heritage|legacy|incorporat|milestone/i, ["about", "team"]],
  [/customer|client|testimonial|stainless|end[- ]use|application/i, ["customers", "products", "operations"]],
];

/**
 * Used when a rule's own images are all taken on the page already: industrial shots that
 * suit almost any heading, so the grid stays varied rather than repeating one picture.
 */
export const HERO_FILLERS: HeroKey[] = ["operations", "products", "mining", "team", "technology", "about"];

/**
 * Pages with a banner of their own, made for that page and keyed on the exact heading.
 * These are checked before the keyword list, and they win over it.
 */
export interface HeroBanner {
  src: string;
  /** the banner has the page's title set into it, so the page must not repeat it */
  carriesTitle?: boolean;
  /**
   * The same banner cut down to its photograph, for viewports too narrow to show the
   * whole thing. Needed only when the set text sits off to one side, where cropping
   * slices it in half; a banner whose title is centred survives any crop and needs none.
   */
  narrow?: string;
  /** the narrow crop still shows the title, so the page never prints its own */
  narrowCarriesTitle?: boolean;
  /**
   * Where the page's own heading goes on a banner without a set title. "sky": in the open
   * middle of the picture, over a soft blue glow instead of the dark scrim, for banners
   * whose lower left is taken by artwork (wide screens only; phones keep the usual place).
   * "panel": in dark type on a pale, empty left panel, with no scrim, for light banners
   * whose artwork is all on the right (wide screens; phones crop to the artwork).
   */
  textAt?: "sky" | "panel";
}

/**
 * The current banner set (Dec 2026): no text set into it, a pale empty panel at the left
 * with a faint silhouette, photographs in gold-edged strips at the right, a navy wave along
 * the foot. 2400x1029. The page prints its own heading on the panel (see textAt "panel").
 */
const panel = (name: string): HeroBanner => ({ src: `${HERO_DIR}/pb-${name}.jpg`, textAt: "panel" });

const VALUED_CUSTOMERS = panel("valued-customers");
const AWARDS = panel("award-recognition");

/**
 * The Investors pages share one banner design: the title set in navy on a pale panel at the
 * left, artwork to the right. Phones get the artwork alone, with the page's own heading.
 */
const investor = (name: string): HeroBanner => ({
  src: `${HERO_DIR}/inv-${name}.jpg`,
  narrow: `${HERO_DIR}/inv-${name}-photo.jpg`,
  carriesTitle: true,
});

const BY_HEADING: Record<string, HeroBanner> = {
  // ---- About Us
  "profile": panel("profile"),                          // plant overview, engineer, furnace
  "vision mission values": panel("vision-mission-values"), // hills, walkway, green plant
  "vision and mission": panel("vision-mission-values"),
  "board of directors": panel("board-of-directors"),    // boardroom, office tower
  // the menu's page is headed "Award & Recognition"; a second section spells it in the plural
  "award and recognition": AWARDS,
  "awards and recognition": AWARDS,
  // nothing in the current set for this one: "Leadership" is set into the left of it, and
  // phones get the people only, with the page's own heading printed over them
  "committees of board of directors": {
    src: `${HERO_DIR}/committees-leadership.jpg`,
    narrow: `${HERO_DIR}/committees-leadership-photo.jpg`,
    carriesTitle: true,
  },

  // ---- Facilities
  "business activities": panel("business-activities"), // ore → furnace → lumps → stainless
  "technology adoption": panel("technology-adoption"),  // control room
  "production process": panel("production-process"),   // electrodes, tapping, slag
  "ore mining facilities": panel("ore-mining"),
  // the CMS spells this page "Benefication"
  "benefication facilities": panel("beneficiation"),
  "beneficiation facilities": panel("beneficiation"),
  "metal recovery facilities": panel("metal-recovery"), // jigs, recovered metal
  "port facility": panel("port-facility"),

  // ---- Products, Quality, Customers
  "products": panel("products"),                        // lumps, chips, fines, pour
  "quality assurance": panel("quality-assurance"),      // laboratory
  "valued customers": VALUED_CUSTOMERS,                 // the page's actual heading
  "our valued customers": VALUED_CUSTOMERS,
  "some valued customers": VALUED_CUSTOMERS,

  // ---- Sustainability
  "occupational health": panel("occupational-health"),  // doctor, ambulance
  "csr": panel("csr"),                                  // village water, saplings, solar
  "environmental policy": panel("environmental-policy"),
  "sustainability in action": panel("sustainability-in-action"), // mine reclamation

  // ---- Media, Careers, Contact (the CMS heads these "News" and "Location")
  "media": panel("media"),
  "news": panel("media"),
  "current news": panel("media"),
  "events": panel("media"),
  "learning and development": panel("learning-development"),
  "location": panel("location"),
  "location with road map": panel("location"),

  // ---- Investors menu (headings as the CMS spells them)
  "board meeting intimations": investor("board-meeting"),
  "board meeting intimation": investor("board-meeting"),
  // Financial Performance: one banner, "Financial Performance & Annual Report" set into it,
  // for the menu group and its report pages
  "performance": investor("financial-performance"),
  "financial performance": investor("financial-performance"),
  "financial reports": investor("financial-performance"),
  "annual reports": investor("financial-performance"),
  // the subsidiaries print their own names, so they get the picture without the set title
  "financial statement of subsidiaries": { src: `${HERO_DIR}/inv-financial-performance-photo.jpg` },
  "milton holdings limited": { src: `${HERO_DIR}/inv-financial-performance-photo.jpg` },
  "balasore metals pte limited": { src: `${HERO_DIR}/inv-financial-performance-photo.jpg` },
  "stock exchange": investor("stock-exchange"),
  "corporate governance": investor("corporate-governance"),
  "shareholders information": investor("shareholders-information"),
  "contact information": investor("contact-information"),
  "corporate codes policies": investor("corporate-codes"),
  // the CMS says "Shareholder Pattern"; the banner says "Shareholding Pattern"
  "shareholder pattern": investor("shareholding-pattern"),
  "shareholding pattern": investor("shareholding-pattern"),
  "smart odr portal": investor("smart-odr"),
};

/** "Vision, Mission & Values" → "vision mission and values": the spelling of the keys above. */
function headingKey(heading: string | null | undefined): string {
  return (heading ?? "").toLowerCase().replace(/&amp;|&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

/** The banner made for this heading, if there is one. Punctuation and "&" vs "and" are ignored. */
export function heroBannerFor(heading: string | null | undefined): HeroBanner | null {
  const key = headingKey(heading);
  return BY_HEADING[key] ?? BY_HEADING[key.replace(/ and /g, " ")] ?? null;
}

/** The path a key is served at. */
export const heroImagePath = (key: HeroKey): string => `${HERO_DIR}/${key}.jpg`;

/**
 * The images that suit a heading, best first. Empty when nothing matches, so a caller
 * that is choosing between several headings can try the next one.
 */
export function heroKeysFor(heading: string | null | undefined): HeroKey[] {
  const text = (heading ?? "").trim();
  if (!text) return [];
  return BY_KEYWORD.find(([pattern]) => pattern.test(text))?.[1] ?? [];
}

/**
 * The hero image for a page described by several headings — its own title first, then the
 * sections above it. A page called "Overview" says nothing on its own; its parent does.
 */
export function heroImageForTrail(...headings: (string | null | undefined)[]): string {
  for (const [i, h] of headings.entries()) {
    const made = heroBannerFor(h);
    if (!made) continue;
    if (i === 0) return made.src;
    // A parent's banner on a child page: the child prints its own heading, so a banner with
    // the parent's title set into it would show two titles. Use its photograph-only crop,
    // and skip a titled banner that has none.
    if (!made.carriesTitle) return made.src;
    if (made.narrow && !made.narrowCarriesTitle) return made.narrow;
  }
  for (const h of headings) {
    const [best] = heroKeysFor(h);
    if (best) return heroImagePath(best);
  }
  return heroImagePath("default");
}

/** The hero image for a heading. Always returns something, so a hero is never empty. */
export function heroImageFor(heading: string | null | undefined): string {
  return heroImageForTrail(heading);
}
