// Cricket overs use a base-6 fractional part: "19.5" = 19 overs + 5 balls.
export function oversToDecimal(overs) {
  const n = Number(overs);
  if (!Number.isFinite(n) || n < 0) return 0;
  const whole = Math.floor(n);
  const balls = Math.round((n - whole) * 10);
  if (balls > 5) return whole + 1;
  return whole + balls / 6;
}

export function calculateNRR({ runsFor, oversFor, runsAgainst, oversAgainst }) {
  const of = oversToDecimal(oversFor);
  const oa = oversToDecimal(oversAgainst);
  if (of === 0 || oa === 0) return null;
  return Number(runsFor) / of - Number(runsAgainst) / oa;
}

export function formatNRR(nrr) {
  if (nrr == null || !Number.isFinite(Number(nrr))) return '—';
  const n = Number(nrr);
  return (n >= 0 ? '+' : '') + n.toFixed(3);
}

// Run rate: runs per over for a single innings or a whole tournament.
export function runRate({ runs, overs }) {
  const o = oversToDecimal(overs);
  if (o === 0) return null;
  return Number(runs) / o;
}

// Required run rate for a chase: runs still needed per over. `target` is the
// score to beat plus one (the total the chasing side must reach).
export function requiredRunRate({ target, scored = 0, oversRemaining }) {
  const o = oversToDecimal(oversRemaining);
  if (o === 0) return null;
  const needed = Number(target) - Number(scored || 0);
  if (!Number.isFinite(needed)) return null;
  return Math.max(0, needed) / o;
}

// Balls left, for the "x off y balls" phrasing a chase is usually quoted in.
export function ballsRemaining(overs) {
  const o = oversToDecimal(overs);
  return Math.round(o * 6);
}

export function formatRate(rate) {
  if (rate == null || !Number.isFinite(Number(rate))) return '—';
  return Number(rate).toFixed(2);
}

// Balls → cricket overs notation: 67 balls → "11.1".
export function ballsToOvers(balls) {
  const b = Math.max(0, Math.floor(Number(balls) || 0));
  return `${Math.floor(b / 6)}.${b % 6}`;
}

// Reverse NRR: what the team needs from its next match to reach a target NRR.
//
// Inputs are the team's tournament totals so far (overs in cricket notation),
// the next match's scheduled overs, the first-innings score, and the target.
// `strict: true` means the new NRR must be strictly greater than the target
// ("pass team Y"); otherwise reaching it is enough.
//
// Assumptions (stated on the page): every innings counts the full match
// overs, all-out included — so the side batting first and the side bowling
// first each add `matchOvers`; a chase ends on exactly firstInningsScore + 1.
//
// Batting first: the smallest winning margin m (1..S) that gets there.
// Chasing: the latest ball (1..6N) on which reaching S + 1 still gets there.
// Both are found by direct search over the few hundred possible outcomes,
// which is exact and avoids rounding edge cases in the closed-form version:
//   m = (Ra+S) − (Oa+N)·((Rf+S)/(Of+N) − T), rounded up
//   x = (Rf+S+1) / (T + (Ra+S)/(Oa+N)) − Of, rounded down to a ball
export function reverseNRR({
  runsFor,
  oversFor,
  runsAgainst,
  oversAgainst,
  matchOvers = 20,
  firstInningsScore,
  targetNrr,
  strict = false,
}) {
  const rf = Number(runsFor);
  const ra = Number(runsAgainst);
  const of = oversToDecimal(oversFor);
  const oa = oversToDecimal(oversAgainst);
  const n = oversToDecimal(matchOvers);
  const s = Math.floor(Number(firstInningsScore));
  const t = Number(targetNrr);
  if (![rf, ra, s, t].every(Number.isFinite) || rf < 0 || ra < 0 || s < 0) return null;
  if (n <= 0 || of + n <= 0 || oa + n <= 0) return null;

  const EPS = 1e-9;
  const meets = (nrr) => (strict ? nrr > t + EPS : nrr >= t - EPS);

  // Batting first: team scores S in N overs, opponent S − m in N overs.
  const bfNrr = (m) => (rf + s) / (of + n) - (ra + s - m) / (oa + n);
  let battingFirst;
  if (s < 1) {
    battingFirst = { status: 'unreachable' };
  } else if (meets(bfNrr(1))) {
    battingFirst = { status: 'any', nrr: bfNrr(1) };
  } else {
    let found = null;
    for (let m = 2; m <= s; m += 1) {
      if (meets(bfNrr(m))) {
        found = m;
        break;
      }
    }
    battingFirst =
      found == null
        ? { status: 'unreachable' }
        : { status: 'margin', margin: found, nrr: bfNrr(found) };
  }

  // Chasing: opponent scores S in N overs, team reaches S + 1 in b balls.
  const totalBalls = Math.round(n * 6);
  const chNrr = (b) => (rf + s + 1) / (of + b / 6) - (ra + s) / (oa + n);
  let chasing;
  if (meets(chNrr(totalBalls))) {
    chasing = { status: 'any', nrr: chNrr(totalBalls) };
  } else if (!meets(chNrr(1))) {
    chasing = { status: 'unreachable' };
  } else {
    let lo = 1; // meets
    let hi = totalBalls; // does not meet; chNrr falls as b rises
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (meets(chNrr(mid))) lo = mid;
      else hi = mid;
    }
    chasing = { status: 'within', balls: lo, overs: ballsToOvers(lo), nrr: chNrr(lo) };
  }

  return { battingFirst, chasing };
}
