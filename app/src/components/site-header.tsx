import type { SessionUser } from "@/lib/auth/session";
import type { AvatarChoice } from "@/lib/avatars/avatar-store";
import { brandName } from "@/lib/config";
import { ensNameFor } from "@/lib/profiles/ens-name";
import { BrandMark } from "./brand-mark";
import { GuestNavLink, HomeLink } from "./nav-links";
import { SignedInHeader } from "./signed-in-header";
import { avatarFace } from "./user-avatar";

type SiteHeaderProps = {
  user: SessionUser | null;
  avatar: AvatarChoice | null;
};

// Top bar of the phone screen. Signed in, it shows who you are, like the Aave
// app's home: your avatar and name open your profile, and the line under the
// name is your ENS name when the app has one. Signed out, it shows the brand.
export function SiteHeader({ user, avatar }: SiteHeaderProps) {
  const brand = brandName();

  return (
    <header className="sticky top-0 z-20 bg-canvas/85 pt-[var(--inset-top)] backdrop-blur-lg">
      <div className="flex h-[4.25rem] items-center justify-between gap-4 px-5">
        {user ? (
          <SignedInHeader
            username={user.username}
            face={avatarFace(user.username, avatar)}
            subline={ensNameFor(user.username)}
            brand={brand}
            mark={<BrandMark className="size-3.5" />}
          />
        ) : (
          <>
            <HomeLink brand={brand} mark={<BrandMark />} />
            <GuestNavLink />
          </>
        )}
      </div>
    </header>
  );
}
