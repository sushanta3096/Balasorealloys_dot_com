"use client";

import { useEffect } from "react";

/**
 * Drives the auto-scrolling logo strip that CMS pages embed (the "Valued Customers" block
 * on /Our-Valued-Customers).
 *
 * That markup was pasted into the editor together with an inline <script> that duplicated
 * the logos and animated them. The script cannot run here, for two separate reasons:
 * normalizeHtml() strips <script> blocks out of CMS HTML, and even if it did not, a script
 * inserted through innerHTML is inert — browsers never execute those. So the strip rendered
 * correctly but sat still, despite its caption promising otherwise.
 *
 * The behaviour therefore lives in the app instead, keyed to the two ids the CMS markup
 * already carries. Renders nothing; no-ops on every page that has no such strip, so
 * CmsHtml can mount it unconditionally.
 */
export default function CmsAutoScroll() {
  useEffect(() => {
    const view = document.getElementById("balCustView");
    const track = document.getElementById("balCustTrack");
    if (!view || !track) return;

    // Respect the OS "reduce motion" setting: leave the logos legible and static.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // One extra copy of the logos makes the wrap seamless — the strip scrolls into the
    // duplicate and resets by exactly half its width, with no visible gap. Guarded by its
    // own flag so a remount does not keep doubling the DOM.
    if (!track.dataset.duplicated) {
      track.innerHTML += track.innerHTML;
      track.dataset.duplicated = "1";
    }

    let half = track.scrollWidth / 2;
    let x = 0;
    let paused = false;
    let frame = 0;

    // The logos are <img>s, so the track's width grows as they decode. Measuring once on
    // mount would freeze a too-small `half` and make the strip jump mid-loop.
    const observer = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
    });
    observer.observe(track);

    const pause = () => { paused = true; };
    const resume = () => { paused = false; };
    view.addEventListener("mouseenter", pause);
    view.addEventListener("mouseleave", resume);
    // Keyboard and touch users get the same pause when focus lands inside the strip.
    view.addEventListener("focusin", pause);
    view.addEventListener("focusout", resume);

    const SPEED = 0.6; // pixels per frame; raise to speed the strip up

    const tick = () => {
      if (!paused && half > 0) {
        x -= SPEED;
        if (-x >= half) x += half; // back to the start of the first copy
        track.style.transform = `translateX(${x}px)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      view.removeEventListener("mouseenter", pause);
      view.removeEventListener("mouseleave", resume);
      view.removeEventListener("focusin", pause);
      view.removeEventListener("focusout", resume);
    };
  }, []);

  return null;
}
