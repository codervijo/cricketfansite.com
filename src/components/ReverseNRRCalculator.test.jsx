import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import ReverseNRRCalculator from './ReverseNRRCalculator.jsx';
import { activeTournament as t, activeSeason } from '../config/tournaments.js';
import { standingsRows } from '../utils/season.js';

describe('ReverseNRRCalculator', () => {
  it('renders for manual entry with no season totals', () => {
    const html = renderToString(<ReverseNRRCalculator />);
    expect(html).toContain('First-innings score');
    expect(html).not.toContain('Fill in a team');
  });

  it('offers the team picker when verified totals are present', () => {
    const teams = standingsRows(t, activeSeason).filter((r) => r.runsFor != null);
    const html = renderToString(<ReverseNRRCalculator teams={teams} seasonLabel="IPL 2026" />);
    expect(html).toContain('Fill in a team');
    expect(html).toContain('IPL 2026 league stage');
  });
});

describe('season data totals', () => {
  it('every team has totals that reproduce its stored NRR', async () => {
    const { calculateNRR } = await import('../utils/nrr.js');
    const rows = standingsRows(t, activeSeason);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      const nrr = calculateNRR(r);
      expect(Math.abs(nrr - r.nrr)).toBeLessThanOrEqual(0.0006);
    }
  });
});
