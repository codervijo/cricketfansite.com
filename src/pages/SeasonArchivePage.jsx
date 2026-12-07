import { Link as RouterLink, useParams } from 'react-router-dom';
import { Typography, Stack, Button, Box, Link } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import Head from '../components/Head.jsx';
import PointsTable from '../components/PointsTable.jsx';
import PlayoffResults from '../components/PlayoffResults.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { activeTournament as t, activeSeason } from '../config/tournaments.js';
import { formatDate } from '../utils/season.js';
import {
  archiveSeason,
  archiveSeasons,
  archivePath,
  archiveRows,
  seasonsHubPath,
  seasonTournament,
  teamName,
} from '../utils/archive.js';

// One completed past season: final league table, playoffs, champion. Only
// verified season files that are not the current season reach this page;
// anything else is a 404.
export default function SeasonArchivePage() {
  const { year } = useParams();
  const s = archiveSeason(t, activeSeason.year, year);
  if (!s) return <NotFoundPage />;

  const label = `${t.short} ${s.year}`;
  const rows = archiveRows(t, s);
  const st = seasonTournament(t, s.data);
  const champ = teamName(t, s.data, s.data.playoffs?.champion);
  const runnerUp = teamName(t, s.data, s.data.playoffs?.runnerUp);
  const format = s.data.format ?? {};
  const updated = formatDate(s.data.lastUpdated);

  // Neighbouring archive seasons (list is newest first).
  const all = archiveSeasons(t, activeSeason.year);
  const idx = all.findIndex((x) => x.year === s.year);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

  const sources = [
    ...(s.data.sources?.standings ?? []),
    ...(s.data.sources?.playoffs ?? []),
  ]
    .filter((u) => typeof u === 'string' && /^https?:\/\//.test(u))
    // One link per site — several pages from the same archive read as clutter.
    .filter((u, i, arr) => arr.findIndex((v) => host(v) === host(u)) === i);

  return (
    <>
      <Head
        title={`${label} Points Table — Final Standings & Playoff Results`}
        description={`${label} final points table for all ${rows.length} teams — matches, wins, losses, points and net run rate${
          champ ? `, plus the playoff results. ${champ} won the title${runnerUp ? `, beating ${runnerUp} in the final` : ''}.` : '.'
        }`}
      />
      <Typography variant="h1" gutterBottom>
        {label} Points Table
      </Typography>
      {champ && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <EmojiEventsIcon color="warning" />
          <Typography variant="body1">
            <strong>Champions: {champ}</strong>
            {runnerUp && <> — beat {runnerUp} in the final</>}
          </Typography>
        </Box>
      )}
      {format.summary && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {format.summary}
        </Typography>
      )}

      <Typography variant="h2" gutterBottom sx={{ mt: 3 }}>
        Final league table
      </Typography>
      <PointsTable
        rows={rows}
        basePath={t.basePath}
        qualifiedKey="madePlayoffs"
        linkTeams={false}
        ariaLabel={`${label} points table`}
      />
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        Teams are listed under the names they played under in {s.year}.
        {updated && ` Last checked ${updated}.`}
      </Typography>

      {(s.data.playoffs?.matches ?? []).length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h2" gutterBottom>
            {label} playoff results
          </Typography>
          <PlayoffResults tournament={st} season={s} />
        </Box>
      )}

      {sources.length > 0 && (
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 3 }}>
          Sources:{' '}
          {sources.map((u, i) => (
            <span key={u}>
              {i > 0 && ' · '}
              <Link href={u} rel="nofollow noopener" target="_blank" underline="hover">
                {host(u)}
              </Link>
            </span>
          ))}
        </Typography>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 3 }} flexWrap="wrap" useFlexGap>
        {older && (
          <Button component={RouterLink} to={archivePath(t, older.year)} variant="outlined">
            ← {t.short} {older.year}
          </Button>
        )}
        {newer && (
          <Button component={RouterLink} to={archivePath(t, newer.year)} variant="outlined">
            {t.short} {newer.year} →
          </Button>
        )}
        <Button component={RouterLink} to={seasonsHubPath(t)} variant="outlined">
          All {t.short} seasons
        </Button>
        <Button component={RouterLink} to={`${t.basePath}/table/`} variant="outlined">
          {t.short} {activeSeason.year} table
        </Button>
        <Button component={RouterLink} to={`${t.basePath}/nrr/`} variant="outlined">
          NRR Calculator
        </Button>
      </Stack>
    </>
  );
}

function host(u) {
  return new URL(u).hostname.replace(/^www\./, '');
}
