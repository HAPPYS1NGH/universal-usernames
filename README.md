# Universal usernames with Namespace: after

Tradepit, a demo app whose usernames resolve on ENS through [Namespace Universal Usernames](https://docs.namespace.ninja/developer-guide/guide/universal-usernames).

| Branch | What it has |
| --- | --- |
| `namespace-before` | The app on its own. Usernames are sealed in its database |
| `namespace-after` | The same app, plus an ENS profile route and the endpoint Namespace calls, so `happy` resolves as `happy.tradepit.eth` |

Compare the two with `git diff namespace-before namespace-after`. Neither branch has a gateway, resolver or contract: Namespace runs those.

## The app

Tradepit is a small paper-trading app. You sign up with a username and get $10,000 of demo cash to trade ETH/USD at the live Coinbase price. Every account also gets an embedded wallet: a real Ethereum mainnet address whose private key the server generates and stores encrypted.

## Avatars

Tap your avatar in the top bar to change it. Pick an emoji on a colored circle, or upload a photo. Until you do, you get a generated avatar: your initial on a gradient derived from your username.

Uploads stay in the app. Before uploading, the browser crops the photo to a 512×512 JPEG, which also strips EXIF data like GPS location. The server reads the format and size from the file's bytes and accepts JPEG, PNG, WebP or GIF, up to 512 KB and 64 to 2048 pixels a side. Photos are stored in the SQLite database, on the same volume as everything else, and `/api/avatar/<username>` serves them to the app's pages. Emoji and generated avatars are drawn in the page itself.

## The problem: sealed usernames

Inside the app you can send cash to `@happy`. Outside it, the name means nothing. MetaMask can't send to "happy", so to deposit ETH you copy a 42-character hex address from the wallet page. The username lives in one app's database, and nothing else can read it.

## Prerequisites

- Node.js 22.18 or newer, the `engines` range in `package.json`
- pnpm through Corepack, which ships with Node. Run `corepack enable` once, because the root scripts call `pnpm` directly.
- OpenSSL, to generate the encryption key

## Setup

```sh
corepack enable
pnpm install
cp app/.env.example app/.env
openssl rand -hex 32   # paste the output into WALLET_ENCRYPTION_KEY in app/.env
pnpm db:seed           # creates the SQLite database and 7 demo traders
pnpm dev               # http://localhost:3000
```

The database is created on first use at `app/data/app.db`. It holds encrypted wallet keys, so it stays out of git, and so does `app/.env`. If you lose `WALLET_ENCRYPTION_KEY`, you lose access to any ETH sent to the embedded wallets.

| Variable | Default | Purpose |
| --- | --- | --- |
| `BRAND_NAME` | `Tradepit` | App name shown in the UI |
| `DATABASE_PATH` | `./data/app.db` | SQLite file, relative to `app/` |
| `WALLET_ENCRYPTION_KEY` | none, required | 32-byte hex key for AES-256-GCM encryption of wallet keys |
| `RPC_URL` | `https://ethereum-rpc.publicnode.com` | Ethereum mainnet RPC for deposit balances |
| `APP_URL` | `http://localhost:3000` | Public URL of the app |

## Demo script

1. Open `/` and create an account, for example `happy`.
2. Tap your avatar in the top bar and pick an emoji or a photo.
3. On **Trade**, buy $1,000 of ETH. Portfolio value and PnL update with the price.
4. Open **Leaderboard**. You're ranked by PnL, and transfers don't count toward it.
5. On **Wallet**, send $25 to `@nora`. It works because both usernames live in this app.
6. Still on **Wallet**, look at **Deposit ETH**. To fund this account from MetaMask you have to scan the QR code or copy the hex address. Send a small amount on mainnet and watch the onchain balance update; it refreshes every 10 seconds.

Step 6 is the problem the rest of this README solves.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the app in development mode |
| `pnpm db:seed` | Create demo traders. Existing ones keep their trades, but get their display name and avatar reset |
| `pnpm --filter app user:display-name <username> "<name>"` | Set a user's display name. An empty name clears it |
| `pnpm test` | Run the unit tests |
| `pnpm check` | Lint, typecheck and test |
| `pnpm --filter app build` | Production build (`output: "standalone"`) |
| `pnpm wallet:sweep <username> <toAddress> [--yes]` | Send a user's whole embedded-wallet balance on mainnet to `toAddress`. Prints a dry run unless you pass `--yes` |

`wallet:sweep` decrypts a real private key and moves real mainnet ETH: run the dry run first and check the destination address.

## Run it in production

`app/Dockerfile` packages the standalone server. Any Docker host that serves HTTPS works, Fly.io for example. Build from the repository root:

```sh
docker build -f app/Dockerfile -t tradepit-app .
docker run -d --name tradepit -p 3000:3000 -v tradepit-data:/data \
  -e WALLET_ENCRYPTION_KEY=<64 hex characters> \
  -e APP_URL=https://tradepit.example.com \
  tradepit-app
docker exec tradepit node scripts/seed.cjs   # optional: the demo traders
```

| Variable | In production |
| --- | --- |
| `WALLET_ENCRYPTION_KEY` | Required. Back it up: without it, ETH sent to the embedded wallets is lost |
| `DATABASE_PATH` | The image sets `/data/app.db`. It must be an absolute path on a persistent volume |
| `APP_URL` | The app's public HTTPS URL |
| `RPC_URL` | Optional. Your own mainnet RPC |
| `BRAND_NAME` | Optional. Defaults to `Tradepit` |

Why absolute: `server.js` switches to its own folder when it starts, so a relative path quietly creates a new, empty database inside the container. That's also why `app/.env` can't go to `--env-file` as is: its `DATABASE_PATH` is relative.

The container runs as the `node` user (uid 1000), and the volume must be writable by it. The image has no tsx. The seed script is bundled as `scripts/seed.cjs` instead: run it inside the app container, like the `docker exec` line above.

## Universal usernames through Namespace

Two pieces turn `happy` into `happy.tradepit.eth`. Namespace runs the CCIP-Read gateway and the resolver; this repo only answers lookups.

1. **The app publishes ENS records.** `GET /api/ens/{label}` returns the wallet address, the display name and a few text records. It's public, read-only and returns only what ENS will make public anyway.
2. **The adapter turns them into a Namespace profile.** `adapter/` serves `GET /{username}` in the [Universal Usernames](https://docs.namespace.ninja/developer-guide/guide/universal-usernames) profile format. See [`adapter/README.md`](adapter/README.md).

```sh
curl -s http://localhost:3000/api/ens/maya
```

```json
{
  "name": "maya",
  "displayName": "Maya Okafor",
  "address": "0xC4E135d0B6F041DFB342cf94E0C4123f7304cb5e",
  "texts": {
    "description": "Rank #1 on Tradepit · +25.6% PnL",
    "url": "http://localhost:3000/u/maya",
    "avatar": "http://localhost:3000/api/avatar/maya?v=1793773208716"
  }
}
```

| Response | When |
| --- | --- |
| `200` with the body above, `Cache-Control: public, max-age=30` | The username exists |
| `404 {"error":"not_found"}` | Valid label, no such user |
| `400 {"error":"invalid_label"}` | The label breaks the username rules (3 to 20 characters, `a-z`, `0-9`, single inner hyphens, not reserved) |

### Connect it to Namespace

1. Run the app and the adapter on public HTTPS URLs. Set `APP_URL` to the app's URL, and `TRADEPIT_API_URL` in `adapter/.env` to the same URL.
2. In the [Namespace App](https://app.namespace.ninja/universal-usernames), pick your parent name (for example `tradepit.eth`) and set the endpoint URL to the adapter's URL. Add a bearer token if you set `ENDPOINT_TOKEN`.
3. Use **Test username** with a seeded trader such as `maya`.
4. Set `ENS_PARENT_NAME=tradepit.eth` in `app/.env` and restart the app.

### What changes in the UI

With `ENS_PARENT_NAME` set:

- Sign-up shows the name forming as you type, `@happy.tradepit.eth`.
- **Wallet → Your address** leads with `happy.tradepit.eth` and shows the hex address under the QR code.
- Profile pages show the ENS name under the display name.

Now MetaMask can send to `happy.tradepit.eth` instead of a 42-character address.

| Variable | Default | Purpose |
| --- | --- | --- |
| `ENS_PARENT_NAME` | unset | Parent ENS name connected to Namespace. When unset, the UI looks like `namespace-before` |
