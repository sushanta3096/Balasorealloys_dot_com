"use client";

import { useId, useState } from "react";

export default function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  return (
    <div>
      <div role="tablist" className="mb-5 inline-flex rounded-xl bg-ink-50 p-1 ring-1 ring-ink-100">
        {tabs.map((t, i) => (
          <button key={t.label} id={`${id}-tab-${i}`} role="tab" type="button" aria-selected={i === active}
                  aria-controls={`${id}-panel-${i}`} onClick={() => setActive(i)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    i === active ? "bg-white text-gold-700 shadow-sm" : "text-ink-500 hover:text-ink-800"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== active}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
