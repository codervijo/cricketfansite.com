import { describe, it, expect } from 'vitest';
import {
  archiveSeasons,
  archiveSeason,
  archivePath,
  seasonTeams,
  archiveRows,
  teamName,
} from './archive.js';

const t = {
  short: 'IPL',
  basePath: '/ipl',
  teams: [
    { id: 'dc', name: 'Delhi Capitals', short: 'DC', color: '#00f' },
    { id: 'csk', name: 'Chennai Super Kings', short: 'CSK', color: '#ff0' },
  ],
  seasons: {
    2026: { verified: true, standings: [] },
    2016: {
      verified: true,
      teams: [
        { id: 'dd', name: 'Delhi Daredevils', short: 'DD', franchiseId: 'dc' },
        { id: 'gl', name: 'Gujarat Lions', short: 'GL', franchiseId: null },
      ],
      standings: [
        { teamId: 'dd', position: 2, played: 14, wins: 7, losses: 7, noResults: 0, points: 14, nrr: 0.1 },
        { teamId: 'gl', position: 1, played: 14, wins: 9, losses: 5, noResults: 0, points: 18, nrr: 0.2 },
      ],
      playoffs: { champion: 'gl', runnerUp: 'dd' },
    },
    2008: { verified: false, standings: [] },
    2011: { verified: true, teams: [], standings: [] },
  },
};

describe('archive', () => {
  it('lists verified seasons other than the current one, newest first', () => {
    expect(archiveSeasons(t, 2026).map((s) => s.year)).toEqual([2016, 2011]);
  });

  it('excludes unverified and current seasons from lookup', () => {
    expect(archiveSeason(t, 2026, '2016')?.year).toBe(2016);
    expect(archiveSeason(t, 2026, '2008')).toBeNull();
    expect(archiveSeason(t, 2026, '2026')).toBeNull();
    expect(archiveSeason(t, 2026, 'abcd')).toBeNull();
  });

  it('builds the agreed URL shape', () => {
    expect(archivePath(t, 2016)).toBe('/ipl/2016/points-table/');
  });

  it('keeps period team names and borrows colour only via franchiseId', () => {
    const teams = seasonTeams(t, t.seasons[2016]);
    expect(teams.find((x) => x.id === 'dd')).toMatchObject({ name: 'Delhi Daredevils', color: '#00f' });
    expect(teams.find((x) => x.id === 'gl').color).toBe('#9e9e9e');
    expect(teamName(t, t.seasons[2016], 'gl')).toBe('Gujarat Lions');
  });

  it('falls back to the current team list when a season has no teams block', () => {
    expect(seasonTeams(t, { standings: [] })).toBe(t.teams);
  });

  it('orders rows by final position', () => {
    const rows = archiveRows(t, { year: 2016, data: t.seasons[2016] });
    expect(rows.map((r) => r.id)).toEqual(['gl', 'dd']);
  });
});
