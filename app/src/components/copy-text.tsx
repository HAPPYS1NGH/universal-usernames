"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon, CopyIcon } from "./icons";

type CopyTextProps = {
  value: string;
  // What to show; defaults to the value itself.
  children?: ReactNode;
  // Accessible name, e.g. "Copy ENS name".
  label: string;
  className?: string;
  iconClassName?: string;
};

// The text itself is the copy button, as in the Aave app's deposit sheet: tap
// the name or the address, and a check replaces the copy icon for a moment.
export function CopyText({ value, children, label, className = "", iconClassName = "size-4" }: CopyTextProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      // Clipboard access can be denied; the text stays selectable by hand.
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-xl transition-[scale,opacity] duration-150 ease-ios hover:opacity-80 active:scale-[0.97] ${className}`}
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">{children ?? value}</span>
      {/* Both icons share one cell and cross-fade, so the text never shifts. */}
      <span aria-hidden className="grid shrink-0 place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <CopyIcon
          className={`${iconClassName} opacity-60 transition-[opacity,scale] duration-150 ease-out ${state === "copied" ? "scale-80 opacity-0" : ""}`}
        />
        <CheckIcon
          className={`${iconClassName} text-up transition-[opacity,scale] duration-150 ease-out ${state === "copied" ? "opacity-100" : "scale-80 opacity-0"}`}
        />
      </span>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : ""}
      </span>
    </button>
  );
}
