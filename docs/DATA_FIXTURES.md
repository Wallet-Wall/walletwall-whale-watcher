# Data Fixtures

Whale Watcher ships with synthetic, clearly labeled demo data located in `src/data/whale-watcher.fixture.json`. It is a **single-wallet lookup fixture**, keyed by address/ENS name — not a ranked list. All demo addresses are built from hex-safe filler words (`dead`, `beef`, `face`, `cafe`, `feed`) and must not be used for identity or attribution purposes. Only the addresses/ENS keys present in this file resolve to evidence; the app must never fabricate evidence for an address that isn't in the fixture.

## Fixture File

| File | Purpose |
|---|---|
| `whale-watcher.fixture.json` | A small set of example wallets plus a lookup table of per-wallet evidence (balance, activity, transfers, counterparties, trend, cadence, quantum flag) keyed by address/ENS name |

## Fixture Schema

```jsonc
{
  "_note": "DEMO DATA ONLY — synthetic single-wallet evidence fixture.",
  "as_of": "<ISO timestamp>",
  "network": "Ethereum (demo)",
  "examples": [
    { "address": "0xDEAD0000000000000000000000000000000BEEF1", "label": "Stablecoin exchange wallet (demo)" }
  ],
  "wallets": {
    "<lowercased 0x address or exact ENS-style key>": {
      "address": "0xDEAD0000000000000000000000000000000BEEF1",
      "label": "Stablecoin exchange wallet (demo)",
      "balance_usd": 7850000,
      "activity_7d": 96,
      "volume_7d_usd": 3520000,
      "largest_transfer_usd": 2100000,
      "counterparties": 41,
      "trend": "accumulating" | "distributing" | "dormant",
      "cadence_12w": [5, 8, 6, 9, 12, 14, 10, 11, 9, 13, 15, 16],
      "quantum_flag": "ok" | "watch" | "review",
      "as_of": "<ISO timestamp>"
    }
  }
}
```

- `examples` drives the "Try a demo wallet" chips shown before and after a search — a small, honestly-labeled set of illustrative wallets, not a monitored/ranked list.
- `wallets` is a lookup table. The app normalizes a submitted `0x` address to lowercase before looking it up; ENS-style keys are matched as typed. Any query that doesn't resolve to a key here renders the "no fixture data" state.
- `quantum_flag` is an illustrative, static demo label only — not a computed score. There is no scoring engine, signal heuristic, or Dune query behind it in this repository.
- `cadence_12w` is an array of 12 weekly transaction counts (oldest → newest), rendered as the evidence-panel cadence chart.

## Replacing the Fixture With Your Own Data

To wire Whale Watcher to your own data source:

1. Replace the contents of `src/data/whale-watcher.fixture.json` with your data, matching the schema above.
2. Ensure your data source is **read-only** — no write access, no private keys, no paid Dune execution in this repo.
3. If connecting to Dune Analytics or a comparable provider, build a separate server-side proxy that holds credentials outside this repository. Never commit API keys, Dune query IDs, or scoring logic here.
4. Preserve the honest "no data for this query" behavior for any address/ENS name not present in your data source — never fall back to fabricated or extrapolated values.
5. Use clearly labeled demo addresses or sanitized public addresses only. Do not include real sensitive wallet labels or identity annotations.
6. Update `_note` and `as_of` to reflect the source and freshness.

## Live Connectors

Live wallet-activity connectors (e.g., Dune Analytics) are **out of scope** for this repository unless separately approved and scoped. This repository is intentionally fixture-only to remain publicly safe.
