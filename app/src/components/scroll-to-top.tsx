"use client";

import { useEffect } from "react";

// The app scrolls inside the phone screen, not the window. Next's own
// scroll-on-navigate targets the new page's element, which inside the scaled
// desktop frame lands a few pixels off and under the sticky header. Mounted by
// the template, this runs once per navigation, after Next's handler.
export function ScrollToTop() {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      document.querySelector(".screen-scroll")?.scrollTo({ top: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
