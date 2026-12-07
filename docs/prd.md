# PRD — cricketfansite.com

## Versions

Two-level `vN.X` scheme (canonical statement: `sites/portfolio/AI_AGENTS.md`
§ Versioning). `vN.A` is always the planning / decisions-lock phase; build
work starts at `.B`. Status: ✅ shipped · 🟡 partial · ⬜ not started.

### v1 — Tools MVP ✅

| # | Status | Feature |
|---|---|---|
| v1.A | ✅ | Kickoff / decisions lock — stack (Vite + React JSX + pnpm + MUI + React Router), route map, tool set |
| v1.B | ✅ | Project scaffold + IPL points table page from static JSON |
| v1.C | ✅ | Playoff qualification calculator (points, matches remaining, optional NRR) + net run rate calculator |
| v1.D | ✅ | Dynamic team pages at `/ipl/qualify/:team` with pre-filled calculator; internal linking table ↔ team pages ↔ calculators |
| v1.E | ✅ | Per-page `<title>` + meta description via `Head`; mobile-responsive MUI layout |

### v2 — Reach & polish 🟡

| # | Status | Feature |
|---|---|---|
| v2.A | ✅ | Kickoff / decisions lock — crawlability approach (static sitemap, build-time prerender), which tools to add |
| v2.B | ✅ | Static `sitemap.xml` + `robots.txt` |
| v2.C | ✅ | Prerender / SSG pass for crawlability of `/ipl/qualify/:team` (`vite build --ssr` + `scripts/prerender.mjs`, 15 static pages) |
| v2.D | ✅ | Required run rate + run rate, shipped as tabbed modes on `/ipl/nrr` |
| v2.E | ⬜ | Head-to-head tool |
| v2.F | 🟡 | Per-team SEO copy (qualification scenarios in plain English). Team pages carry a final-result summary; no prose scenario copy for a live season yet |
| v2.G | ⬜ | Lighthouse pass (perf, a11y, SEO ≥ 95) — never measured; do not claim a score until it has been run |

### v3 — Off-season mode & multi-tournament groundwork 🟡

| # | Status | Feature |
|---|---|---|
| v3.A | ✅ | Kickoff / decisions lock — single season-state switch (`live` / `complete` / `upcoming`), mock standings removed rather than relabelled, results gated on `verified` |
| v3.B | ✅ | Season switch `src/config/season.json`; mock standings removed; results in `src/data/ipl/season-2026.json`, rendered only when `verified`; real IPL 2026 final table filled and sourced; sitemap `changefreq` / `lastmod` reflect a finished season (2026-09-16, `87f07bc`) |
| v3.C | ✅ | Season-aware headings, copy, titles and meta descriptions; site-wide season banner (no hardcoded next-season date); team pages keep their URLs and show a final-result summary |
| v3.D | ✅ | `/ipl/nrr` rebuilt as the main calculator page — three modes, worked examples, FAQ + FAQPage JSON-LD |
| v3.E | ✅ | Tournament-agnostic utils and components (format passed in) |
| v3.F | ✅ | `wrangler.jsonc` shipped (2026-09-16); soft-404 fixed — `not_found_handling: "404-page"` + `dist/404.html` from `scripts/prerender.mjs` |
| v3.G | ✅ | Playoff results on `/ipl/table` (Q1 / Eliminator / Q2 / Final, winner, margin, Champions line) from the season file's `playoffs` block; team pages show derived playoff outcome; "Last updated" on table and team pages; margins, dates and venues filled from search (2026-09-16) — still unverified, see `## Needs operator verification` |
| v3.H | ✅ | Trailing-slash canonicalisation (2026-12-07) — Cloudflare Pages serves `dist/<route>/index.html` at `/<route>/` and 308-redirects `/<route>`; it ignores `wrangler.jsonc` `html_handling` (a Workers setting, tried in `dd77d46`, no effect). So sitemap, `<link rel="canonical">` and every internal link now use the trailing-slash form, from `scripts/routes.mjs` |
| v3.I | ⬜ | Delete `src/data/matches.json` — 8 fabricated matches, imported by nothing, contradicts the real season data |
| v3.J | ⬜ | Off-season content, once the shape is decided |

Notes:
- **v3.F** — the 404 page is marked `noindex` and deliberately kept out of
  `routes.mjs` so it never reaches the sitemap. Precedent: 5 sibling sites
  already use `404-page` mode, but they are all Astro, where
  `src/pages/404.astro` compiles to `dist/404.html` for free; this Vite +
  React site renders it explicitly from a path that matches no route. Side
  effect to watch: `/ipl/qualify/<bad-id>` is now a hard 404 rather than a
  client-side bounce to the table.
- **v3.G** — playoffs: Q1 RCB by 92 runs (26 May, Dharamsala); Eliminator
  RR by 47 runs (27 May, New Chandigarh); Q2 GT by 7 wickets (29 May, New
  Chandigarh); Final RCB by 5 wickets (31 May, Ahmedabad). From the
  ESPNcricinfo IPL 2026 match pages; provenance in `playoffs._source`.

### v4 — Reverse NRR ✅

Answer the question fans actually ask mid-tournament: "what do we need to
reach NRR X / overtake team Y?" — as a mode on `/ipl/nrr/`. Added
2026-12-07, slotted ahead of past-season tables so it ships before the
IPL 2027 season.

Why: the Google India top 10 for "nrr calculator" (treg SERP,
2026-12-07) is all small/mid sites (omnicalculator, cricbid, cricheroes,
cricketcals, dplcric, …), every one a forward-only calculator: enter
totals, get NRR. None was seen answering the reverse question. Serpstat
India: "nrr calculator" 6,600/mo KD 29, "cricket nrr calculator" 880 KD 21.

| # | Status | Feature |
|---|---|---|
| v4.A | ✅ | Kickoff / decisions lock (2026-12-07) — decisions below |
| v4.B | ✅ | Pure reverse-NRR helpers in `src/utils/nrr.js` (target NRR → minimum winning margin batting first; latest ball to finish a chase); add Vitest as the project's test runner, with unit tests for both helpers and every edge case below |
| v4.C | ✅ | Reverse NRR as the 4th tab on `/ipl/nrr/` (manual entry), both answers shown together, assumptions shown on the page, worked example in the page's H2 explainer sections, FAQ entry + FAQPage JSON-LD from the same array |
| v4.D | ✅ | Per-team tournament totals in the season data (`runsFor`, `oversFor`, `runsAgainst`, `oversAgainst`), every value sourced and cited, behind the existing `verified` gate; team picker on the Reverse NRR tab pre-fills the user's totals and team Y's NRR when the file has verified totals |

v4.A decisions (locked 2026-12-07):
- **Placement** — 4th tab on `/ipl/nrr/` (alongside NRR / Run Rate /
  Required Run Rate), not its own URL: consolidates signals on the one
  page targeting "nrr calculator".
- **Formulas** — team totals Rf/Of (runs scored / overs faced), Ra/Oa
  (runs conceded / overs bowled); next match N overs; first-innings
  score S; target NRR T.
  - Batting first: win by at least
    `m = (Ra+S) − (Oa+N)·((Rf+S)/(Of+N) − T)` runs, rounded up.
  - Chasing: reach S+1 within
    `x = (Rf+S+1) / (T + (Ra+S)/(Oa+N)) − Of` overs, rounded down to
    the last full ball.
- **Outputs** — both answers at once ("win by X runs" / "chase within
  Y.Z overs"), the way broadcasters quote it.
- **Assumptions (stated on the page)** — every innings counts the full N
  overs, all-out included; a chase ends on exactly S+1 runs.
- **Edge cases** — "any win is enough"; "not reachable batting first"
  when the required margin exceeds S; "not reachable chasing" when
  x ≤ 0.
- **Target** — either an NRR value or "pass team Y" (Y's NRR, entered or
  picked). "Pass" means strictly greater; Y's NRR is held fixed (Y's own
  next match ignored). Note on the page that published NRRs are rounded
  to 3 decimals.
- **Scope** — wins only. "How heavily can we lose and stay above the
  target" (same formula, sign flipped) is out of v4; candidate for a
  later phase.
- **Prefill** — yes, from the season data (v4.D). The data file today
  stores only each team's NRR, so per-team runs/overs for and against
  must be added and sourced; no value is written without a source. The
  tab works fully by manual entry when totals are absent or unverified.
- **Format** — competition-agnostic copy; match overs is an input
  (default 20, editable for ODI / custom); base-six overs notation via the
  existing `oversToDecimal`.

### v5 — Past-season tables 🟡

One page per completed IPL season (2008–2025) with its final points table,
playoff results and champion. Added 2026-12-07.

Why: keyword data (Serpstat via treg, Google India, 2026-12-07) shows
past-season table queries with real volume at low difficulty, e.g.
"ipl points table 2016" 27,100/mo KD 16, "points table of ipl 2008"
12,100 KD 14, "points table ipl 2011" 8,100 KD 7, "ipl points table 2009"
6,600 KD 3, "ipl points table 2013" 6,600 KD 4. Volumes are Serpstat
estimates and likely peak during the IPL season. Unlike the current-season
pages, these pages never go stale.

| # | Status | Feature |
|---|---|---|
| v5.A | ✅ | Kickoff / decisions lock (2026-12-07) — decisions below |
| v5.B | ✅ | Season data files for the test batch — `src/data/ipl/season-2016.json`, `season-2008.json`, `season-2011.json` — each carrying its own `format`, sourced to the two-source rule, rendered only when `verified` |
| v5.C | ✅ | Season page at `/ipl/<year>/points-table/` (table, playoffs via the existing label-driven component, champion, format line, prev/next links); `routes.mjs` generates one route per verified completed season other than the current one |
| v5.D | ✅ | Seasons hub `/ipl/seasons/` (champion + runner-up per season) linked from `/ipl/`, `/ipl/table/` and the footer; per-season `<title>`, meta description, single `<h1>` |
| v5.E | ⬜ | Remaining seasons 2009–2025 — only after the test batch has ~6 weeks of GSC data |

v5.A decisions (locked 2026-12-07):
- **URL** — `/ipl/<year>/points-table/` (e.g. `/ipl/2016/points-table/`):
  season as a folder leaves room for other per-season pages; slug matches
  the query wording. The current season stays at `/ipl/table/`.
- **Current season** — no archive page for the season `season.json`
  presents; it gets one automatically once `season.json` moves on (2026
  archives when 2027 starts). Avoids two pages carrying the same table.
- **Sourcing** — the Wikipedia season article plus one independent source
  must agree on every table row; arithmetic checks are mandatory
  (W+L+NR = played, points = 2·W + NR, league wins = losses). A
  disagreement is logged in the file and the season stays unverified
  (hidden) — never resolved by guessing. Sources cited per section.
- **Page content** — final league table (Pos, Team, P, W, L, NR, Pts,
  NRR), playoffs (2008–2010 semi-finals + final; 2011+ qualifiers), the
  champion, a one-line format summary, links to the previous / next
  season. No per-team runs/overs totals.
- **Format per season** — each `season-<year>.json` carries its own
  `format` (team count, matches per team, playoff shape), since these vary
  by season; team counts and formats are confirmed while sourcing, not
  assumed.
- **Team identity** — each row stores the name and short code the team had
  that season (e.g. Delhi Daredevils, Kings XI Punjab) plus an optional
  `franchiseId` linking renamed franchises to today's `teams.json`
  (DD → dc, KXIP → pbks); defunct teams carry none. Past tables do not
  link to the current-season team pages.
- **Hub** — `/ipl/seasons/`, one row per season with champion and
  runner-up.
- **Titles** — "IPL 2016 Points Table — Final Standings & Playoff
  Results"; `<h1>` "IPL 2016 Points Table".
- **Rollout** — test batch 2016, 2008, 2011 (highest volume / lowest KD:
  27,100 KD 16; 12,100 KD 14; 8,100 KD 7) plus the hub; the rest (v5.E)
  after ~6 weeks of impressions data.
- **SERP check** — Google India for "ipl points table 2016" (treg SERP,
  2026-12-07): Pinterest, Flashscore, Livesport, Instagram, a mislabelled
  CricketAddictor page, Wisden, a PressReader scan; no ESPNcricinfo,
  Cricbuzz or Wikipedia in the organic results.

## Needs operator verification

Everything in `src/data/ipl/season-2026.json` is **search-sourced, not
operator-supplied**. The file's `verified: true` flag only gates rendering —
it means "sourced and internally consistent", not "a human has checked it".
The same warning sits in the file's `_verify` key; delete that key when this
section is cleared.

- [ ] League standings — all 10 rows (position, P/W/L/NR, points, NRR).
      Source: Wikipedia `2026_Indian_Premier_League`. Cross-checked against
      independent reporting on the top six, and arithmetically self-consistent
      (69 W / 69 L, one abandoned match, every points total = wins x 2 +
      no-results).
- [ ] Playoff margins, dates and venues. Source: ESPNcricinfo match pages,
      series 1510719. Highest-risk items: `qualifier1.margin` ("92 runs") and
      the New Chandigarh venue naming (ESPNcricinfo "New Chandigarh" vs
      Wikipedia "Maharaja Yadavindra Singh Stadium" vs "Mullanpur").
- [ ] Per-team league totals (`runsFor` / `oversFor` / `runsAgainst` /
      `oversAgainst`, added 2026-12-07 for v4.D). Single primary source:
      CricketAddictor's table after match 70 (URL in `totalsSource`); second
      source for RCB only. ESPNcricinfo, Cricbuzz and iplt20.com could not be
      fetched. Internally consistent: every team's NRR recomputed from the
      totals matches the stored NRR to 3 dp, and league runs and balls for
      equal against (25,824 runs; 15,923 balls). A unit test enforces the
      NRR match.
- [ ] Champion / runner-up and the four match winners. Cross-checked across
      two sources; lowest risk of the three.
- [ ] Past seasons 2008, 2011, 2016 (`src/data/ipl/season-<year>.json`,
      added 2026-12-07 for v5.B). Each passes the arithmetic checks
      (enforced by `src/data/seasons.test.js`) and two sources agreed on
      every table row and playoff match. Independence caveat: for 2008 the
      second source is an archived ESPNcricinfo table and for 2011 ESPN's
      own table — Wikipedia's tables for those seasons cite ESPNcricinfo, so
      the pair is not fully independent. 2016's second source (IBTimes
      India) is independent. Sources are listed in each file and on the page.
      Operator decision 2026-12-07: keep 2008 and 2011 live with this
      caveat.

## Problem

<1-2 sentences: what is the user-facing problem this site solves?
Who has it? Why does it matter?>

## Users

<Who's the target user? What do they care about? Roughly how many
exist? What's their willingness to pay / engage?>
