import { Box, Container, Typography, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { activeTournament as t, activeSeason } from '../config/tournaments.js';
import { archiveSeasons, seasonsHubPath } from '../utils/archive.js';

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 3, mt: 4 }}>
      <Container maxWidth="lg">
        <Typography variant="body2" color="text.secondary" align="center">
          © {new Date().getFullYear()} CricketFanSite ·{' '}
          <Link component={RouterLink} to="/ipl/table/" underline="hover">
            Table
          </Link>{' '}
          ·{' '}
          <Link component={RouterLink} to="/ipl/calculators/" underline="hover">
            Qualify
          </Link>{' '}
          ·{' '}
          <Link component={RouterLink} to="/ipl/nrr/" underline="hover">
            NRR
          </Link>
          {archiveSeasons(t, activeSeason.year).length > 0 && (
            <>
              {' '}
              ·{' '}
              <Link component={RouterLink} to={seasonsHubPath(t)} underline="hover">
                Past seasons
              </Link>
            </>
          )}
        </Typography>
      </Container>
    </Box>
  );
}
