import { randomInt } from "node:crypto";
import type { EmojiAvatar } from "./avatar-rules";

// What a new account starts with, so nobody's first screen shows a bare
// initial. Hand-picked pairs, so the emoji always reads on its color. All come
// from the allowlists in emoji-catalog.ts (tests check that).
export const STARTER_AVATARS: readonly EmojiAvatar[] = [
  { emoji: "🦊", color: "#ff9f0a" },
  { emoji: "🐼", color: "#30d158" },
  { emoji: "🐨", color: "#5ac8fa" },
  { emoji: "🐯", color: "#1d3a6e" },
  { emoji: "🦁", color: "#ff6b22" },
  { emoji: "🐸", color: "#c5e063" },
  { emoji: "🐧", color: "#64d2ff" },
  { emoji: "🦄", color: "#bf5af2" },
  { emoji: "🐝", color: "#ffd60a" },
  { emoji: "🦋", color: "#5e5ce6" },
  { emoji: "🐻", color: "#e4c39a" },
  { emoji: "🐰", color: "#ff2d55" },
  { emoji: "🐶", color: "#007aff" },
  { emoji: "🐱", color: "#00c7be" },
  { emoji: "🌻", color: "#1c1c1e" },
  { emoji: "🌙", color: "#5e5ce6" },
];

export function randomStarterAvatar(): EmojiAvatar {
  return STARTER_AVATARS[randomInt(STARTER_AVATARS.length)];
}
