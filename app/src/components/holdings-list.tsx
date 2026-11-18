import type { ReactNode } from "react";
import type { EthPrice } from "@/lib/market/eth-price";
import { formatEth } from "@/lib/money";
import type { Portfolio } from "@/lib/portfolio/portfolio-queries";
import { AnimatedUsd } from "./animated-number";
import { EthIcon } from "./icons";

type Holding = {
  name: string;
  icon: ReactNode;
  amount: ReactNode;
  valueCents: number;
  detail: ReactNode;
};

// One flat list, like the Aave app's asset rows. The Ethereum row carries the
// live price, so the screen needs no separate price heading.
export function HoldingsList({ portfolio, price }: { portfolio: Portfolio; price: EthPrice }) {
  const live = price.source === "live";
  const holdings: Holding[] = [
    {
      name: "Ethereum",
      icon: <EthIcon className="size-6" />,
      amount: `${formatEth(portfolio.ethGwei)} ETH`,
      valueCents: portfolio.valueCents - portfolio.cashCents,
      detail: (
        <>
          <span aria-hidden className={`size-2 rounded-full ${live ? "animate-pulse bg-up-dot" : "bg-warn"}`} />
          <span className="sr-only">{live ? "Live price" : "Price feed delayed"}, 1 ETH is</span>
          <AnimatedUsd cents={price.cents} />
        </>
      ),
    },
    {
      name: "Cash",
      icon: <span className="text-lg font-bold">$</span>,
      amount: "USD",
      valueCents: portfolio.cashCents,
      detail: null,
    },
  ];

  return (
    <section aria-labelledby="holdings-heading">
      <h2 id="holdings-heading" className="mb-2.5 px-1 text-[1.0625rem] font-[650] tracking-title">
        Holdings
      </h2>
      <ul className="overflow-hidden rounded-card bg-surface shadow-card">
        {holdings.map((holding) => (
          <li
            key={holding.name}
            className="relative flex min-h-16 items-center gap-3 px-4 py-2.5 before:absolute before:top-0 before:right-0 before:left-[4.25rem] before:h-px before:bg-line first:before:hidden"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fill">{holding.icon}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[1.0625rem] font-semibold tracking-[-0.02em]">{holding.name}</p>
              <p className="text-[0.8125rem] font-medium text-muted tabular-nums">{holding.amount}</p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-[1.0625rem] font-semibold tabular-nums">
                <AnimatedUsd cents={holding.valueCents} />
              </p>
              {holding.detail && (
                <p className="flex items-center gap-1.5 text-[0.8125rem] font-medium text-muted tabular-nums">
                  {holding.detail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
