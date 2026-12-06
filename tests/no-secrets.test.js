import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'fs';
import { extname, basename } from 'path';
import { domainToASCII } from 'node:url';

const ROOT = process.cwd().replace(/[/\\]*$/, '') + '/';

// --- Layer 1: forbidden secret ENV-VAR NAMES -------------------------------
// A committed key line almost always names its variable. Names are assembled
// via .join() so THIS test file never contains the literal strings it bans
// (the file is skipped from scanning anyway; this keeps grep-audits clean too).
const FORBIDDEN_NAMES = [
  ['DUNE', 'API', 'KEY'].join('_'),
  ['ALCHEMY', 'API', 'KEY'].join('_'),
  ['ETHERSCAN', 'API', 'KEY'].join('_'),
  ['PRIVATE', 'KEY'].join('_'),
  ['MNEM', 'ONIC'].join(''),
  ['WALLET', 'CONNECT'].join(''),
  ['VERCEL', 'TOKEN'].join('_'),
  ['SECRET', 'KEY'].join('_'),
  ['INFURA', 'PROJECT', 'ID'].join('_'),
  ['GCP', 'SERVICE', 'ACCOUNT', 'JSON'].join('_'),
];

// --- Layer 2: forbidden VALUE SHAPES + live-backend indicators -------------
// Catches a pasted secret or a re-introduced live backend even when the
// env-var name is absent — this is the layer that would have caught the
// hardcoded Dune query id / provider wiring this surface must never regain.
// (Calibrated to produce zero matches on the current fixture-only tree.)
const FORBIDDEN_PATTERNS = [
  { name: 'hex private key (0x + 64 hex)', re: /0x[a-fA-F0-9]{64}\b/ },
  { name: 'OpenAI-style secret token', re: /\bsk-[A-Za-z0-9]{20,}/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+/ },
  { name: 'GitHub token', re: /\bgh[posru]_[A-Za-z0-9]{20,}/ },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  // A fixture-only surface must contain none of the live-backend markers below:
  { name: 'Dune execution primitive', re: /executeAndPoll/ },
  { name: 'removed Dune query id (7521767)', re: /\b7521767\b/ },
  { name: 'BigQuery public dataset', re: /bigquery-public-data/ },
];

// Scan source text for host tokens and their first path segment. Keep Unicode
// hostname characters together so a literal provider name cannot match inside one.
const ENDPOINT_TOKEN = /([\p{L}\p{M}\p{N}\p{Cf}_.\u3002\uFF0E\uFF61-]+)(?::[0-9]+)?(?:\/([\p{L}\p{M}\p{N}\p{Cf}._~%!$&*+,;=:@-]+))?/gu;
const DUNE_ENDPOINT = /^(?:[a-z0-9-]+\.)*(?:api\.dune\.com\.?|dune\.com\.?\/api)$/i;
const PROVIDER_ENDPOINT = /^(?:[a-z0-9-]+\.)*(?:g\.alchemy\.com|alchemyapi\.io|api\.etherscan\.io|infura\.io)\.?$/i;

function containsEndpoint(source, endpoint) {
  const substitutionEnds = new Set();
  for (const match of source.matchAll(/\$\{[^{}\r\n]*\}/g)) {
    substitutionEnds.add(match.index + match[0].length);
  }

  for (const { 1: host, 2: segment, index } of source.matchAll(ENDPOINT_TOKEN)) {
    let hostname = domainToASCII(host);

    // A dot before another substitution continues the host, so it is not a DNS root dot.
    if (hostname.endsWith('.') && source.startsWith('${', index + host.length)) {
      continue;
    }

    // A static suffix after a template substitution starts with the label separator.
    if (hostname.startsWith('.') && substitutionEnds.has(index)) {
      hostname = hostname.slice(1);
    }
    if (endpoint.test(hostname) || (segment && endpoint.test(`${hostname}/${segment}`))) {
      return true;
    }
  }
  return false;
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'coverage', 'build']);
// package-lock.json is machine-generated (integrity hashes) — a false-positive
// source; it never holds real secrets, so exclude it from content scanning.
const SKIP_FILES = new Set(['no-secrets.test.js', 'package-lock.json']);
const SCAN_EXTS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.json', '.html', '.css',
  '.md', '.mjs', '.cjs', '.yml', '.yaml', '.txt',
]);

// Raw recursive listing (normalized to forward slashes), minus skipped dirs.
function listAll(rootDir) {
  return readdirSync(rootDir, { recursive: true })
    .filter((entry) => typeof entry === 'string')
    .map((entry) => entry.split(/[/\\]/).join('/'))
    .filter((entry) => !entry.split('/').some((p) => SKIP_DIRS.has(p)));
}

// Content-scannable subset: right extension, not a skipped file.
function scannableFiles(entries) {
  return entries.filter((entry) => {
    if (SKIP_FILES.has(basename(entry))) return false;
    return SCAN_EXTS.has(extname(entry));
  });
}

describe('Retired endpoint detection', () => {
  it.each([
    [DUNE_ENDPOINT, 'const endpoint = "https://API.DUNE.COM:443/v1";'],
    [DUNE_ENDPOINT, 'dune.com/api/v1'],
    [DUNE_ENDPOINT, 'dune.com:443/api?version=1'],
    [PROVIDER_ENDPOINT, 'https://g.alchemy.com/v2'],
    [PROVIDER_ENDPOINT, 'eth-mainnet.alchemyapi.io'],
    [PROVIDER_ENDPOINT, 'https://api.etherscan.io/api'],
    [PROVIDER_ENDPOINT, 'url: "https://mainnet.infura.io./v3"'],
    [PROVIDER_ENDPOINT, 'first\r\n"url=https://mainnet.infura.io"\nlast'],
    [DUNE_ENDPOINT, '“api.dune.com”'],
    [DUNE_ENDPOINT, 'https://api\u3002dune\u3002com/v1'],
    [PROVIDER_ENDPOINT, 'https://café.infura.io/v3'],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.infura.io/v3`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.g.alchemy.com/v2`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://${config.network}.api.etherscan.io/api`;'],
    [DUNE_ENDPOINT, 'const url = `https://${region}.api.dune.com/v1`;'],
    [DUNE_ENDPOINT, 'const url = `https://${region}.dune.com/api/v1`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://rpc.${network}.infura.io.:443/v3`;'],
  ])('detects %s in %j', (endpoint, source) => {
    expect(containsEndpoint(source, endpoint)).toBe(true);
  });

  it.each([
    [DUNE_ENDPOINT, 'https://not-api.dune.com'],
    [DUNE_ENDPOINT, 'https://api.dune.com.example.test'],
    [DUNE_ENDPOINT, 'https://not-dune.com/api'],
    [DUNE_ENDPOINT, 'https://dune.com/apiary'],
    [DUNE_ENDPOINT, 'https://dune.com/api!other'],
    [DUNE_ENDPOINT, 'https://dune..com/api'],
    [DUNE_ENDPOINT, 'https://dune.com/\napi'],
    [PROVIDER_ENDPOINT, 'https://fake-api.etherscan.io'],
    [PROVIDER_ENDPOINT, 'https://api.etherscan.io.example.test'],
    [PROVIDER_ENDPOINT, 'https://infura.io-example.test'],
    [PROVIDER_ENDPOINT, 'https://infura.io..example.test'],
    [PROVIDER_ENDPOINT, 'https://mainnet.infura.\r\nio'],
    [PROVIDER_ENDPOINT, 'https://mainnet.infura.io\u3002example.test'],
    [PROVIDER_ENDPOINT, 'https://éinfura.io'],
    [PROVIDER_ENDPOINT, 'https://api.ethеrscan.io'],
    [PROVIDER_ENDPOINT, ''],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.fake-infura.io/v3`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.infura.io.example.test/v3`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.g.alchemy.com.${domain}/v2`;'],
    [PROVIDER_ENDPOINT, 'const url = `https://${network}.api.etherscan.io.example.test/api`;'],
    [DUNE_ENDPOINT, 'const url = `https://${region}.dune.com.example.test/api`;'],
    [DUNE_ENDPOINT, 'const url = `https://${region}.dune.com/apiary`;'],
    [PROVIDER_ENDPOINT, "const value = \"}.infura.io\";"],
    [DUNE_ENDPOINT, "https:\\/\\/dune.com\\/api"],
    [DUNE_ENDPOINT, "https://api\\u002edune.com/v1"],
  ])('rejects %s in %j', (endpoint, source) => {
    expect(containsEndpoint(source, endpoint)).toBe(false);
  });
});

describe('No secrets committed', () => {
  const allEntries = listAll(ROOT);
  const files = scannableFiles(allEntries);
  const read = (rel) => readFileSync(ROOT + rel, 'utf8');

  it('finds source files to scan', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const forbidden of FORBIDDEN_NAMES) {
    it(`does not contain the "${forbidden}" env var`, () => {
      const hits = files.filter((f) => read(f).includes(forbidden));
      expect(hits).toEqual([]);
    });
  }

  for (const { name, re } of FORBIDDEN_PATTERNS) {
    it(`does not contain ${name}`, () => {
      const hits = files.filter((f) => re.test(read(f)));
      expect(hits).toEqual([]);
    });
  }

  for (const [name, endpoint] of [
    ['Dune API endpoint', DUNE_ENDPOINT],
    ['live provider host (alchemy/etherscan/infura)', PROVIDER_ENDPOINT],
  ]) {
    it(`does not contain ${name}`, () => {
      const hits = files.filter((f) => containsEndpoint(read(f), endpoint));
      expect(hits).toEqual([]);
    });
  }

  // Fixed: scans the RAW listing (not the extension-filtered subset), so a bare
  // `.env` / `.env.local` is actually detected. `.env.example` stays allowed.
  it('does not include committed .env files', () => {
    const envFiles = allEntries.filter((entry) => {
      const base = basename(entry);
      return (base === '.env' || base.startsWith('.env.')) && base !== '.env.example';
    });
    expect(envFiles).toEqual([]);
  });
});
