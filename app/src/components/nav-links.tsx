"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TradeIcon, TrophyIcon, WalletIcon } from "./icons";

const TABS = [
  { href: "/trade", label: "Trade", Icon: TradeIcon },
  { href: "/wallet", label: "Wallet", Icon: WalletIcon },
  { href: "/leaderboard", label: "Leaderboard", Icon: TrophyIcon },
];

export const TAB_PATHS = TABS.map((tab) => tab.href);

// Floating tab bar for signed-in users: a white pill docked above the home
// indicator. `fixed` pins it to the phone screen, which contains it (globals.css).
export function TabBar() {
  const pathname = usePathname();
  const activeIndex = TABS.findIndex((tab) => tab.href === pathname);

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-app px-5 pb-[calc(0.5rem_+_var(--inset-bottom))]"
    >
      <ul className="pointer-events-auto relative grid grid-cols-3 rounded-full bg-surface/95 p-1.5 shadow-dock backdrop-blur-lg">
        {/* One pill slides to the active tab. Hidden on pages outside the tabs, like profiles. */}
        <span
          aria-hidden
          className={`motion-slide pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/3)] rounded-full bg-fill-strong transition-[translate,opacity] duration-300 ease-ios ${
            activeIndex < 0 ? "opacity-0" : ""
          }`}
          style={{ translate: `${Math.max(activeIndex, 0) * 100}% 0` }}
        />
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.75rem] font-semibold tracking-[-0.005em] transition-[color,scale] duration-150 ease-ios active:scale-[0.96] ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="size-[1.375rem]" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Top-right link for signed-out visitors: the leaderboard, or back to sign-in
// when they are already on it.
export function GuestNavLink() {
  const onLeaderboard = usePathname() === "/leaderboard";
  return (
    <Link
      href={onLeaderboard ? "/" : "/leaderboard"}
      className="flex h-11 items-center rounded-full bg-surface px-4 text-[0.9375rem] font-[650] tracking-[-0.02em] shadow-raised transition-[scale] duration-150 ease-ios active:scale-[0.96]"
    >
      {onLeaderboard ? "Sign in" : "Leaderboard"}
    </Link>
  );
}

// Top-left brand for signed-out visitors.
export function HomeLink({ brand, mark }: { brand: string; mark: React.ReactNode }) {
  return (
    <Link
      href="/"
      className="-ml-1 flex items-center gap-2.5 rounded-full p-1 pr-3 text-[1.0625rem] font-[650] tracking-[-0.02em] transition-colors duration-150 ease-out hover:bg-fill"
    >
      {mark}
      {brand}
    </Link>
  );
}
