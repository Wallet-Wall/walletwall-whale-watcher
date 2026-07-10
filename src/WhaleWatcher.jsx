import { useMemo, useState } from 'react';
import fixture from './data/whale-watcher.fixture.json';
import Disclaimer from './components/Disclaimer.jsx';
import './WhaleWatcher.css';

// Basic, public-safe format checks — not real address validation, not ENS
// resolution. Good enough to catch obviously malformed input and to decide
// whether the string even looks like something this demo could look up.
const ADDRESS_RE = /^0x[0-9a-f]{40}$/i;
const ENS_RE = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9-]+)*\.eth$/i;

function looksLikeAddress(value) {
  return ADDRESS_RE.test(value);
}

function looksLikeEns(value) {
  return ENS_RE.test(value);
}

function isValidQueryFormat(value) {
  return looksLikeAddress(value) || looksLikeEns(value);
}

function normalizeKey(value) {
  const trimmed = value.trim();
  return looksLikeAddress(trimmed) ? trimmed.toLowerCase() : trimmed;
}

const QUANTUM_LABEL = { ok: 'On Track', watch: 'Watch', review: 'Review' };
const QUANTUM_CLASS = { ok: 'ww-badge--safe', watch: 'ww-badge--warn', review: 'ww-badge--risk' };
const TREND_LABEL = { accumulating: 'Accumulating', distributing: 'Distributing', dormant: 'Dormant' };

function fmtUSD(v) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v}`;
}

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
}

function CadenceChart({ weeks }) {
  const max = Math.max(1, ...weeks);
  return (
    <div className="ww-cadence" aria-label="12-week activity cadence">
      {weeks.map((count, i) => (
        <div
          key={i}
          className="ww-cadence__bar"
          style={{ height: `${Math.max((count / max) * 100, 3)}%` }}
          title={`Week ${i + 1}: ${count} tx (demo)`}
          aria-label={`Week ${i + 1}: ${count} transactions`}
        />
      ))}
    </div>
  );
}

function WhatYouGetPanel() {
  const layers = [
    'Balance (demo)',
    '7-day activity count',
    '7-day moved volume',
    'Largest single transfer',
    'Counterparty count',
    'Accumulation / distribution trend',
    '12-week activity cadence',
  ];
  return (
    <div className="ww-preview" data-testid="ww-preview">
      <div className="ww-label" style={{ marginBottom: 10 }}>What a search shows</div>
      <p className="ww-preview__lede">
        Enter a wallet address or ENS name above to assemble a read-only evidence view for that one wallet:
      </p>
      <ul className="ww-preview__list">
        {layers.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <p className="ww-preview__note">
        This public demo only has fixture evidence for the example wallets above — everything else honestly
        reports no data, the same way a real lookup would report &quot;not found&quot; for an address it has
        never indexed.
      </p>
    </div>
  );
}

function NotFoundPanel({ query, examples, onTryExample }) {
  return (
    <div className="ww-not-found" data-testid="ww-not-found">
      <div className="ww-label" style={{ marginBottom: 8, color: 'var(--ww-ink-subtle)' }}>No fixture evidence</div>
      <p className="ww-not-found__msg">
        <code className="ww-not-found__query">{query}</code> is a validly formatted wallet reference, but this
        demo has no fixture data for it. Only the example wallets below are wired up in this public demo — a real
        Whale Watcher session would query live wallet history instead of a static fixture set.
      </p>
      <div className="ww-examples" style={{ marginTop: 12 }}>
        {examples.map((ex) => (
          <button
            key={ex.address}
            type="button"
            className="ww-example-chip"
            onClick={() => onTryExample(ex.address)}
          >
            {ex.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function EvidencePanel({ wallet }) {
  return (
    <div className="ww-evidence" data-testid="wallet-evidence">
      <div className="ww-evidence__head">
        <div>
          <div className="ww-label" style={{ marginBottom: 6 }}>Evidence for</div>
          <div className="ww-evidence__title">{wallet.label}</div>
          <div className="ww-evidence__addr">{wallet.address}</div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`ww-badge ${QUANTUM_CLASS[wallet.quantum_flag]}`}>
            {QUANTUM_LABEL[wallet.quantum_flag]} (demo flag)
          </span>
          <span className="ww-badge" style={{ background: 'var(--ww-mortar)', color: 'var(--ww-ink-muted)' }}>
            As of {fmtDate(wallet.as_of)}
          </span>
        </div>
      </div>

      <div className="ww-evidence__body">
        <div className="ww-evidence__rows">
          {[
            ['Balance (demo)', fmtUSD(wallet.balance_usd)],
            ['Activity (7d)', `${wallet.activity_7d} tx`],
            ['Volume (7d)', fmtUSD(wallet.volume_7d_usd)],
            ['Largest Transfer', fmtUSD(wallet.largest_transfer_usd)],
            ['Counterparties', wallet.counterparties.toLocaleString()],
            ['Trend', TREND_LABEL[wallet.trend]],
          ].map(([k, v]) => (
            <div key={k} className="ww-evidence__row">
              <span className="ww-evidence__key">{k}</span>
              <span className="ww-evidence__val">{v}</span>
            </div>
          ))}
        </div>

        <div>
          <div className="ww-label" style={{ marginBottom: 6 }}>12-Week Cadence</div>
          <CadenceChart weeks={wallet.cadence_12w} />
        </div>
      </div>

      <p className="ww-evidence__handoff">
        In the full WalletWall product, a Whale Watcher session can carry this wallet into{' '}
        <strong>Coinstellation</strong> (map who it transacts with) or <strong>Holder Wall</strong> (see how it
        fits into holder distribution). This demo is conceptual only — it does not implement that navigation.
      </p>
    </div>
  );
}

export default function WhaleWatcher() {
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState(null);
  const [error, setError] = useState(null);

  const { network, examples, wallets } = fixture;

  const wallet = useMemo(() => {
    if (!query) return null;
    return wallets[normalizeKey(query)] || null;
  }, [query, wallets]);

  function submitQuery(raw) {
    const trimmed = raw.trim();
    if (!trimmed) {
      setError('Enter a wallet address or ENS name.');
      return;
    }
    if (!isValidQueryFormat(trimmed)) {
      setError('Enter a valid 0x address (0x + 40 hex characters) or an ENS-style name ending in .eth.');
      return;
    }
    setError(null);
    setQuery(trimmed);
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitQuery(inputValue);
  }

  function handleTryExample(address) {
    setInputValue(address);
    setError(null);
    setQuery(address);
  }

  function handleClear() {
    setQuery(null);
    setInputValue('');
    setError(null);
  }

  return (
    <div className="ww-root" data-testid="whale-watcher">
      <div className="ww-head">
        <div>
          <div className="ww-label" style={{ marginBottom: 4 }}>Whale Watcher</div>
          <h1 className="ww-heading">
            Single-Wallet Investigation
            <span className="ww-chain-badge">{network}</span>
          </h1>
          <p className="ww-subheading">
            Search a wallet address or ENS name to inspect one wallet&apos;s balance, activity, and cadence —
            demo fixture data only, no live lookups.
          </p>
        </div>
      </div>

      <Disclaimer />

      <form className="ww-search" onSubmit={handleSubmit}>
        <input
          type="text"
          className="ww-search__input"
          placeholder="0x address or name.eth"
          aria-label="Wallet address or ENS name"
          spellCheck={false}
          autoComplete="off"
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); setError(null); }}
        />
        <button type="submit" className="ww-search__btn">Inspect</button>
      </form>
      {error && <p className="ww-search__error" role="alert">{error}</p>}

      <div className="ww-examples" style={{ marginBottom: 20 }}>
        <span className="ww-examples__label">Try a demo wallet:</span>
        {examples.map((ex) => (
          <button
            key={ex.address}
            type="button"
            className="ww-example-chip"
            onClick={() => handleTryExample(ex.address)}
          >
            {ex.label}
          </button>
        ))}
      </div>

      <div className="ww-body">
        {!query && <WhatYouGetPanel />}
        {query && !wallet && (
          <NotFoundPanel query={query} examples={examples} onTryExample={handleTryExample} />
        )}
        {query && wallet && <EvidencePanel wallet={wallet} />}
      </div>

      {query && (
        <button className="ww-clear-btn" onClick={handleClear}>
          Clear search
        </button>
      )}
    </div>
  );
}
