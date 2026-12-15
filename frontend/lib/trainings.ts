import { decodeEntities } from "./html";

/**
 * The Learning & Development page is a hand-built CMS table (Sl. No. | Images | Training
 * Topic | Conducted By | Date) with inline styles, and "Read more" / click-to-zoom links that
 * call scripts the site does not have. Rather than restyle that table, its rows are read out
 * here and the page renders them as cards (components/TrainingGrid.tsx). Editors keep adding
 * rows to the same table in the admin; the cards follow.
 */
export interface Training {
  n: string;
  img: string | null;
  alt: string;
  topic: string;
  /** longer text from the hidden "Read more" block, only when it says more than the topic */
  detail: string | null;
  /** "OJT", "Classroom", "External"… read from the bracketed notes in the topic */
  tags: string[];
  by: string;
  /** as entered: dd-mm-yyyy */
  date: string;
}

const text = (html: string) => decodeEntities(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const TAG_WORDS = /^(ojt|on[- ]the[- ]job|classroom|external|internal|practical|demo(nstration)?)$/i;

/** "Training on Breaking yard management- (OJT)" → topic without the note, tags ["OJT"] */
function splitTags(topic: string): { topic: string; tags: string[] } {
  const tags: string[] = [];
  const clean = topic.replace(/\s*-?\s*\(([^)]+)\)/g, (whole, inner: string) => {
    const words = inner.split(/[,/&]| and /i).map((w) => w.trim()).filter(Boolean);
    if (words.length && words.every((w) => TAG_WORDS.test(w))) {
      for (const w of words) tags.push(/^ojt$/i.test(w) ? "OJT" : w[0].toUpperCase() + w.slice(1).toLowerCase());
      return "";
    }
    return whole;
  });
  // a note left trailing after a bracket: "Program -(Classroom) External"
  let rest = clean.replace(/[\s\-–]+$/, "").trim();
  const tail = rest.match(/\s+(External|Internal)$/i);
  if (tags.length && tail) {
    tags.push(tail[1][0].toUpperCase() + tail[1].slice(1).toLowerCase());
    rest = rest.slice(0, -tail[0].length).replace(/[\s\-–]+$/, "");
  }
  return { topic: rest, tags };
}

/** The training rows, or null when the HTML is not a training table. */
export function parseTrainings(html: string | null | undefined): Training[] | null {
  if (!html || !/<th[^>]*>\s*Training Topic\s*<\/th>/i.test(html)) return null;
  const body = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1];
  if (!body) return null;

  const rows: Training[] = [];
  for (const [, row] of body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (cells.length < 5) continue;
    const [nCell, imgCell, topicCell, byCell, dateCell] = cells;

    const img = imgCell.match(/<img[^>]*\ssrc="([^"]+)"/i)?.[1] ?? null;
    const alt = text(imgCell.match(/<img[^>]*\salt="([^"]*)"/i)?.[1] ?? "");
    // the topic is the first <div>; the hidden "Read more" text is the one with an id
    const divs = [...topicCell.matchAll(/<div([^>]*)>([\s\S]*?)<\/div>/gi)];
    const head = divs.find((d) => !/\sid=/.test(d[1])) ?? divs[0];
    const more = divs.find((d) => /\sid=/.test(d[1]));
    const rawTopic = text(head ? head[2] : topicCell.replace(/<a[\s\S]*?<\/a>/gi, ""));
    const detail = more ? text(more[2]) : "";
    const { topic, tags } = splitTags(rawTopic);
    if (!topic) continue;

    rows.push({
      n: text(nCell),
      img: img ? (/%[0-9a-f]{2}/i.test(img) ? img : encodeURI(decodeEntities(img))) : null,
      alt: alt || topic,
      topic,
      detail: detail && detail !== rawTopic && detail !== topic ? detail : null,
      tags,
      by: text(byCell),
      date: text(dateCell),
    });
  }
  return rows.length ? rows : null;
}
