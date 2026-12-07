# Growth Log — cricketfansite.com

> **What this file is for:** an honest, append-only log of growth experiments
> on this site — what was tried, what was measured, what happened. The data
> source is GSC; this file narrates *why*. Future-you (or future-Claude)
> reads this when deciding what to try next, both on this site and on
> related sister sites.

## How to use this (workflow — re-read this when you forget)

**Add an entry whenever you do something growth-relevant.** That includes:
shipping new content, structural SEO changes (sitemap, schema, redirects,
internal linking), tech changes that affect crawl/indexing, marketing
pushes, backlink campaigns. *Not* every code commit — just things you'd
want to point at when GSC numbers move (or fail to).

**Each entry is a hypothesis you can be wrong about.** Commit to a
measurable KPI and an observation window before acting — otherwise "did
this work?" is just a feeling.

### Lifecycle of one entry

1. **Day of action** — append a new dated H2 with `Status: active`, the
   hypothesis, the KPI you'll watch, current baseline numbers, what you
   did, and the date to review (default: today + 28 days, matching GSC's
   reporting window).
2. **Review day** — pull current GSC numbers, compute delta vs baseline.
   Fill in **Result** and **Learning**. Set **Status** to `shipped` (worked,
   keep going), `failed` (didn't pay off, abandon), or extend the review
   another window if results are ambiguous.
3. **Never rewrite older entries.** Wrong hypotheses are the most valuable
   data — they tell you what NOT to repeat on the next site. Append, don't
   edit.

### Where to get the numbers

```bash
cd ~/work/projects/sites/portfolio && make run ARGS="gsc sync"
```

Then read the row for `cricketfansite.com`. Or pull from
https://search.google.com/search-console directly.

### Format

```
## YYYY-MM-DD — <one-line hypothesis or action>
- **Status:** active | testing | shipped | failed | abandoned
- **KPI:** <what GSC metric / query / page>
- **Baseline:** <numbers at start>
- **Action:** <what was done; 1-2 lines>
- **Result:** <numbers after window; "TBD — review YYYY-MM-DD" until then>
- **Learning:** <why it worked / didn't; what to try next; "TBD" until reviewed>
```

---

## 2026-05-09 — site scaffolded; growth log started
- **Status:** active
- **KPI:** any GSC traffic — clicks, impressions, indexed-page count
- **Baseline:** 0 clicks / 0 impressions (just deployed)
- **Action:** project scaffolded via `portfolio new bootstrap`; first deploy
  pending. After deploy: verify in GSC as `sc-domain:cricketfansite.com` and submit
  the sitemap.
- **Result:** TBD — review 2026-06-06
- **Learning:** TBD

## 2026-09-16 — off-season mode: de-stale the site, switch to a season-state config
- **Status:** active
- **KPI:** indexed-page count and impressions for `/ipl/table` and the 10
  `/ipl/qualify/{team}` pages; CTR on those team pages
- **Baseline:** pages were serving prerendered HTML claiming a live mid-season
  table (every team on 10 played) five months after IPL 2026 ended — e.g. the
  RCB page's meta description read "8 pts, NRR +0.135, 4 matches left"
- **Action:** added `src/config/season.json` as a single season-state switch
  (`live` / `complete` / `upcoming`), set IPL 2026 to `complete`. Removed the
  mock standings from the repo entirely rather than relabel them as final;
  standings now come from `src/data/ipl/season-2026.json`, which renders only
  once its `verified` flag is set. Titles/descriptions, headings and the
  team-page bodies are season-aware; a site-wide banner states the season is
  over. Calculators left fully working (evergreen) with stale prefills removed.
  Sitemap `changefreq` drops from daily to monthly for a finished season and
  `<lastmod>` on standings pages now tracks the data file, not the build date.
  Same day, the real IPL 2026 final table was sourced from Wikipedia (cross-checked
  against reporting on the top six, and arithmetically self-consistent: 69 W / 69 L,
  one abandoned match, every points total = wins x 2 + no-results) and filled in,
  so the pages ship real standings rather than the empty state.
- **Result:** TBD — review 2026-10-14
- **Learning:** TBD — the open question is whether an honest "final table not
  published yet" state holds rankings better than stale-but-full pages did.
  If impressions on `/ipl/qualify/*` collapse before the final data is filled,
  that argues for filling results the same week a season ends, not months later.

## 2026-09-16 — /ipl/nrr rebuilt as the site's main calculator page
- **Status:** active
- **KPI:** impressions and clicks for `/ipl/nrr` on non-seasonal queries
  ("net run rate calculator", "required run rate", "run rate calculator");
  secondary: FAQ rich-result appearance in GSC
- **Baseline:** single-purpose NRR page, ~120 words, no structured data,
  no coverage of run rate or required run rate
- **Action:** added Run Rate and Required Run Rate modes as tabs on the same
  URL, plus H2 explainer sections with a worked example each and a
  three-question FAQ (NRR formula, all-out innings counting the full quota,
  base-six overs notation). FAQPage JSON-LD generated from the same array the
  page renders, so the two cannot drift. Copy is competition-agnostic, not
  IPL-only. Sitemap priority raised 0.8 -> 0.9.
- **Hypothesis:** the calculators are the only part of this site that doesn't
  decay between seasons, so an evergreen page that covers all three rates
  should out-earn the seasonal table pages over a full year.
- **Result:** TBD — review 2026-10-14
- **Learning:** TBD


## 2026-12-07 — stop serving every inner URL as a redirect
- **Status:** active
- **KPI:** indexed-page count (URL Inspection on the 14 inner sitemap URLs)
- **Baseline:** 1/15 indexed (homepage only); the other 14 sampled URLs
  "unknown to Google". Every inner URL in the sitemap and in internal links
  (`/ipl/table`, `/ipl/nrr`, `/ipl/qualify/*`) answered 308 → `/<route>/`,
  and no page had a canonical. GSC queries (all time): 8 impressions on
  "ipl net run rate calculator" / "ipl nrr calculator" at position ~63, all
  landing on `/`.
- **Action:** sitemap, canonicals and all internal links switched to the
  trailing-slash URLs Cloudflare Pages actually serves 200 on
  (`/ipl/table/`); prerender writes `<link rel="canonical">`. First tried
  `html_handling: "drop-trailing-slash"` — Pages ignores it. After deploy:
  resubmit the sitemap, request indexing for `/ipl/nrr/` and `/ipl/table/`.
- **Result:** TBD — review 2027-01-04
- **Learning:** TBD

## 2026-12-07 — Reverse NRR tab on /ipl/nrr/ (v4)
- **Status:** active
- **KPI:** impressions / position for "nrr calculator" and "cricket nrr
  calculator" on `/ipl/nrr/`; secondary: queries containing "margin",
  "pass", "need" + nrr
- **Baseline:** `/ipl/nrr/` not indexed; Google India top 9 for "nrr
  calculator" (treg SERP, 2026-12-07) are all forward-only calculators
- **Action:** 4th tab "Reverse NRR" — smallest winning margin batting first
  and latest ball to finish a chase to reach a target NRR or pass a team;
  explainer with worked example, FAQ entry in FAQPage JSON-LD; team picker
  pre-fills IPL 2026 league totals (now in the season data)
- **Hypothesis:** answering the question competitors don't ("what do we
  need?") earns better engagement and ranking once the page is indexed,
  and peaks during IPL 2027
- **Result:** TBD — review 2027-01-04 (indexing), then mid-IPL 2027
- **Learning:** TBD

## 2026-12-07 — past-season tables test batch (v5): 2016, 2008, 2011
- **Status:** testing
- **KPI:** impressions / position for "ipl points table 2016", "points
  table of ipl 2008", "points table ipl 2011" and variants on
  `/ipl/<year>/points-table/`; indexed-page count for the 4 new URLs
- **Baseline:** pages did not exist. Serpstat India: 27,100/mo KD 16;
  12,100 KD 14; 8,100 KD 7. Google India top results for "ipl points table
  2016" (treg SERP, 2026-12-07): Pinterest, Flashscore, Livesport,
  Instagram, Wisden — no ESPNcricinfo / Cricbuzz / Wikipedia organically
- **Action:** `/ipl/2016/points-table/`, `/ipl/2008/points-table/`,
  `/ipl/2011/points-table/` (final table under period team names,
  playoffs, champion, format line, sources) + `/ipl/seasons/` hub, linked
  from `/ipl/`, `/ipl/table/` and the footer
- **Hypothesis:** weak SERPs for evergreen past-season queries let a new
  domain rank where it can't for the current-season head term
- **Result:** TBD — review 2027-01-18 (~6 weeks); decides v5.E (2009–2025)
- **Learning:** TBD
