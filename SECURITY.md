# Security Policy

## Scope

`walletwall-whale-watcher` is a public-safe, read-only demo repository. It contains no live API integrations, no backend/serverless functions, no wallet connections, no transaction logic, and no production secrets. It renders a synthetic fixture only.

## Reporting a Vulnerability

This repository is a supported, fixture-only demonstration under lightweight maintenance. To report a security issue, follow the [WalletWall organization security policy](https://github.com/Wallet-Wall/.github/blob/main/SECURITY.md), and do not post sensitive details in a public issue.

Please include:
- A description of the issue
- Steps to reproduce
- Your assessment of impact

Reports are reviewed as the organization policy describes, and confirmed security issues are addressed through this repository's security-focused maintenance. Response times may vary.

## Secret Handling

**Never commit secrets to this repository.**

This includes but is not limited to:

- API keys of any kind (Dune, Alchemy, Etherscan, Infura, etc.)
- Private keys or mnemonics
- WalletConnect project IDs
- Vercel tokens or project configuration
- `.env` files or files containing environment variable assignments for sensitive values
- Production database URLs or credentials

If you accidentally commit a secret:
1. Rotate the secret immediately — assume it is compromised.
2. Remove it from history using `git filter-repo` or GitHub's secret scanning remediation tools.
3. Report the exposure per the process above if it affects a shared system.

## What This Repository Does NOT Contain

- Wallet connection logic
- Transaction or signing logic
- Custody, deposit, swap, bridge, or yield execution flows
- Paid Dune execution or live query paths
- Production API routes, backend functions, or server processes
- Production scoring weights, signal/heuristic engines, or Dune query IDs
- Real user data or sensitive wallet annotations
- Private repository git history

## Automated Scanning

The `tests/no-secrets.test.js` suite scans committed source files for known forbidden string patterns (API key names, mnemonics, etc.) on every test run.
