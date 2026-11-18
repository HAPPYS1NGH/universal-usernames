import type { Metadata } from "next";
import { ActionDock } from "@/components/action-dock";
import { AddressQr } from "@/components/address-qr";
import { DepositCard } from "@/components/deposit-card";
import { SendSheet } from "@/components/send-form";
import { requireSessionUser } from "@/lib/auth/session";
import { brandName } from "@/lib/config";
import { getDb } from "@/lib/db/connection";
import { getEthPrice } from "@/lib/market/eth-price";
import { getPortfolio } from "@/lib/portfolio/portfolio-queries";
import { ensNameFor } from "@/lib/profiles/ens-name";
import { getWalletAddress } from "@/lib/wallet/embedded-wallet";

export const metadata: Metadata = { title: "Wallet" };

// Receiving fits on one screen, so a deposit lands on camera without
// scrolling. Sending is the one action, in thumb reach; history lives on
// /activity, behind the clock in the header.
export default async function WalletPage() {
  const user = await requireSessionUser();
  const db = getDb();
  const price = await getEthPrice();
  const portfolio = getPortfolio(db, user.id, price.cents);
  const address = getWalletAddress(db, user.id);
  if (!portfolio || !address) throw new Error(`Wallet missing for user ${user.id}`);

  return (
    <div className="flex flex-col gap-4 pt-1">
      <h1 className="sr-only">Wallet</h1>
      <DepositCard address={address} ensName={ensNameFor(user.username)} qr={<AddressQr address={address} />} />
      <ActionDock>
        <SendSheet cashCents={portfolio.cashCents} brand={brandName()} />
      </ActionDock>
    </div>
  );
}
