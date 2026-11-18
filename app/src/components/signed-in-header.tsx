"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AvatarFace, type AvatarFaceData } from "./avatar-face";
import { PLAIN_ICON_BUTTON } from "./control-styles";
import { ChevronLeftIcon, ClockIcon } from "./icons";
import { TAB_PATHS } from "./nav-links";

type SignedInHeaderProps = {
  username: string;
  face: AvatarFaceData;
};

// On the tabs: you on the left (opens your profile), Activity on the right.
// Anywhere else, like a profile or Activity, a back button: inside the phone
// frame there is no browser back button.
export function SignedInHeader({ username, face }: SignedInHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  if (!TAB_PATHS.includes(pathname)) {
    return (
      <button
        type="button"
        aria-label="Back"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/trade"))}
        className={`${PLAIN_ICON_BUTTON} -ml-2.5`}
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
        <span className="min-w-0 truncate text-[1.0625rem] font-[650] tracking-title">@{username}</span>
      </Link>
      <Link href="/activity" aria-label="Activity" title="Activity" className={PLAIN_ICON_BUTTON}>
        <ClockIcon className="size-5" />
      </Link>
    </>
  );
}
