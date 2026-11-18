import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AvatarFace } from "@/components/avatar-face";
import { AvatarPicker } from "@/components/avatar-picker";
import { signOut } from "@/app/auth-actions";
import { ActionDock } from "@/components/action-dock";
import { CopyText } from "@/components/copy-text";
import { ArrowUpRightIcon, PencilIcon, SignOutIcon } from "@/components/icons";
import { pnlToneClass } from "@/components/pnl-tone";
import { SendSheet } from "@/components/send-form";
import { avatarFace, generatedAvatarFace } from "@/components/user-avatar";
import { getSessionUser } from "@/lib/auth/session";
import { validateUsername } from "@/lib/auth/username";
import { brandName } from "@/lib/config";
import { getDb } from "@/lib/db/connection";
import { getEthPrice } from "@/lib/market/eth-price";
import { formatPercent, formatUsd } from "@/lib/money";
import { getPortfolio } from "@/lib/portfolio/portfolio-queries";
import { ensNameFor } from "@/lib/profiles/ens-name";
import { getPublicProfile } from "@/lib/profiles/public-profile";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

// Public profile, laid out like the Aave app's: the avatar and name centered,
// the ENS name right under it, then the numbers in a white card. On your own
// profile the avatar opens the avatar picker and sign-out lives here; on
// someone else's, Send cash is the one action.
export default async function ProfilePage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  if (!validateUsername(username).ok) notFound();

  const price = await getEthPrice();
  const profile = getPublicProfile(getDb(), username, price.cents);
  if (!profile) notFound();
  const ensName = ensNameFor(profile.username);
  const viewer = await getSessionUser();
  const isYou = viewer?.username === profile.username;
  const viewerCash = viewer && !isYou ? getPortfolio(getDb(), viewer.id, price.cents)?.cashCents : undefined;
  const face = avatarFace(profile.username, profile.avatar);

  return (
    <div className="flex flex-col gap-4 pt-1">
      <header className="flex flex-col items-center text-center">
        {isYou ? (
          <AvatarPicker
            username={profile.username}
            current={face}
            generated={generatedAvatarFace(profile.username)}
          >
            <span className="relative block">
              <AvatarFace face={face} size="lg" />
              <span className="absolute -right-0.5 -bottom-0.5 grid size-8 place-items-center rounded-full bg-surface text-ink shadow-raised">
                <PencilIcon className="size-4" />
              </span>
            </span>
          </AvatarPicker>
        ) : (
          <AvatarFace face={face} size="lg" />
        )}
        <h1 className="mt-3 text-[1.625rem] leading-tight font-[750] tracking-display [overflow-wrap:anywhere]">
          {profile.displayName ?? `@${profile.username}`}
        </h1>
        {ensName ? (
          <CopyText
            value={ensName}
            label={`Copy ${ensName}`}
            className="mt-0.5 px-1 text-[1.0625rem] font-semibold text-accent-ink"
          />
        ) : (
          profile.displayName && <p className="mt-0.5 text-[1.0625rem] font-medium text-muted">@{profile.username}</p>
        )}
        <p className="mt-1 text-[0.875rem] font-medium text-muted">Trader on {brandName()}</p>
      </header>

      <section aria-labelledby="profile-value-label" className="rounded-card bg-surface shadow-card">
        <div className="px-5 pt-5 pb-4 text-center">
          <p id="profile-value-label" className="text-[0.9375rem] font-medium text-muted">
            Portfolio value
          </p>
          <p className="mt-1 text-[2.25rem] leading-tight font-bold tracking-[-0.03em] tabular-nums">
            {formatUsd(profile.valueCents)}
          </p>
        </div>
        <dl className="grid grid-cols-[1fr_1px_1fr] items-center border-t border-line py-4">
          <div className="text-center">
            <dt className="text-[0.8125rem] font-medium text-muted">Rank</dt>
            <dd className="mt-0.5 text-[1.375rem] font-bold tabular-nums">
              #{profile.rank}
              <span className="text-[0.9375rem] font-semibold text-muted"> of {profile.traderCount}</span>
            </dd>
          </div>
          <div aria-hidden className="h-10 bg-line" />
          <div className="text-center">
            <dt className="text-[0.8125rem] font-medium text-muted">PnL, excluding transfers</dt>
            <dd className={`mt-0.5 text-[1.375rem] font-bold tabular-nums ${pnlToneClass(profile.pnlPercent)}`}>
              {formatPercent(profile.pnlPercent)}
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-label="Wallet address"
        className="flex min-h-16 items-center gap-3 rounded-card bg-surface py-2.5 pr-2.5 pl-5 shadow-card"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[0.8125rem] font-medium text-muted">Wallet address</p>
          <CopyText value={profile.address} label="Copy wallet address" className="-ml-1 px-1 font-mono text-[1rem] font-semibold">
            {`${profile.address.slice(0, 6)}…${profile.address.slice(-4)}`}
          </CopyText>
        </div>
        <a
          href={`https://etherscan.io/address/${profile.address}`}
          target="_blank"
          rel="noreferrer"
          aria-label="View on Etherscan"
          title="View on Etherscan"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-fill text-ink transition-[background-color,scale] duration-150 ease-ios hover:bg-fill-strong active:scale-[0.96]"
        >
          <ArrowUpRightIcon className="size-5" />
        </a>
      </section>

      {isYou && (
        <form action={signOut}>
          <button
            type="submit"
            className="flex min-h-14 w-full items-center gap-3 rounded-card bg-surface px-5 text-left text-[1.0625rem] font-[650] tracking-title shadow-card transition-[background-color,scale] duration-150 ease-ios hover:bg-canvas active:scale-[0.98]"
          >
            <SignOutIcon className="size-5 text-muted" />
            Sign out
          </button>
        </form>
      )}

      {viewerCash !== undefined && (
        <ActionDock>
          <SendSheet cashCents={viewerCash} brand={brandName()} recipient={profile.username} />
        </ActionDock>
      )}
    </div>
  );
}
