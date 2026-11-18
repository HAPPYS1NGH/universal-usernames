import type { ReactNode } from "react";

// A screen's main actions (children set their own flex share), pinned in thumb reach just above the tab bar (after
// the Aave app's bottom CTA row). `fixed` pins it to the phone screen. The
// spacer keeps the end of the page clear of it when the page scrolls.
export function ActionDock({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="h-16" />
      <div className="fixed inset-x-0 bottom-[calc(var(--inset-bottom)+4.75rem)] z-20 mx-auto flex w-full max-w-app gap-2.5 px-5">
        {children}
      </div>
    </>
  );
}
