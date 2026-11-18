import type { Metadata } from "next";
import { ActivityList } from "@/components/activity-list";
import { requireSessionUser } from "@/lib/auth/session";
import { getRecentActivity } from "@/lib/activity/activity";
import { getAvatarChoices } from "@/lib/avatars/avatar-store";
import { getDb } from "@/lib/db/connection";

export const metadata: Metadata = { title: "Activity" };

// Your trades and transfers, opened from the clock in the header.
export default async function ActivityPage() {
  const user = await requireSessionUser();
  const db = getDb();
  const activity = getRecentActivity(db, user.id);
  const counterparties = activity.flatMap((entry) => (entry.kind === "trade" ? [] : [entry.counterparty]));

  return (
    <div className="flex flex-col gap-4 pt-1">
      <h1 className="px-1 text-[1.75rem] leading-tight font-[750] tracking-display">Activity</h1>
      <ActivityList entries={activity} avatars={getAvatarChoices(db, counterparties)} />
    </div>
  );
}
