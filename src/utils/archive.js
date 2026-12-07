import { hasResults } from './season.js';

// Past-season archive. A season appears here only when its data file is
// verified AND it is not the season season.json currently presents — the
// current season lives at /<t>/table/, so it is never published twice.

export const archivePath = (t, year) => `${t.basePath}/${year}/points-table/`;
export const seasonsHubPath = (t) => `${t.basePath}/seasons/`;

export function archiveSeasons(t, currentYear) {
  return Object.entries(t.seasons ?? {})
    .map(([year, data]) => ({ year: Number(year), data }))
    .filter((s) => s.year !== currentYear && hasResults(s))
    .sort((a, b) => b.year - a.year);
}

export function archiveSeason(t, currentYear, year) {
  return archiveSeasons(t, currentYear).find((s) => s.year === Number(year)) ?? null;
}

// Teams as they were that season. Past season files carry their own `teams`
// (name/short as then, optional franchiseId); a renamed franchise borrows
// today's colour. Season files without `teams` fall back to today's list.
export function seasonTeams(t, data) {
  if (!Array.isArray(data?.teams)) return t.teams;
  const current = new Map(t.teams.map((team) => [team.id, team]));
  return data.teams.map((team) => ({
    ...team,
    color: current.get(team.franchiseId)?.color ?? '#9e9e9e',
  }));
}

// The tournament object with the season's own team list swapped in, so
// season-agnostic components (PlayoffResults) resolve names correctly.
export const seasonTournament = (t, data) => ({ ...t, teams: seasonTeams(t, data) });

export function archiveRows(t, s) {
  const byId = new Map(seasonTeams(t, s.data).map((team) => [team.id, team]));
  return [...s.data.standings]
    .map((row) => ({ ...byId.get(row.teamId), ...row, id: row.teamId }))
    .filter((row) => row.name)
    .sort((a, b) => a.position - b.position);
}

export function teamName(t, data, id) {
  return seasonTeams(t, data).find((team) => team.id === id)?.name ?? null;
}
