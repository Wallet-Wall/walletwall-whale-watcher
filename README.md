# Whale Watcher

> [!NOTE]
> **Supported public demonstration · lightweight maintenance.** This repository is a fixture-only reference implementation of Whale Watcher for developers, researchers and potential integration partners. It does not reproduce the complete production implementation. Whale Watcher remains an active WalletWall Intelligence capability; only its standalone entry page was retired (`/whale-watcher` and `whales.walletwall.org` redirect to Quantum Intelligence). For current status, see [What you can use today](https://docs.walletwall.org/concepts/product-status).

Whale Watcher is a read-only, single-wallet investigation lens. Enter a wallet address or ENS name and inspect that one wallet's balance, 7-day activity, largest transfer, counterparties, accumulation/distribution trend, and a 12-week activity cadence — all from a single focused surface.

This is a public-safe **conceptual demonstration**, part of the WalletWall org's public research/demonstration surface. It is not the complete WalletWall production application, and it does not contain WalletWall's live provider pipeline. It runs entirely on a small, documented set of fixture wallets (see `docs/DATA_FIXTURES.md`); any other address or ENS name honestly reports that this demo has no data for it, rather than fabricating a result. Public demo behavior and WalletWall's production behavior are separate unless explicitly documented.

Whale Watcher remains a WalletWall Intelligence product: in the hosted [WalletWall](https://walletwall.org) application, its single-wallet activity view opens from a wallet page.

## Official WalletWall links

- Home: https://walletwall.org/
- Docs: https://docs.walletwall.org/
- Whale Watcher documentation: https://docs.walletwall.org/features/whale-watcher

> **No wallet connection required.** Whale Watcher never asks for private keys, seed phrases, or transaction signatures. All data is read-only from static fixture data unless wired by the user to their own read-only source.

## How the demo works

1. Type a wallet address (`0x` + 40 hex characters) or an ENS-style name (`name.eth`) into the search box, or click one of the example chips.
2. If the input isn't shaped like an address or ENS name, the demo shows a validation message — no lookup is attempted.
3. If the input is well-formed but isn't one of this demo's fixture wallets, the demo shows an honest "no fixture data" state instead of inventing numbers.
4. If the input matches a fixture wallet, the demo renders that wallet's evidence: balance, 7-day activity, 7-day volume, largest transfer, counterparty count, accumulation/distribution trend, a demo quantum-exposure flag, and a 12-week activity cadence chart, plus the fixture's "as of" snapshot date.

There is no ranked list of watched wallets and no entity-type (whale/exchange/institution/protocol) taxonomy here — that leaderboard pattern belonged to WalletWall's separate Holder Wall surface (now retired), not Whale Watcher.

## Disclaimers

- **Demo data only.** All values are synthetic fixture data, keyed to a small set of demo addresses documented in `docs/DATA_FIXTURES.md`.
- **Honest "not found" state.** Any address or ENS name outside the fixture set reports no data — it never falls back to fabricated numbers.
- **No wallet connection.** This surface never connects to a wallet provider.
- **No custody.** No funds are held, managed, or accessed.
- **No signing.** No transaction construction or signing of any kind.
- **No transactions.** No on-chain write operations.
- **No paid Dune execution.** No live Dune query paths or paid analytics execution.
- **No scoring engine.** No signal heuristics, scoring weights, or Dune queries — those live in the private WalletWall app.
- **Not financial advice.** Nothing in this surface constitutes financial advice.
- **Not production quantum protection.** No quantum-resistant vault claims.
- **Not the complete product.** This repo demonstrates the Whale Watcher concept only; it is not a substitute for the production WalletWall application.

## Tech Stack

- React 18 + Vite 6
- Static fixture data (no live API dependencies, no backend)
- Vitest + Testing Library for tests

## Local Development

```bash
npm install
npm run dev
```

This starts the Vite dev server at `http://localhost:5173`. The app runs entirely on static fixture data — no API keys or environment variables required.

## Commands

```bash
npm run dev             # Vite dev server
npm run build           # Production build
npm run test            # Run test suite
npm run security:audit  # npm audit at moderate severity
npm run check           # test + build + audit
```

## Replacing Fixture Data

Whale Watcher ships with synthetic demo data in `src/data/whale-watcher.fixture.json`. To wire your own read-only data:

1. Replace the fixture file contents with your data, matching the schema in `docs/DATA_FIXTURES.md`.
2. Ensure your data source is read-only — no write access, no private keys.
3. If connecting to a live API, build a server-side proxy that holds credentials outside this repository. Never commit API keys, Dune query IDs, or scoring logic here.

See `docs/DATA_FIXTURES.md` for the full fixture schema and `docs/PUBLIC_SAFE_SCOPE.md` for what is intentionally out of scope.

## Contributing

This repository receives lightweight maintenance. See [CONTRIBUTING.md](CONTRIBUTING.md) for the contributions that fit.

## Security

See [SECURITY.md](SECURITY.md). To raise a security concern, follow the [WalletWall organization security policy](https://github.com/Wallet-Wall/.github/blob/main/SECURITY.md).

## Data Attribution

All fixture data is synthetic and for demonstration purposes only.
