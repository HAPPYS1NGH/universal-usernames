"use client";

import { useEffect, useState, type ReactNode } from "react";
import { formatWeiAsEth } from "@/lib/money";
import { AnimatedNumber } from "./animated-number";
import { CopyText } from "./copy-text";
import { ArrowUpRightIcon } from "./icons";

const POLL_INTERVAL_MS = 10_000;

type BalanceState = {
  wei: bigint | null;
  checkedAt: number | null;
  failed: boolean;
  lastDeposit: { wei: bigint; at: number } | null;
};

const INITIAL_BALANCE: BalanceState = { wei: null, checkedAt: null, failed: false, lastDeposit: null };

function nextBalance(previous: BalanceState, wei: bigint): BalanceState {
  const increased = previous.wei !== null && wei > previous.wei;
  return {
    wei,
    checkedAt: Date.now(),
    failed: false,
    lastDeposit: increased ? { wei: wei - (previous.wei ?? 0n), at: Date.now() } : previous.lastDeposit,
  };
}

async function fetchBalanceWei(): Promise<bigint> {
  const response = await fetch("/api/wallet/balance", { cache: "no-store" });
  if (!response.ok) throw new Error(`Balance request failed with ${response.status}`);
  const body = (await response.json()) as { balanceWei: string };
  return BigInt(body.balanceWei);
}

type DepositCardProps = {
  address: string;
  // Shown above the hex address when the app has an ENS parent name.
  ensName: string | null;
  // Rendered on the server, so the QR encoder never ships to the browser.
  qr: ReactNode;
};

export function DepositCard({ address, ensName, qr }: DepositCardProps) {
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [checking, setChecking] = useState(true);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function check() {
      try {
        const wei = await fetchBalanceWei();
        if (!cancelled) setBalance((previous) => nextBalance(previous, wei));
      } catch {
        // The server logs the RPC error; here we keep the last balance and show
        // a retry notice instead.
        if (!cancelled) setBalance((previous) => ({ ...previous, failed: true, checkedAt: Date.now() }));
      }
      if (cancelled) return;
      setChecking(false);
      timer = setTimeout(() => {
        setChecking(true);
        void check();
      }, POLL_INTERVAL_MS);
    }

    void check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const secondsAgo = balance.checkedAt === null ? null : Math.max(0, Math.round((now - balance.checkedAt) / 1000));
  const recentDeposit = balance.lastDeposit && now - balance.lastDeposit.at < 60_000 ? balance.lastDeposit : null;

  const status = checking
    ? "Checking Ethereum…"
    : balance.failed
      ? "Couldn't reach Ethereum. Retrying…"
      : `Updated ${secondsAgo === 0 ? "just now" : `${secondsAgo}s ago`}`;

  // Receiving, after the Aave app's deposit sheet: the name first and big, the
  // address second, and each one copies when tapped. Without an ENS name the
  // address is the hero.
  return (
    <section aria-labelledby="deposit-heading" className="overflow-hidden rounded-card bg-surface shadow-card">
      <div className="flex flex-col items-center px-5 pt-5 pb-4 text-center">
        <h2 id="deposit-heading" className="text-[0.9375rem] font-medium text-muted">
          {ensName ? "Send ETH to" : "Send ETH on Ethereum to"}
        </h2>
        {ensName ? (
          <>
            <CopyText
              value={ensName}
              label={`Copy ${ensName}`}
              iconClassName="size-5"
              className="mt-1 px-1 text-[1.875rem] leading-tight font-[750] tracking-display"
            />
            <p className="mt-1 text-[0.875rem] font-medium text-muted">Works in any wallet that supports ENS.</p>
          </>
        ) : (
          <CopyText
            value={address}
            label="Copy address"
            className="mt-1.5 px-1 font-mono text-[1.0625rem] leading-snug font-semibold"
          >
            <span className="block max-w-[21ch] break-all">{address}</span>
          </CopyText>
        )}
        <div className="mt-4">{qr}</div>
        {ensName && (
          <div className="mt-3 flex items-center gap-1">
            <CopyText
              value={address}
              label="Copy address"
              className="px-1 font-mono text-[0.8125rem] leading-snug font-medium text-muted"
            >
              <span className="block max-w-[21ch] break-all">{address}</span>
            </CopyText>
            <EtherscanLink address={address} />
          </div>
        )}
        {!ensName && (
          <div className="mt-3">
            <EtherscanLink address={address} />
          </div>
        )}
      </div>

      <div
        key={recentDeposit?.at}
        className="flex items-center justify-between gap-4 border-t border-line px-5 py-3.5"
        style={recentDeposit ? { animation: "flash-up 1.6s ease-out" } : undefined}
      >
        <div className="min-w-0">
          <p className="text-[0.8125rem] font-medium text-muted">Onchain balance</p>
          <p className="text-[1.375rem] leading-tight font-bold tracking-title tabular-nums">
            {balance.wei === null ? "–" : <AnimatedNumber value={Number(formatWeiAsEth(balance.wei))} maxFractionDigits={6} />}
            <span className="ml-1.5 text-[0.9375rem] font-semibold text-muted">ETH</span>
          </p>
        </div>
        {recentDeposit ? (
          <p className="shrink-0 animate-[pop-in_320ms_var(--ease-ios)] rounded-full bg-up-soft px-3 py-1.5 text-[0.875rem] font-semibold text-up tabular-nums">
            +{formatWeiAsEth(recentDeposit.wei)} ETH
          </p>
        ) : (
          <p className="flex shrink-0 items-center gap-1.5 text-[0.8125rem] font-medium text-muted tabular-nums" aria-live="polite">
            <span className={`size-2 rounded-full ${balance.failed ? "bg-warn" : "animate-pulse bg-up-dot"}`} />
            {status}
          </p>
        )}
      </div>
      <div className="h-0.5">
        {!checking && (
          <div
            key={balance.checkedAt}
            className="h-full origin-left bg-accent/35"
            style={{ animation: `countdown ${POLL_INTERVAL_MS}ms linear forwards` }}
          />
        )}
      </div>
    </section>
  );
}

function EtherscanLink({ address }: { address: string }) {
  return (
    <a
      href={`https://etherscan.io/address/${address}`}
      target="_blank"
      rel="noreferrer"
      aria-label="View on Etherscan"
      title="View on Etherscan"
      className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-[background-color,color] duration-150 ease-out hover:bg-fill hover:text-ink"
    >
      <ArrowUpRightIcon className="size-4" />
    </a>
  );
}
