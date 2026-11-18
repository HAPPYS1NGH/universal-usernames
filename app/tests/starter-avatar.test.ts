import { describe, expect, it } from "vitest";
import { checkEmojiAvatar } from "@/lib/avatars/avatar-rules";
import { randomStarterAvatar, STARTER_AVATARS } from "@/lib/avatars/starter-avatar";

describe("starter avatars", () => {
  it.each(STARTER_AVATARS)("$emoji on $color passes the picker's allowlists", ({ emoji, color }) => {
    expect(checkEmojiAvatar(emoji, color).ok).toBe(true);
  });

  it("picks one of the starters", () => {
    expect(STARTER_AVATARS).toContainEqual(randomStarterAvatar());
  });
});
