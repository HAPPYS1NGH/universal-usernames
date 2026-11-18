"use client";

import { useState } from "react";
import { QUIET_BUTTON } from "./control-styles";
import { CheckIcon, CopyIcon } from "./icons";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      // Clipboard access can be denied (permissions, insecure origin). Tell the
      // user so they can select the text by hand.
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" onClick={copy} className={`${QUIET_BUTTON} pr-5 pl-4`}>
      {/* Both icons share one cell and cross-fade, so the label never shifts. */}
      <span aria-hidden className="grid size-5 place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <CopyIcon
          className={`size-5 transition-[opacity,scale] duration-150 ease-out ${state === "copied" ? "scale-80 opacity-0" : "opacity-100"}`}
        />
        <CheckIcon
          className={`size-5 text-up transition-[opacity,scale] duration-150 ease-out ${state === "copied" ? "opacity-100" : "scale-80 opacity-0"}`}
        />
      </span>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}</span>
    </button>
  );
}
