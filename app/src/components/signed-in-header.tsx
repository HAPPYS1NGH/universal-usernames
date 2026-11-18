"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AvatarFace, type AvatarFaceData } from "./avatar-face";
import { ICON_BUTTON } from "./control-styles";
import { ChevronLeftIcon, ClockIcon } from "./icons";
import { TAB_PATHS } from "./nav-links";

type SignedInHeaderProps = {
  username: string;
  face: AvatarFaceData;
  // ENS name, or null when the app has no ENS parent name.
  subline: string | null;
  brand: string;
  mark: ReactNode;
};

// On the tabs: you on the left (opens your profile), Activity on the right.
// Anywhere else, like a profile or Activity, a back button: inside the phone
// frame there is no browser back button.
export function SignedInHeader({ username, face, subline, brand, mark }: SignedInHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  if (!TAB_PATHS.includes(pathname)) {
    return (
      <button
        type="button"
        aria-label="Back"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/trade"))}
        className={`${ICON_BUTTON} hover:text-muted`}
      >
        <ChevronLeftIcon className="size-5" />
      </button>
    );
  }

  return (
    <>
      <Link
        href={`/u/${username}`}
        className="-ml-1 flex min-w-0 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 transition-[background-color,scale] duration-150 ease-ios hover:bg-fill active:scale-[0.98]"
      >
        <AvatarFace face={face} />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[1.0625rem] font-[650] tracking-title">@{username}</span>
          {subline ? (
            <span className="block truncate text-[0.8125rem] font-semibold text-accent-ink">{subline}</span>
          ) : (
            <span className="flex items-center gap-1 text-[0.8125rem] font-medium text-muted">
              {mark}
              {brand}
            </span>
          )}
        </span>
      </Link>
      <Link href="/activity" aria-label="Activity" title="Activity" className={`${ICON_BUTTON} hover:text-muted`}>
        <ClockIcon className="size-5" />
      </Link>
    </>
  );
}
