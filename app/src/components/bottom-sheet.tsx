"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HANDHELD_QUERY } from "./phone-shell";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
};

// iOS-style sheet inside the phone screen. The <dialog> covers the screen and
// holds a scrim and the sheet; motion lives in globals.css (.sheet-layer).
//
// On a phone it opens as a modal dialog, which traps focus and makes the page
// inert for free. In the desktop phone frame a modal dialog would move to the
// browser's top layer and cover the whole window, so there it opens
// non-modally inside the screen and the screen's content is made inert instead.
export function BottomSheet({ open, onClose, label, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  // The portal target only exists in the browser. The server snapshot (null)
  // is also used while hydrating, so server and client markup match.
  const root = useSyncExternalStore(subscribeNever, findSheetRoot, () => null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const content = document.querySelector<HTMLElement>("[data-shell-content]");

    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      if (window.matchMedia(HANDHELD_QUERY).matches) {
        dialog.showModal();
      } else {
        if (content) content.inert = true;
        dialog.show();
      }
    }
    if (!open && dialog.open) {
      dialog.close();
      if (content) content.inert = false;
      returnFocus.current?.focus({ preventScroll: true });
    }
  }, [open, root]);

  const sheet = (
    <dialog
      ref={ref}
      aria-label={label}
      aria-modal="true"
      onCancel={(event) => {
        // Escape on a modal dialog: let React state close it, so open and the DOM never disagree.
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        // A non-modal dialog gets no cancel event, so handle Escape here too.
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          onClose();
        }
      }}
      className="sheet-layer fixed inset-0 m-0 size-full max-h-none max-w-none flex-col justify-end overflow-hidden bg-transparent p-0 open:flex"
    >
      <div aria-hidden className="sheet-scrim absolute inset-0" onClick={onClose} />
      <div className="sheet-panel relative mx-auto flex max-h-[calc(var(--screen-h)-3rem)] w-full max-w-app flex-col overflow-hidden overscroll-contain rounded-t-sheet bg-surface pb-[var(--inset-bottom)] text-ink shadow-sheet">
        {children}
      </div>
    </dialog>
  );

  return root ? createPortal(sheet, root) : null;
}

function subscribeNever(): () => void {
  return () => {};
}

function findSheetRoot(): HTMLElement | null {
  return document.getElementById("sheet-root");
}
