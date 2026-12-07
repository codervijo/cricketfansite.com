import { Link as RouterLink } from 'react-router-dom';
import {
  Typography,
  Stack,
  Button,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import Head from '../components/Head.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { activeTournament as t, activeSeason } from '../config/tournaments.js';
import { hasResults, champion as currentChampion } from '../utils/season.js';
import { archiveSeasons, archivePath, teamName } from '../utils/archive.js';

// Index of every season we publish: the current one (at /<t>/table/) plus
// each verified archive season. 404 until at least one archive season exists.
export default function SeasonsHubPage() {
  const archive = archiveSeasons(t, activeSeason.year);
  if (archive.length === 0) return <NotFoundPage />;

  const rows = archive.map((s) => ({
    year: s.year,
    to: archivePath(t, s.year),
    champion: teamName(t, s.data, s.data.playoffs?.champion),
    runnerUp: teamName(t, s.data, s.data.playoffs?.runnerUp),
  }));
  if (hasResults(activeSeason)) {
    const champ = currentChampion(t, activeSeason);
    const ru = t.teams.find((team) => team.id === activeSeason.data.playoffs?.runnerUp);
    rows.unshift({
      year: activeSeason.year,
      to: `${t.basePath}/table/`,
      champion: champ?.name ?? null,
      runnerUp: ru?.name ?? null,
    });
  }
  rows.sort((a, b) => b.year - a.year);

  return (
    <>
      <Head
        title={`${t.short} Seasons — Past Points Tables & Champions`}
        description={`Final ${t.short} points tables and playoff results by season, with each year's champion and runner-up.`}
      />
      <Typography variant="h1" gutterBottom>
        {t.short} Seasons
      </Typography>
      <Typography variant="body1" sx={{ mb: 3 }}>
        Final league tables and playoff results for each {t.name} season we
        cover, with the champion and runner-up. More seasons are being added as
        their results are checked against two independent sources.
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small" aria-label={`${t.short} seasons`}>
          <TableHead>
            <TableRow>
              <TableCell>Season</TableCell>
              <TableCell>Champions</TableCell>
              <TableCell>Runners-up</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.year} hover>
                <TableCell>
                  <Link component={RouterLink} to={r.to} underline="hover">
                    {t.short} {r.year} points table
                  </Link>
                </TableCell>
                <TableCell>{r.champion ?? '—'}</TableCell>
                <TableCell>{r.runnerUp ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack direction="row" spacing={1} sx={{ mt: 3 }} flexWrap="wrap" useFlexGap>
        <Button component={RouterLink} to={`${t.basePath}/`} variant="outlined">
          {t.short} Hub
        </Button>
        <Button component={RouterLink} to={`${t.basePath}/nrr/`} variant="outlined">
          NRR Calculator
        </Button>
      </Stack>
    </>
  );
}
