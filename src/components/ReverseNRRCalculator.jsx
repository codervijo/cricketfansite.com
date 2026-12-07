import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Stack,
  Typography,
  Alert,
  Box,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { reverseNRR, formatNRR } from '../utils/nrr.js';

// Reverse NRR: what a team needs from its next match to reach a target NRR or
// pass another team's. `teams` (optional) is a list of
// { id, name, short, nrr, runsFor, oversFor, runsAgainst, oversAgainst } from
// verified season data; when present, pickers pre-fill the totals and team
// Y's NRR. Without it the calculator is fully manual.
export default function ReverseNRRCalculator({ teams = [], seasonLabel = null }) {
  const [runsFor, setRunsFor] = useState('');
  const [oversFor, setOversFor] = useState('');
  const [runsAgainst, setRunsAgainst] = useState('');
  const [oversAgainst, setOversAgainst] = useState('');
  const [matchOvers, setMatchOvers] = useState('20');
  const [score, setScore] = useState('');
  const [targetMode, setTargetMode] = useState('value'); // 'value' | 'team'
  const [targetValue, setTargetValue] = useState('');
  const [rivalNrr, setRivalNrr] = useState('');
  const [teamId, setTeamId] = useState('');
  const [rivalId, setRivalId] = useState('');

  const pickTeam = (id) => {
    setTeamId(id);
    const tm = teams.find((x) => x.id === id);
    if (!tm) return;
    setRunsFor(String(tm.runsFor));
    setOversFor(String(tm.oversFor));
    setRunsAgainst(String(tm.runsAgainst));
    setOversAgainst(String(tm.oversAgainst));
  };

  const pickRival = (id) => {
    setRivalId(id);
    const tm = teams.find((x) => x.id === id);
    if (tm) setRivalNrr(String(tm.nrr));
  };

  const strict = targetMode === 'team';
  const target = strict ? rivalNrr : targetValue;

  const result = useMemo(() => {
    if (!runsFor || !oversFor || !runsAgainst || !oversAgainst || !matchOvers || score === '' || target === '') {
      return null;
    }
    return reverseNRR({
      runsFor,
      oversFor,
      runsAgainst,
      oversAgainst,
      matchOvers,
      firstInningsScore: score,
      targetNrr: target,
      strict,
    });
  }, [runsFor, oversFor, runsAgainst, oversAgainst, matchOvers, score, target, strict]);

  const goal = strict
    ? `finish above ${formatNRR(Number(rivalNrr))}`
    : `reach ${formatNRR(Number(targetValue))}`;

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Enter the team&rsquo;s tournament totals so far, the next match&rsquo;s
          overs and a first-innings score. You get both answers: the winning
          margin needed when batting first, and how quickly the chase must be
          finished when batting second. Overs use cricket notation
          (<code>19.5</code> = 19 overs, 5 balls).
        </Typography>

        {teams.length > 0 && (
          <TextField
            select
            label={`Fill in a team’s totals${seasonLabel ? ` (${seasonLabel} league stage)` : ''}`}
            value={teamId}
            onChange={(e) => pickTeam(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          >
            {teams.map((tm) => (
              <MenuItem key={tm.id} value={tm.id}>
                {tm.name} — {tm.runsFor}/{tm.oversFor} for, {tm.runsAgainst}/{tm.oversAgainst} against
              </MenuItem>
            ))}
          </TextField>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Runs scored" type="number" value={runsFor} onChange={(e) => setRunsFor(e.target.value)} fullWidth />
          <TextField label="Overs faced" type="number" value={oversFor} onChange={(e) => setOversFor(e.target.value)} fullWidth inputProps={{ step: 0.1 }} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
          <TextField label="Runs conceded" type="number" value={runsAgainst} onChange={(e) => setRunsAgainst(e.target.value)} fullWidth />
          <TextField label="Overs bowled" type="number" value={oversAgainst} onChange={(e) => setOversAgainst(e.target.value)} fullWidth inputProps={{ step: 0.1 }} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
          <TextField label="Overs per innings (next match)" type="number" value={matchOvers} onChange={(e) => setMatchOvers(e.target.value)} fullWidth />
          <TextField label="First-innings score" type="number" value={score} onChange={(e) => setScore(e.target.value)} fullWidth helperText="The score batting first — yours or the opponent’s" />
        </Stack>

        <Box sx={{ mt: 3 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={targetMode}
            onChange={(e, v) => v && setTargetMode(v)}
            aria-label="Target type"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="value">Reach an NRR</ToggleButton>
            <ToggleButton value="team">Pass another team</ToggleButton>
          </ToggleButtonGroup>
          {targetMode === 'value' ? (
            <TextField label="Target NRR" type="number" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} fullWidth inputProps={{ step: 0.001 }} />
          ) : (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              {teams.length > 0 && (
                <TextField select label="Team to pass" value={rivalId} onChange={(e) => pickRival(e.target.value)} fullWidth>
                  {teams.map((tm) => (
                    <MenuItem key={tm.id} value={tm.id}>
                      {tm.name} ({formatNRR(tm.nrr)})
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <TextField label="Their NRR" type="number" value={rivalNrr} onChange={(e) => { setRivalNrr(e.target.value); setRivalId(''); }} fullWidth inputProps={{ step: 0.001 }} />
            </Stack>
          )}
        </Box>

        <Box sx={{ mt: 3 }}>
          {result == null ? (
            <Alert severity="info">
              Fill in the totals, the first-innings score and a target to see what is needed.
            </Alert>
          ) : (
            <Stack spacing={1.5}>
              <Alert severity={result.battingFirst.status === 'unreachable' ? 'warning' : 'success'}>
                <strong>Batting first</strong> (scoring {score}):{' '}
                {result.battingFirst.status === 'any' && <>any win is enough to {goal}.</>}
                {result.battingFirst.status === 'margin' && (
                  <>
                    win by at least <strong>{result.battingFirst.margin} runs</strong> to {goal}{' '}
                    (NRR would be {formatNRR(result.battingFirst.nrr)}).
                  </>
                )}
                {result.battingFirst.status === 'unreachable' && (
                  <>not reachable — even bowling the opponent out for 0 would not {goal}.</>
                )}
              </Alert>
              <Alert severity={result.chasing.status === 'unreachable' ? 'warning' : 'success'}>
                <strong>Chasing</strong> {Number(score) + 1} to win:{' '}
                {result.chasing.status === 'any' && <>any win is enough to {goal}.</>}
                {result.chasing.status === 'within' && (
                  <>
                    get there within <strong>{result.chasing.overs} overs</strong> ({result.chasing.balls} balls)
                    to {goal} (NRR would be {formatNRR(result.chasing.nrr)}).
                  </>
                )}
                {result.chasing.status === 'unreachable' && (
                  <>not reachable — even winning off the first ball would not {goal}.</>
                )}
              </Alert>
            </Stack>
          )}
        </Box>

        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
          Assumes every innings counts the full overs (an all-out side is charged
          the full quota) and that a chase ends on exactly the winning run.
          {strict && ' Passing a team means finishing strictly above its NRR, with its NRR held where it is now.'}{' '}
          Published NRRs are rounded to three decimals, so a result right on the
          line can go either way.
        </Typography>
      </CardContent>
    </Card>
  );
}
