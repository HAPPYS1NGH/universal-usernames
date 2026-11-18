import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { getSessionUser } from "@/lib/auth/session";
import { getAvatarChoices } from "@/lib/avatars/avatar-store";
import { getDb } from "@/lib/db/connection";
import { getEthPrice } from "@/lib/market/eth-price";
import { getLeaderboard } from "@/lib/portfolio/portfolio-queries";

export const metadata: Metadata = { title: "Leaderboard" };

const REFRESH_MS = 15_000;

export default async function LeaderboardPage() {
  const user = await getSessionUser();
  const price = await getEthPrice();
  const db = getDb();
  const entries = getLeaderboard(db, price.cents);
  const avatars = getAvatarChoices(db, entries.map((entry) => entry.username));

  return (
    <div className="flex flex-col gap-4">
      <AutoRefresh intervalMs={REFRESH_MS} />
      <header className="px-1 pt-1">
        <h1 className="text-[1.75rem] leading-tight font-[750] tracking-display">Leaderboard</h1>
        <p className="mt-0.5 text-[0.9375rem] font-medium text-muted">Ranked by PnL, excluding transfers.</p>
      </header>
      <LeaderboardTable entries={entries} currentUsername={user?.username ?? null} avatars={avatars} />
    </div>
  );
}
