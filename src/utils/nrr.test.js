import { describe, it, expect } from 'vitest';
import { calculateNRR, oversToDecimal, ballsToOvers, reverseNRR } from './nrr.js';

// Team totals used throughout: 1500/160 for, 1520/160 against → NRR −0.125.
const base = {
  runsFor: 1500,
  oversFor: '160',
  runsAgainst: 1520,
  oversAgainst: '160',
  matchOvers: 20,
  firstInningsScore: 180,
};

const after = ({ rf, of, ra, oa }) =>
  calculateNRR({ runsFor: rf, oversFor: of, runsAgainst: ra, oversAgainst: oa });

describe('ballsToOvers', () => {
  it('formats balls in cricket notation', () => {
    expect(ballsToOvers(0)).toBe('0.0');
    expect(ballsToOvers(67)).toBe('11.1');
    expect(ballsToOvers(120)).toBe('20.0');
    expect(oversToDecimal(ballsToOvers(67))).toBeCloseTo(67 / 6, 10);
  });
});

describe('reverseNRR — batting first', () => {
  it('returns the smallest margin that reaches the target, and one less does not', () => {
    const r = reverseNRR({ ...base, targetNrr: 0.1 });
    expect(r.battingFirst.status).toBe('margin');
    const m = r.battingFirst.margin;
    const nrrAt = (mm) => after({ rf: 1680, of: 180, ra: 1700 - mm, oa: 180 });
    expect(nrrAt(m)).toBeGreaterThanOrEqual(0.1);
    expect(nrrAt(m - 1)).toBeLessThan(0.1);
    expect(r.battingFirst.nrr).toBeCloseTo(nrrAt(m), 10);
  });

  it('matches the closed-form margin rounded up', () => {
    const T = 0.1;
    const closed = 1520 + 180 - 180 * ((1500 + 180) / 180 - T);
    expect(reverseNRR({ ...base, targetNrr: T }).battingFirst.margin).toBe(Math.ceil(closed));
  });

  it('says any win is enough when a 1-run win already reaches the target', () => {
    expect(reverseNRR({ ...base, targetNrr: -0.2 }).battingFirst.status).toBe('any');
  });

  it('is unreachable when even bowling the opponent out for 0 is not enough', () => {
    expect(reverseNRR({ ...base, targetNrr: 5 }).battingFirst.status).toBe('unreachable');
  });

  it('strict mode needs a larger margin when the target is hit exactly', () => {
    // Pick a target equal to the NRR produced by some margin, then ask to pass it.
    const exact = after({ rf: 1680, of: 180, ra: 1700 - 30, oa: 180 });
    const reach = reverseNRR({ ...base, targetNrr: exact });
    const pass = reverseNRR({ ...base, targetNrr: exact, strict: true });
    expect(reach.battingFirst.margin).toBe(30);
    expect(pass.battingFirst.margin).toBe(31);
  });
});

describe('reverseNRR — chasing', () => {
  it('returns the latest ball that still reaches the target, and one ball later does not', () => {
    const r = reverseNRR({ ...base, targetNrr: 0.1 });
    expect(r.chasing.status).toBe('within');
    const b = r.chasing.balls;
    const nrrAt = (bb) => (1500 + 181) / (160 + bb / 6) - (1520 + 180) / 180;
    expect(nrrAt(b)).toBeGreaterThanOrEqual(0.1);
    expect(nrrAt(b + 1)).toBeLessThan(0.1);
    expect(r.chasing.overs).toBe(ballsToOvers(b));
  });

  it('matches the closed-form overs rounded down to a ball', () => {
    const T = 0.1;
    const x = (1500 + 181) / (T + (1520 + 180) / 180) - 160;
    expect(reverseNRR({ ...base, targetNrr: T }).chasing.balls).toBe(Math.floor(x * 6 + 1e-9));
  });

  it('says any win is enough when a last-ball chase reaches the target', () => {
    expect(reverseNRR({ ...base, targetNrr: -0.2 }).chasing.status).toBe('any');
  });

  it('is unreachable when even a first-ball finish is not enough', () => {
    expect(reverseNRR({ ...base, targetNrr: 5 }).chasing.status).toBe('unreachable');
  });
});

describe('reverseNRR — inputs', () => {
  it('handles cricket overs notation in the totals', () => {
    const r = reverseNRR({ ...base, oversFor: '159.3', targetNrr: 0 });
    expect(r).not.toBeNull();
  });

  it('supports other match lengths (50-over)', () => {
    const r = reverseNRR({
      runsFor: 2400, oversFor: '450', runsAgainst: 2300, oversAgainst: '450',
      matchOvers: 50, firstInningsScore: 280, targetNrr: 0.5,
    });
    expect(['margin', 'any', 'unreachable']).toContain(r.battingFirst.status);
    if (r.chasing.status === 'within') expect(r.chasing.balls).toBeLessThanOrEqual(300);
  });

  it('returns null for missing or invalid input', () => {
    expect(reverseNRR({ ...base, targetNrr: NaN })).toBeNull();
    expect(reverseNRR({ ...base, runsFor: -1, targetNrr: 0 })).toBeNull();
    expect(reverseNRR({ ...base, matchOvers: 0, targetNrr: 0 })).toBeNull();
  });

  it('a first-innings score of 0 cannot be defended', () => {
    expect(reverseNRR({ ...base, firstInningsScore: 0, targetNrr: 0 }).battingFirst.status).toBe(
      'unreachable',
    );
  });
});
