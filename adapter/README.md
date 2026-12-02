# Universal Usernames endpoint

The endpoint Namespace calls to resolve Tradepit usernames, so `happy` resolves as `happy.tradepit.eth`. It follows the [Universal Usernames guide](https://docs.namespace.ninja/developer-guide/guide/universal-usernames). The whole endpoint is one route in `src/app.ts`.

Namespace calls `GET {endpoint}/{username}`. This service fetches `GET $TRADEPIT_API_URL/api/ens/{username}` from the app in `../app` and returns a version 1 profile (`schema/profile-v1.schema.json`):

| Tradepit field | Profile field |
| --- | --- |
| `displayName` | `texts.name` and `texts.alias`, left out when `null` |
| `texts.*` (`description`, `url`, `avatar`) | `texts.*` |
| `address` | `addresses["2147483648"]` (every EVM chain) and `addresses["60"]` (Ethereum), checksummed |
| `404`, or `400` for a label that can't be a Tradepit username | `404` |
| any other error, or no answer within 3 s | `500`, never a false "no such user" |

CORS allows `https://app.namespace.ninja` and the `Authorization` header, so **Test username** in the Namespace App works from the browser.

## Run it locally

Start the app first (see the root README), then from the repository root:

```bash
cp adapter/.env.example adapter/.env
pnpm dev:adapter
curl -i http://localhost:8787/maya
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | Port the endpoint listens on |
| `TRADEPIT_API_URL` | none, required | Base URL of the app, e.g. `http://localhost:3000` |
| `ENDPOINT_TOKEN` | unset | When set, every request must send `Authorization: Bearer <ENDPOINT_TOKEN>`. Enter the same value as the bearer credential in the Namespace App |

## Test

```bash
pnpm --filter adapter test
pnpm --filter adapter typecheck
```
