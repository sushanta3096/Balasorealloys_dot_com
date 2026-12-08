const LINKS = [
  { href: "https://www.facebook.com/BalasoreAlloysLtd", label: "Facebook", bg: "bg-[#1877F2]",
    path: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" fill="#fff" /> },
  { href: "https://x.com/Balasore_Alloys", label: "X (Twitter)", bg: "bg-black",
    path: <path fill="#fff" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /> },
  { href: "https://www.linkedin.com/in/balasore-alloys-limited-5b1823269/", label: "LinkedIn", bg: "bg-[#0A66C2]",
    path: <g fill="#fff"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></g> },
  { href: "https://www.instagram.com/balasorealloysltd/", label: "Instagram", bg: "bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888]",
    path: <g fill="none" stroke="#fff" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></g> },
];

export default function Social({ className = "", label = "Follow us" }: { className?: string; label?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 text-sm ${className}`}>
      {label && <span className="mr-1">{label}</span>}
      {LINKS.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener" title={l.label} aria-label={l.label}
           className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${l.bg} shadow-sm transition hover:-translate-y-0.5`}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>{l.path}</svg>
        </a>
      ))}
    </div>
  );
}
