// Sets the display name a user's ENS name shows, such as "Happy" for
// happy.tradepit.eth. Pass an empty name to clear it.
//
// Usage: pnpm user:display-name <username> <display name>

import { setDisplayName } from "@/lib/accounts/accounts";
import { databasePath } from "@/lib/config";
import { openDatabase } from "@/lib/db/connection";

const DISPLAY_NAME_MAX_LENGTH = 64;

const [username, displayName, ...rest] = process.argv.slice(2);
if (!username || displayName === undefined || rest.length > 0) {
  console.error('Usage: pnpm user:display-name <username> "<display name>"');
  process.exit(1);
}
if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
  console.error(`Use at most ${DISPLAY_NAME_MAX_LENGTH} characters.`);
  process.exit(1);
}

const db = openDatabase(databasePath());
const updated = setDisplayName(db, username, displayName);
db.close();
if (!updated) {
  console.error(`No user @${username}`);
  process.exit(1);
}
console.log(displayName.trim() ? `@${username} is now "${displayName.trim()}"` : `Cleared @${username}'s display name`);
