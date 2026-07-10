import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import WhaleWatcher from '../src/WhaleWatcher.jsx';
import fixture from '../src/data/whale-watcher.fixture.json';

const KNOWN_ADDRESS = fixture.examples[0].address;
const KNOWN_LABEL = fixture.examples[0].label;
const UNKNOWN_ADDRESS = '0x1111111111111111111111111111111111111111';

function getInput() {
  return screen.getByLabelText(/wallet address or ens name/i);
}

function getSubmitButton() {
  return screen.getByRole('button', { name: /inspect/i });
}

describe('Whale Watcher', () => {
  it('renders the surface', () => {
    render(<WhaleWatcher />);
    expect(screen.getByTestId('whale-watcher')).toBeInTheDocument();
  });

  it('renders a single-address search input, not a leaderboard', () => {
    render(<WhaleWatcher />);
    expect(getInput()).toBeInTheDocument();
    expect(getSubmitButton()).toBeInTheDocument();
  });

  it('shows a "what you get" preview before any search, with no data pre-populated', () => {
    render(<WhaleWatcher />);
    expect(screen.getByTestId('ww-preview')).toBeInTheDocument();
    expect(screen.queryByTestId('wallet-evidence')).not.toBeInTheDocument();
  });

  it('rejects an empty submission with an honest validation message', () => {
    render(<WhaleWatcher />);
    fireEvent.click(getSubmitButton());
    expect(screen.getByRole('alert').textContent).toMatch(/enter a wallet address or ens name/i);
  });

  it('rejects a malformed query with a format error instead of guessing', () => {
    render(<WhaleWatcher />);
    fireEvent.change(getInput(), { target: { value: 'not-a-real-query' } });
    fireEvent.click(getSubmitButton());
    expect(screen.getByRole('alert').textContent).toMatch(/valid 0x address/i);
  });

  it('honestly reports no fixture data for a well-formed but unknown address (regression guard: no fabricated data, no leaderboard fallback)', () => {
    render(<WhaleWatcher />);
    fireEvent.change(getInput(), { target: { value: UNKNOWN_ADDRESS } });
    fireEvent.click(getSubmitButton());
    expect(screen.getByTestId('ww-not-found')).toBeInTheDocument();
    expect(screen.queryByTestId('wallet-evidence')).not.toBeInTheDocument();
    expect(screen.getByTestId('ww-not-found').textContent).toMatch(/no fixture data/i);
  });

  it('renders read-only evidence for a known demo address', () => {
    render(<WhaleWatcher />);
    fireEvent.change(getInput(), { target: { value: KNOWN_ADDRESS } });
    fireEvent.click(getSubmitButton());
    const panel = screen.getByTestId('wallet-evidence');
    expect(panel).toBeInTheDocument();
    expect(panel.textContent).toContain(KNOWN_LABEL);
    expect(screen.getByLabelText('12-week activity cadence')).toBeInTheDocument();
  });

  it('lets a user try an example wallet without typing an address', () => {
    render(<WhaleWatcher />);
    fireEvent.click(screen.getByText(KNOWN_LABEL));
    expect(screen.getByTestId('wallet-evidence')).toBeInTheDocument();
  });

  it('supports an ENS-style demo query', () => {
    const ensExample = fixture.examples.find((ex) => ex.address.endsWith('.eth'));
    render(<WhaleWatcher />);
    fireEvent.change(getInput(), { target: { value: ensExample.address } });
    fireEvent.click(getSubmitButton());
    expect(screen.getByTestId('wallet-evidence')).toBeInTheDocument();
  });

  it('clears back to the search/preview state', () => {
    render(<WhaleWatcher />);
    fireEvent.change(getInput(), { target: { value: KNOWN_ADDRESS } });
    fireEvent.click(getSubmitButton());
    fireEvent.click(screen.getByText(/clear search/i));
    expect(screen.getByTestId('ww-preview')).toBeInTheDocument();
    expect(screen.queryByTestId('wallet-evidence')).not.toBeInTheDocument();
  });

  it('shows disclaimer', () => {
    render(<WhaleWatcher />);
    expect(screen.getByTestId('disclaimer')).toBeInTheDocument();
  });

  it('fixture only contains clearly synthetic demo addresses', () => {
    for (const key of Object.keys(fixture.wallets)) {
      const isPlaceholderHex = /^0x(dead|facade|beef|cafe|face|feed)/i.test(key);
      const isDemoEns = /^demo-.*\.eth$/i.test(key);
      expect(isPlaceholderHex || isDemoEns).toBe(true);
    }
  });

  it('does not reintroduce the leaderboard model (no ranked rows, no entity-type filter chips)', () => {
    render(<WhaleWatcher />);
    expect(screen.queryByText('Tracked Wallets')).not.toBeInTheDocument();
    expect(screen.queryByText('Median Readiness')).not.toBeInTheDocument();
    expect(screen.queryByText('Whales')).not.toBeInTheDocument();
    expect(screen.queryByText('All wallets')).not.toBeInTheDocument();
    expect(screen.queryByTestId('whale-watcher').textContent).not.toMatch(/watched wallets?/i);
  });
});
