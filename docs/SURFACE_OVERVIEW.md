# Whale Watcher — Surface Overview

Whale Watcher is a read-only, single-wallet investigation lens. It is one of the surfaces in the WalletWall analytics suite. Sibling surfaces include [Stable Seer](https://github.com/Wallet-Wall/walletwall-stable-seer), [Coinstellation](https://github.com/Wallet-Wall/walletwall-coinstellation), and [Holder Wall](https://github.com/Wallet-Wall/walletwall-holder-wall).

This repository is a public-safe conceptual demonstration of that search-and-inspect workflow, not the complete production application — see the disclosures in `README.md` and `PUBLIC_SAFE_SCOPE.md`.

---

## What Whale Watcher Shows

- **A search box** for a `0x` wallet address or an ENS-style name, with basic client-side format validation
- **A small set of example wallets** ("try a demo wallet" chips) — illustrative, not a monitored or ranked list
- **Per-wallet evidence**, once a fixture-backed address/ENS name is submitted: balance, 7-day activity count, 7-day moved volume, largest transfer, counterparty count, accumulation/distribution/dormant trend, a demo quantum-exposure flag, and the fixture's "as of" snapshot date
- **12-week activity cadence** rendered as a compact bar chart for the searched wallet
- **An honest "no fixture data" state** for any well-formed address/ENS name outside the demo's small fixture set
- **A conceptual (text-only) mention** of how a real Whale Watcher session can hand off into Coinstellation or Holder Wall — no real cross-app navigation is implemented here

## What Whale Watcher Does Not Do

- No live wallet data or live lookups — only a small, documented fixture set resolves
- No ranked "watched wallet" list and no whale/exchange/institution/protocol entity-type taxonomy (that pattern belongs to Holder Wall)
- No claim that WalletWall publicly monitors or endorses any fixed list of wallets
- No wallet connection
- No transactions or swaps
- No vault write flows or custody claims
- No paid Dune execution
- No scoring engine, signal heuristics, or Dune queries (these live in the private app)

## Design Intent

Surfaces a single-wallet investigation workflow so a reader can search one address and assess its balance, cadence, and exposure at a glance — mirroring the shape of the real Whale Watcher tool without any of its live data pipeline. In the full product, these signals feed vault-readiness decisions — but that upstream scoring logic and its data pipeline are **not present here**. This repo is the interface and a synthetic fixture only.

---

## How the Surfaces Relate

All WalletWall surfaces are read-only lenses on the same underlying subject: the safety and exposure profile of stablecoins and the wallets that hold them.

- **Whale Watcher** (this repo) examines large wallets: movement, cadence, counterparties, and exposure.
- **Stable Seer** examines the stablecoin itself: peg health, liquidity, and pool structure.
- **Coinstellation** examines a wallet's relationships: who it transacts with and how value flows.
- **Holder Wall** examines holder distribution: concentration, entity type, and holding behavior.

Write flows, vault decisions, signing, scoring engines, and execution are intentionally out of scope for all public surface repositories.
