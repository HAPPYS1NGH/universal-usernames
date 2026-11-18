// Class strings for the controls that repeat across screens, after the Aave
// app: pill buttons, pill fields and an iOS-style segmented control. Presses
// scale to 0.96; hovers only change color, so nothing shifts layout.

const PILL = "inline-flex items-center justify-center gap-2 rounded-full font-[650] tracking-[-0.02em]";

export const PRIMARY_BUTTON = `${PILL} h-[3.25rem] bg-accent px-6 text-[1.0625rem] text-white transition-[background-color,color,scale] duration-200 ease-out hover:bg-accent-hover active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-ink disabled:active:scale-100`;

// Same size as the primary, so the two can share a row.
export const QUIET_BUTTON = `${PILL} h-[3.25rem] bg-fill px-6 text-[1.0625rem] text-ink transition-[background-color,color,scale] duration-200 ease-out enabled:hover:bg-fill-strong active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-ink disabled:active:scale-100`;

// Just the icon, with a fill on hover: for header actions on the canvas.
export const PLAIN_ICON_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full text-ink transition-[background-color,scale] duration-150 ease-ios hover:bg-fill active:scale-[0.96]";

// The wrapper draws the focus ring, so the field reads as one control.
export const FIELD =
  "flex h-14 items-center gap-1 rounded-full bg-fill px-5 transition-colors duration-150 ease-out focus-within:bg-fill-strong has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink";

// 17px keeps iOS from zooming into the field on focus.
export const FIELD_INPUT =
  "h-full w-full min-w-0 bg-transparent text-[1.0625rem] font-semibold tracking-[-0.01em] outline-none focus-visible:outline-none";

export const FIELD_AFFIX = "text-[1.0625rem] font-semibold text-faint";

export const SEGMENT_TRACK = "relative grid grid-cols-2 rounded-full bg-fill p-1";

// One white thumb slides under the two options instead of each option
// drawing its own background, so switching reads as a single movement.
export function segmentThumbClasses(secondSelected: boolean): string {
  return `motion-slide pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-surface shadow-segment transition-transform duration-300 ease-ios ${
    secondSelected ? "translate-x-full" : "translate-x-0"
  }`;
}

export function segmentClasses(selected: boolean): string {
  return `relative h-11 rounded-full text-[0.9375rem] font-semibold transition-colors duration-150 ease-out focus-visible:-outline-offset-2 ${
    selected ? "text-ink" : "text-muted hover:text-ink"
  }`;
}
