"use client";

import { useEffect, useState, type ReactNode } from "react";
import { formatWeiAsEth } from "@/lib/money";
import { AnimatedNumber } from "./animated-number";
import { CopyText } from "./copy-text";

const POLL_INTERVAL_MS = 10_000;
const DEPOSIT_PILL_MS = 60_000;

type Deposit = { wei: bigint; at: number };

async function fetchBalanceWei(): Promise<bigint> {
  const response = await fetch("/api/wallet/balance", { cache: "no-store" });
  if (!response.ok) throw new Error(`Balance request failed with ${response.status}`);
  const body = (await response.json()) as { balanceWei: string };
  return BigInt(body.balanceWei);
}

type DepositCardProps = {
  address: string;
  // The user's ENS name, or null when the app has no ENS parent name.
  ensName: string | null;
  // Rendered on the server, so the QR encoder never ships to the browser.
  qr: ReactNode;
};

// Your address: the ENS name when there is one, else the hex address, with
// the QR and the onchain balance. The balance polls quietly; a deposit rolls
// the number and shows what arrived.
export function DepositCard({ address, ensName, qr }: DepositCardProps) {
  const [wei, setWei] = useState<bigint | null>(null);
  const [failed, setFailed] = useState(false);
  const [deposit, setDeposit] = useState<Deposit | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last: bigint | null = null;

    async function check() {
      try {
        const next = await fetchBalanceWei();
        if (cancelled) return;
        if (last !== null && next > last) setDeposit({ wei: next - last, at: Date.now() });
        last = next;
        setWei(next);
        setFailed(false);
      } catch {
        // The server logs the RPC error; keep the last balance and try again.
        if (!cancelled) setFailed(true);
      }
      if (!cancelled) timer = setTimeout(check, POLL_INTERVAL_MS);
    }

    void check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!deposit) return;
    const timer = setTimeout(() => setDeposit(null), DEPOSIT_PILL_MS);
    return () => clearTimeout(timer);
  }, [deposit]);

  return (
    <section aria-labelledby="deposit-heading" className="overflow-hidden rounded-card bg-surface shadow-card">
      <div className="flex flex-col items-center px-5 pt-5 pb-5 text-center">
        <h2 id="deposit-heading" className="text-[0.9375rem] font-medium text-muted">
          Your address
        </h2>
        {ensName ? (
          <CopyText
            value={ensName}
            label={`Copy ${ensName}`}
            iconClassName="size-5"
            className="mt-1 px-1 text-[1.75rem] leading-tight font-[750] tracking-display"
          />
        ) : (
          <CopyText
            value={address}
            label="Copy address"
            className="mt-1.5 px-1 font-mono text-[1.0625rem] leading-snug font-semibold"
          >
            <span className="block max-w-[21ch] break-all">{address}</span>
          </CopyText>
        )}
        <div className="mt-5">{qr}</div>
        {ensName && (
          <CopyText
            value={address}
            label="Copy hex address"
            className="mt-4 px-1 font-mono text-[0.8125rem] leading-snug font-medium text-muted"
          >
            <span className="block max-w-[21ch] break-all">{address}</span>
          </CopyText>
        )}
      </div>

      <div
        key={deposit?.at}
        className="flex min-h-16 items-center justify-between gap-4 border-t border-line px-5 py-3"
        style={deposit ? { animation: "flash-up 1.6s ease-out" } : undefined}
      >
        <p className="text-[0.9375rem] font-medium text-muted">{failed && wei === null ? "Balance unavailable" : "Balance"}</p>
        <div className="flex items-center gap-2.5">
          {deposit && (
            <span className="animate-[pop-in_320ms_var(--ease-ios)] rounded-full bg-up-soft px-2.5 py-1 text-[0.8125rem] font-semibold text-up tabular-nums">
              +{formatWeiAsEth(deposit.wei)}
            </span>
          )}
          <p className="text-[1.0625rem] font-semibold tabular-nums">
            {wei === null ? "–" : <AnimatedNumber value={Number(formatWeiAsEth(wei))} maxFractionDigits={6} />} ETH
          </p>
        </div>
      </div>
    </section>
  );
}
