import { serve } from '@hono/node-server';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 8787);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`PORT must be a positive integer, got "${process.env.PORT}"`);
}

const tradepitUrl = process.env.TRADEPIT_API_URL?.replace(/\/+$/, '');
if (!tradepitUrl) throw new Error('TRADEPIT_API_URL is required, e.g. http://localhost:3000');

const token = process.env.ENDPOINT_TOKEN || undefined;
const app = createApp({ tradepitUrl, token });

serve({ fetch: app.fetch, port }, (info) => {
  const auth = token ? 'bearer token required' : 'no bearer token';
  console.log(`Universal Usernames endpoint on http://localhost:${info.port} (${auth}), backed by ${tradepitUrl}`);
});
