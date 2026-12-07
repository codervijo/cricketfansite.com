import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Every verified season file must pass the arithmetic checks from the v5.A
// sourcing rule before it can be published.
const dir = path.join(__dirname, 'ipl');
const files = fs.readdirSync(dir).filter((f) => /^season-\d{4}\.json$/.test(f));

describe.each(files)('%s', (file) => {
  const d = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const run = d.verified ? it : it.skip;
  const rows = d.standings ?? [];
  const ids = new Set((d.teams ?? []).map((x) => x.id));

  run('W + L + NR = played for every row', () => {
    for (const r of rows) expect(r.wins + r.losses + (r.noResults ?? 0)).toBe(r.played);
  });
  run('points = 2·W + NR', () => {
    for (const r of rows) expect(r.points).toBe(2 * r.wins + (r.noResults ?? 0));
  });
  run('league wins equal league losses', () => {
    const w = rows.reduce((a, r) => a + r.wins, 0);
    const l = rows.reduce((a, r) => a + r.losses, 0);
    expect(w).toBe(l);
  });
  run('positions are 1..n', () => {
    expect(rows.map((r) => r.position).sort((a, b) => a - b)).toEqual(rows.map((_, i) => i + 1));
  });
  run('past seasons: every team id resolves, format and sources present', () => {
    if (!d.teams) return; // current-season files use teams.json
    for (const r of rows) expect(ids.has(r.teamId)).toBe(true);
    for (const m of d.playoffs?.matches ?? []) {
      for (const id of [...m.teams, m.winner]) expect(ids.has(id)).toBe(true);
    }
    expect(d.format?.summary).toBeTruthy();
    expect((d.sources?.standings ?? []).length).toBeGreaterThanOrEqual(2);
  });
});
