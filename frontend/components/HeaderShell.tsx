"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * The <header> element, aware of where it is.
 *
 * On the home page the header floats over the full-screen hero film, transparent with white
 * type, the way corporate sites with a video hero do (ref_images: Triveni). A little way
 * down the page it turns back into the solid white bar, so the menu stays legible over
 * content. Every other page keeps the ordinary sticky bar. The look of both states lives
 * in globals.css under header[data-home] / header[data-overlay].
 */
export default function HeaderShell({ className, children }: { className: string; children: React.ReactNode }) {
  const home = usePathname() === "/";
  const [top, setTop] = useState(true);

  useEffect(() => {
    if (!home) return;
    const update = () => setTop(window.scrollY < 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [home]);

  return (
    <header className={className} data-home={home ? "" : undefined} data-overlay={home && top ? "" : undefined}>
      {children}
    </header>
  );
}
