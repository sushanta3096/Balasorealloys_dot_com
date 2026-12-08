import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <section className="hero-bg relative overflow-hidden">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
      <div className="container-x relative py-24 text-center">
        <p className="font-display text-8xl font-extrabold text-gold">404</p>
        <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-ink-500">The page you are looking for has moved or no longer exists.</p>
        <form action="/search" className="mx-auto mt-8 flex max-w-md gap-2">
          <input name="q" type="search" placeholder="Search the site" aria-label="Search the site" className="form-input" />
          <button className="btn-gold"><Search className="h-4 w-4" /> Search</button>
        </form>
        <Link href="/" className="btn-outline mt-6"><Home className="h-4 w-4" /> Go to the home page</Link>
      </div>
    </section>
  );
}
