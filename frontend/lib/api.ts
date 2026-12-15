import "server-only";

import type { DividendResponse, HomeResponse, MediaDetail, NavItem, SearchResponse, SectionResponse } from "./types";

const BACKEND_URL = (process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

/** Content changes rarely: cache API reads for a minute (ISR-style). */
const REVALIDATE = 60;

export class NotFoundError extends Error {}

const RETRIES = 2;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get<T>(path: string, { revalidate = REVALIDATE }: { revalidate?: number } = {}): Promise<T> {
  let lastError: unknown;
  // Retry brief backend hiccups (5xx, connection resets) so a page never renders without its data.
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt) await sleep(250 * attempt);
    try {
      const res = await fetch(`${BACKEND_URL}/api/${path}`, {
        next: { revalidate },
        // In production Django runs with DJANGO_SECURE (an https redirect that trusts
        // X-Forwarded-Proto). This server-to-server call on loopback skips nginx, so without
        // the header Django would redirect it to https://127.0.0.1:8107, where nothing
        // listens, and every page would lose its data. The visitor's request was https.
        headers: { Accept: "application/json", "X-Forwarded-Proto": "https" },
      });
      if (res.status === 404) throw new NotFoundError(path);
      if (res.ok) return (await res.json()) as T;
      lastError = new Error(`API ${path} failed: ${res.status}`);
      if (res.status < 500) break; // client errors will not fix themselves
    } catch (err) {
      if (err instanceof NotFoundError) throw err;
      lastError = err;
    }
    console.warn(`[api] ${path}: attempt ${attempt + 1} failed`);
  }
  throw lastError;
}

/** Like get(), but returns a fallback instead of failing (layout/home must render even if the API is down). */
async function getOr<T>(path: string, fallback: T): Promise<T> {
  try {
    return await get<T>(path);
  } catch (err) {
    console.error(`[api] ${path}:`, (err as Error).message);
    return fallback;
  }
}

export const api = {
  nav: () => getOr<{ nav: NavItem[] }>("site", { nav: [] }).then((d) => d.nav),
  home: () => getOr<HomeResponse | null>("home", null),
  section: (slug: string, query: Record<string, string | undefined> = {}) => {
    const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][]).toString();
    return get<SectionResponse>(`sections/${encodeURIComponent(slug)}${qs ? `?${qs}` : ""}`);
  },
  media: (id: string) => get<MediaDetail>(`media/${encodeURIComponent(id)}`),
  search: (q: string, page = "1") =>
    get<SearchResponse>(`search?q=${encodeURIComponent(q)}&page=${encodeURIComponent(page)}`, { revalidate: 0 }),
  dividends: (folio = "") => get<DividendResponse>(`dividends${folio ? `?folio=${encodeURIComponent(folio)}` : ""}`, { revalidate: 0 }),
};
