export type SectionType = "page" | "media-dated" | "media" | "careers" | "gallery" | "link";

export interface NavItem {
  id: number;
  title: string;
  url: string | null;
  type: SectionType;
  children: NavItem[];
  /** shown with a highlight (e.g. Balasore Connect under Contact) */
  highlight?: boolean;
}

export interface Crumb {
  id: number;
  title: string;
  url: string | null;
  type: SectionType;
}

export interface MediaSummary {
  id: number;
  title: string;
  date: string | null;
  dateLabel: string | null;
  image: string | null;
  brief: string;
  url: string;
  content?: string;
}

export interface MediaDetail extends MediaSummary {
  content: string;
  section: { title: string; url: string } | null;
}

export interface Position {
  id: number;
  position: string;
  code: string;
  location: string;
  qualification: string;
  experience: string;
  responsibility: string;
}

export interface SectionResponse {
  redirect?: string;
  permanent?: boolean;
  section: Crumb & {
    banner: string | null;
    meta: { title: string | null; description: string | null; keywords: string | null };
    breadcrumb: Crumb[];
  };
  html?: string;
  media?: {
    items: MediaSummary[];
    page: number;
    pages: number;
    total: number;
    years: number[];
    year: number | null;
    rawContent: boolean;
  };
  gallery?: {
    albums: { id: number; title: string }[];
    photos: { id: number; src: string; caption: string }[];
    policyPdf: string | null;
  };
  positions?: Position[];
}

export interface HomeResponse {
  news: { url: string | null; items: MediaSummary[] };
  events: { url: string | null; items: MediaSummary[] };
}

export interface SearchResponse {
  query: string;
  total: number;
  page: number;
  pages: number;
  results: { title: string; url: string; snippet: string; kind: string }[];
}

export interface FormField {
  name: string;
  label: string;
  type: "text" | "email" | "number" | "date" | "textarea" | "select" | "file" | "hidden";
  required: boolean;
  column: "left" | "right";
  choices?: { value: string; label: string }[];
  min?: number;
  max?: number;
  initial?: string;
}

export interface FormSchema {
  title: string;
  fields: FormField[];
  captcha: string;
  multipart: boolean;
  survey?: {
    producers: string[];
    sections: { heading: string; comment: string; rows: { label: string; fields: string[] }[] }[];
    weights: string[];
    contact: string[];
  };
}

export interface DividendResponse {
  statements: { title: string; url: string }[];
  folio?: string;
  rows?: {
    name: string; guardian: string; address: string; folio: string;
    investmentType: string; amountDue: string; transferDate: string | null;
  }[];
}
