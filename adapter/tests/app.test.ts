import { readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

const NAMESPACE_APP = 'https://app.namespace.ninja';

// Stands in for Tradepit's /api/ens/{username}. The address is lowercase on purpose.
const tradepitUsers: Record<string, unknown> = {
  nora: {
    name: 'nora',
    displayName: 'Nora Haddad',
    address: '0x350b413d1c43a70d23d46decaf22c8dcb067d374',
    texts: {
      description: 'Rank #4 on Tradepit · -0.4% PnL',
      url: 'https://tradepit.example/u/nora',
      avatar: 'https://tradepit.example/api/avatar/nora?v=1',
    },
  },
  'new-user': {
    name: 'new-user',
    displayName: null,
    address: '0x4A7Df1b947DDaeD752b90564c68CAe189F1B31da',
    texts: { description: 'Rank #9 on Tradepit', url: 'https://tradepit.example/u/new-user', avatar: 'https://tradepit.example/api/avatar/new-user' },
  },
};
const fakeTradepit: typeof fetch = async (input) => {
  const username = decodeURIComponent(new URL(String(input)).pathname.split('/').pop() ?? '');
  if (!/^[a-z0-9-]{3,20}$/.test(username)) return Response.json({ error: 'invalid_label' }, { status: 400 });
  const user = tradepitUsers[username];
  return user ? Response.json(user) : Response.json({ error: 'not_found' }, { status: 404 });
};

const schema = JSON.parse(readFileSync(new URL('../schema/profile-v1.schema.json', import.meta.url), 'utf8'));
const validateProfile = new Ajv2020({ allErrors: true }).compile(schema);

const app = createApp({ tradepitUrl: 'https://tradepit.example', fetch: fakeTradepit });

describe('Universal Usernames endpoint', () => {
  it('returns a schema v1 profile with display name, texts and checksummed addresses', async () => {
    const response = await app.request('/nora');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^application\/json(;|$)/);
    const body = await response.json();
    expect(validateProfile(body), JSON.stringify(validateProfile.errors)).toBe(true);
    expect(body).toEqual({
      version: 1,
      username: 'nora',
      texts: {
        name: 'Nora Haddad',
        alias: 'Nora Haddad',
        description: 'Rank #4 on Tradepit · -0.4% PnL',
        url: 'https://tradepit.example/u/nora',
        avatar: 'https://tradepit.example/api/avatar/nora?v=1',
      },
      addresses: {
        '2147483648': '0x350b413D1c43A70D23D46DeCAf22C8dcb067D374',
        '60': '0x350b413D1c43A70D23D46DeCAf22C8dcb067D374',
      },
    });
  });

  it('leaves out name and alias when the user has no display name', async () => {
    const body = await (await app.request('/new-user')).json();

    expect(validateProfile(body)).toBe(true);
    expect(body.texts).not.toHaveProperty('name');
    expect(body.texts).not.toHaveProperty('alias');
  });

  it('returns 404 for a username that does not exist', async () => {
    expect((await app.request('/nobody')).status).toBe(404);
  });

  it('returns 404 for a valid ENS label that Tradepit rejects as a username', async () => {
    expect((await app.request(`/${encodeURIComponent('café')}`)).status).toBe(404);
  });

  it.each(['/', '/nora/extra'])('returns 404 for the unknown path %s', async (path) => {
    expect((await app.request(path)).status).toBe(404);
  });

  it('returns 500, not 404, when Tradepit fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const down = createApp({
      tradepitUrl: 'https://tradepit.example',
      fetch: async () => new Response('', { status: 503 }),
    });

    expect((await down.request('/nora')).status).toBe(500);
  });

  it('lets the Namespace App test a username from the browser', async () => {
    const preflight = await app.request('/nora', {
      method: 'OPTIONS',
      headers: {
        Origin: NAMESPACE_APP,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization',
      },
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(NAMESPACE_APP);
    expect(preflight.headers.get('access-control-allow-headers')?.toLowerCase()).toContain('authorization');

    const lookup = await app.request('/nora', { headers: { Origin: NAMESPACE_APP } });
    expect(lookup.headers.get('access-control-allow-origin')).toBe(NAMESPACE_APP);
  });
});

describe('Universal Usernames endpoint with a bearer token', () => {
  const token = 'test-token-0b6f2d9e8c4a';
  const guarded = createApp({ tradepitUrl: 'https://tradepit.example', token, fetch: fakeTradepit });

  it('returns the profile when the token matches', async () => {
    const response = await guarded.request('/nora', { headers: { Authorization: `Bearer ${token}` } });

    expect(response.status).toBe(200);
    expect(validateProfile(await response.json())).toBe(true);
  });

  it.each([
    ['no header', undefined],
    ['a wrong token', 'Bearer wrong-token'],
    ['a token prefix', `Bearer ${token.slice(0, -1)}`],
    ['another scheme', `Basic ${token}`],
  ])('returns 401 for %s', async (_case, authorization) => {
    const headers: Record<string, string> = authorization ? { Authorization: authorization } : {};
    expect((await guarded.request('/nora', { headers })).status).toBe(401);
  });

  it('checks the token before revealing whether a username exists', async () => {
    const response = await guarded.request('/nobody', { headers: { Authorization: 'Bearer wrong-token' } });

    expect(response.status).toBe(401);
  });

  it('answers the CORS preflight without a token, as browsers send none', async () => {
    const preflight = await guarded.request('/nora', {
      method: 'OPTIONS',
      headers: { Origin: NAMESPACE_APP, 'Access-Control-Request-Method': 'GET' },
    });

    expect(preflight.status).toBe(204);
  });
});
