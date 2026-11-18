"use client";

import { useState } from "react";
import type { TradeSide } from "@/lib/trading/execute-trade";
import { ActionDock } from "./action-dock";
import { BottomSheet } from "./bottom-sheet";
import { PRIMARY_BUTTON, QUIET_BUTTON } from "./control-styles";
import { SheetHeader } from "./sheet-parts";
import { TradePanel } from "./trade-panel";

type TradeActionsProps = {
  cashCents: number;
  ethGwei: number;
  priceCents: number;
};

// The Trade screen's Sell and Buy buttons, pinned above the tab bar, and the
// sheet they open with that side preselected. This lives in the page, so the
// open sheet and its form survive the page's periodic router.refresh().
export function TradeActions({ cashCents, ethGwei, priceCents }: TradeActionsProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<TradeSide>("buy");
  // A new key per opening remounts the form: empty amount, no old message.
  const [opening, setOpening] = useState(0);
  const hasEth = ethGwei > 0;

  function openSheet(next: TradeSide) {
    setSide(next);
    setOpening((count) => count + 1);
    setOpen(true);
  }

  return (
    <>
      <ActionDock>
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={!hasEth}
          onClick={() => openSheet("sell")}
          className={`${QUIET_BUTTON} flex-1 basis-0`}
        >
          Sell
        </button>
        {/* The longer first-buy label needs more of the row than Sell. */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => openSheet("buy")}
          className={`${PRIMARY_BUTTON} basis-0 ${hasEth ? "flex-1" : "flex-[2]"}`}
        >
          {hasEth ? "Buy ETH" : "Buy your first ETH"}
        </button>
      </ActionDock>

      <BottomSheet open={open} onClose={() => setOpen(false)} label="Trade ETH">
        <SheetHeader title="Trade ETH" onClose={() => setOpen(false)} />
        <TradePanel
          key={opening}
          cashCents={cashCents}
          ethGwei={ethGwei}
          priceCents={priceCents}
          initialSide={side}
          onSuccess={() => setOpen(false)}
        />
      </BottomSheet>
    </>
  );
}
