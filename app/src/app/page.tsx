import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth-panel";
import { getSessionUser } from "@/lib/auth/session";
import { ensParentName } from "@/lib/config";
import { formatUsd } from "@/lib/money";
import { STARTING_CASH_CENTS } from "@/lib/portfolio/pnl";

export default async function LandingPage() {
  if (await getSessionUser()) redirect("/trade");
  return (
    <AuthPanel
      startingCash={formatUsd(STARTING_CASH_CENTS, { wholeDollars: true })}
      ensParent={ensParentName()}
    />
  );
}
