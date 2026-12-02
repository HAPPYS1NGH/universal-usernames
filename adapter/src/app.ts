import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getAddress } from 'viem';
import { isAuthorizedBearer } from './bearer-token.js';

/** What Tradepit's `GET /api/ens/{username}` returns. */
interface TradepitUser {
  displayName: string | null;
  address: string;
  texts: Record<string, string>;
}

interface AppOptions {
  tradepitUrl: string;
  /** When set, every lookup must send `Authorization: Bearer <token>`. */
  token?: string;
  fetch?: typeof fetch;
}

export function createApp({ tradepitUrl, token, fetch = globalThis.fetch }: AppOptions): Hono {
  const app = new Hono();

  // Lets "Test username" in the Namespace App call this from the browser.
  app.use(cors({ origin: 'https://app.namespace.ninja', allowHeaders: ['Authorization'] }));

  app.get('/:username', async (c) => {
    if (token && !isAuthorizedBearer(c.req.header('Authorization'), token)) {
      return c.body(null, 401);
    }

    const username = c.req.param('username');
    // 3 s keeps a slow Tradepit inside Namespace's 5 s limit.
    const response = await fetch(`${tradepitUrl}/api/ens/${encodeURIComponent(username)}`, {
      signal: AbortSignal.timeout(3_000),
    });
    // Tradepit answers 400 for labels that can't be a Tradepit username: no such user either.
    if (response.status === 404 || response.status === 400) {
      return c.body(null, 404);
    }
    if (!response.ok) throw new Error(`Tradepit answered ${response.status}`);
    const user = (await response.json()) as TradepitUser;

    const texts: Record<string, string> = { ...user.texts };
    if (user.displayName) texts.name = texts.alias = user.displayName;

    const address = getAddress(user.address);
    return c.json({ version: 1, username, texts, addresses: { '2147483648': address, '60': address } });
  });

  // Any status but 200 or 404 tells Namespace the lookup failed, not that the user is missing.
  app.onError((error, c) => {
    console.error('Lookup failed', error);
    return c.body(null, 500);
  });

  return app;
}
