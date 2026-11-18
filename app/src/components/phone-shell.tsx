import type { ReactNode } from "react";

// Matches the handheld media query in globals.css: real phones, and short
// landscape windows. A narrow desktop window with a mouse keeps the frame.
export const HANDHELD_QUERY = "(hover: none) and (pointer: coarse), (max-height: 480px) and (max-width: 1024px)";

// The app's screen. On a desktop it sits in an iPhone frame with a status bar
// and home indicator, like the Aave demo, so the film shows a phone app. On a
// phone it fills the viewport and the frame chrome is hidden.
export function PhoneShell({ children, tabBar }: { children: ReactNode; tabBar: ReactNode }) {
  return (
    <div className="stage">
      <div className="frame-fit">
        <div className="frame">
          <div className="screen">
            {/* Its own stacking context, so the header and tab bar never paint over a sheet.
                Made inert while a sheet is open in the desktop frame (bottom-sheet.tsx). */}
            <div data-shell-content className="absolute inset-0 isolate">
              <div className="screen-scroll">{children}</div>
              {tabBar}
            </div>
            {/* Sheets portal here (bottom-sheet.tsx), above the content and below the status bar. */}
            <div id="sheet-root" className="relative z-10" />
            <div className="status" aria-hidden>
              <span>9:41</span>
              <StatusIcons />
              <div className="status-island" />
            </div>
            <div className="home-bar" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusIcons() {
  return (
    <span className="flex items-center gap-[7px]">
      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
        <rect x="0" y="7" width="3" height="5" rx="1" />
        <rect x="5" y="5" width="3" height="7" rx="1" />
        <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
        <rect x="15" y="0" width="3" height="12" rx="1" />
      </svg>
      <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
        <path d="M8.5 1.6c2.7 0 5.2 1 7 2.8l-1.3 1.2A8.2 8.2 0 0 0 8.5 3.4a8.2 8.2 0 0 0-5.7 2.2L1.5 4.4A10.2 10.2 0 0 1 8.5 1.6Z" />
        <path d="M8.5 5.6c1.5 0 2.9.6 3.9 1.6l-1.3 1.2A3.6 3.6 0 0 0 8.5 7.4a3.6 3.6 0 0 0-2.6 1l-1.3-1.2A5.6 5.6 0 0 1 8.5 5.6Z" />
        <circle cx="8.5" cy="10.6" r="1.25" />
      </svg>
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
        <rect x="0.6" y="0.6" width="21" height="10.8" rx="3.2" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
        <rect x="2" y="2" width="16" height="8" rx="1.8" fill="currentColor" />
        <path d="M23.2 4v4a2.2 2.2 0 0 0 0-4Z" fill="currentColor" opacity="0.45" />
      </svg>
    </span>
  );
}
