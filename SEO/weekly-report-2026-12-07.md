# KabatOne Weekly SEO + GEO — 2026-12-07

**Focus:** This is the first week we can see which sites the AI engines cite (GEO-9). The most-cited third-party site in
ChatGPT's CAD answers is **govtechlist.com**: 49 of 104 ChatGPT answers and 28 of 104 Perplexity answers cite it. Its
"Best CAD software for government" page lists Mark43, Caliber, Tyler, Motorola and CentralSquare. Kabat One is not on
it, and vendors can claim a profile for free. Claiming that profile is this week's #1 (Omer, ~30 min). It is the most
concrete step GEO-5 has had in nine weeks. Search clicks fell 8%. About 60% of the loss is fewer people typing our
name (brand searches, still at position 1). Non-brand search is flat. The Slack brief's "record week" of 1,280 sessions
is bot traffic in Direct.

GSC 28d pull 12-07 (11-08 → 12-05) vs pull 11-30 (11-01 → 11-28), 7-day gap · weekly GSC W45–W49 (W49 = Nov 29 – Dec 5)
· GA4 28d Nov 9 – Dec 6 and ISO weeks 2026 · Vercel AI crawlers W46–W49 · GEO 12-07: ChatGPT and Perplexity 2 runs ×
52, Claude 1 run (run 2 aborted: API credit), Gemini not written (both runs partial, 503s) · GEO page checks 12-07 ·
rolling windows `SEO/audits/rolling-2026-12-07.json` · Slack brief `origin/run:SEO/audits/weekly-2026-12-07.md` ·
previous report `SEO/weekly-report-2026-11-30.md` · **No claude.ai artifact this week: unattended scheduled run.** The
rolling-window chart data is in the JSON above, so the charts can be built from it next interactive session.

---

## 1. Traffic

| Channel (28d) | Sessions | Prior 28d | Users | S/U | Bounce | Read |
|---|---|---|---|---|---|---|
| Direct | 2,549 | 2,333 | 2,434 | 1.05 | 82.7% | **bot signature, excluded** |
| Organic Search | 882 | 907 | 666 | 1.32 | 45.4% | flat: weekly 233 · 231 · 211 · 218 · **224** (W45–W49) |
| Referral | 55 | 144 | 43 | 1.28 | 54.5% | small base; prior window had a one-week spike (W45 57 sessions / 54 users). Weekly 21 · 14 · 6 · 14 · 21. No decline call |
| Organic Social | 51 | 45 | 45 | 1.13 | 76.5% | bot signature, small base |
| AI Assistant | 42 | 39 | 25 | 1.68 | 57.1% | small base (G9): Gemini 23 · ChatGPT 19 · Perplexity 0 |

**Refuted: the Slack brief's "largest movement" (W49 1,280 sessions, highest in the series).** The total is
correct: by ISO week, W49 is 1,267, the highest week of 2026. But the jump came from Direct, which went from 619 to 970
sessions (948 users). That is 1.02 sessions per user. 675 of those sessions came from the US and 67 from Singapore.
They landed on `/` (225 sessions, 89% bounce), `/k-dispatch` (149, 90%), `/es/k-dispatch` (124, 95%) and a careers
post (47, 98%). Organic Search moved 218 → 223. The site did not have a record week. A bot did.

**AI Assistant, by ISO week (2026):** W40–W49: 5 · 6 · 5 · 9 · 13 · 12 · 6 · 8 · 11 · **17**. Full-history check:
W49's 17 sessions (10 users) is the highest week since AI referrals began in W24. The previous high was 16 (W33 and
W37), so it leads by one session. That is consistent with a recovery from the W40–W42 low, but on this base it is not a
trend. Next week confirms it: W50 ≥ 12 sessions means the late-November level held; ≤ 8 means W49 was a spike.

- AI landing pages (28d): ChatGPT → `/es/integrations/panic-buttons` **8 sessions** (8 users, 168 s total engagement,
  50% bounce), the single biggest AI landing page two weeks running. Gemini's visits are spread over 15 pages, one or
  two sessions each. Too few sessions to judge any one page.
- **AI fetches inside chats rebounded: W49 143 user-triggered** (ChatGPT-User 78, Claude-User 65) after five weeks
  under 100 (55 · 30 · 38 before). ChatGPT-User's top paths for Nov 23 – Dec 6 were `/` 49 and `/careers` 15. The
  careers post also drew 47 bot-like Direct sessions in W49. Part of the rebound is probably people asking ChatGPT about
  the job opening, not buyers. AI-2 stays on watch until W50 confirms it (see §6).

## 2. Search

| Metric (28d) | Now | Prior pull | Δ |
|---|---|---|---|
| Clicks | 573 | 623 | −8.0% |
| Impressions | 168,994 | 165,505 | +2.1% |
| CTR | 0.34% | 0.38% | −0.04 pp |
| Avg position | 12.1 | 11.6 | −0.5 |

| Week (GSC) | W45 | W46 | W47 | W48 | **W49** |
|---|---|---|---|---|---|
| Clicks | 181 | 163 | 122 | 157 | **131** |
| Impressions | 39,262 | 42,718 | 43,866 | 39,659 | 42,751 |

**Mechanism: the drop is in brand demand, not rankings.** This uses the clicks GSC attributes to a query (190 of 240
in the prior window; the rest are anonymised).
- `kabatone` + `kabat one` lost **31 of the 50** lost clicks. Both still rank at position 1.0–1.1.
- On `/es`, `kabat one` fell from 44 clicks / 157 impressions to 27 / 100. CTR held (28% → 27%), so fewer people
  searched for us. Brand clicks by week: W37–W42 averaged 28. Since then they have run 22 · 22 · 26 · 19 · 18 · 21 · **16**.
- Brand searches count people who already know us. They follow sales and events, not SEO, but they are worth
  Omer's attention as a demand signal.
- The `kabatone` spelling has been fading since before the 11-17 "Kabat One" rename. The data cannot settle whether
  the rename played a part.
- **Next week:** W50 brand clicks ≥ 20 means noise; under 18 again means two low weeks in a row. Then check whether
  Mexico searches a spelling we no longer match.

The non-brand loss (−19) is mostly one page and one reallocation:
- `/resources/what-is-gunshot-detection-software` went 13 → 0 clicks on flat impressions (555 → 598). Its clicked
  terms slipped 1–2 positions, to 17–19.
- The C5 explainers swapped traffic: `how-c5-command-centers-work` went 20 → 10 clicks while `que-es-un-c5` went
  6 → 24. That is the v2.428 one-intent split doing its job. The cluster gained clicks overall.

**Clusters (28d, striking-distance rows):** Brand 17.4% CTR is the control. C5 0.32% (9,035 impr) · Video/VMS 0.49%
(6,726) · CAD 0.78% (899) · Comparisons 2.35% (170). When brand converts and the topic clusters don't, the problem is
intent and SERP features, not snippets.

### Opportunities (score order, every row intent-labelled)

| # | Query | Pos | Impr 28d | Clicks | Intent | Qualified potential | Read |
|---|---|---|---|---|---|---|---|
| 1 | 911 chile | 2.7 | 99 | 1 | **scored buyer, actually citizen ⛔** | 14 → should be 0 | scorer bug, see below |
| 2 | c5 | 8.2 | 5,008 | 1 | navigational ⛔ | 0 | agency lookups; settled v2.328 |
| 3 | vms | 6.6 | 3,030 | 11 | acronym ⛔ | 0 | definition lookup (SCORER-2) |
| 4 | **centro de mando** | 7.1 | 325 | 2 | **buyer** | 11 | best buyer row on page one |
| 5 | vms software | 13.1 | 1,418 | 11 | buyer · VMS in maintenance | 10 | +3 clicks on 11-30, impressions ~doubled |
| 6 | c4 | 9.0 | 2,487 | 2 | navigational ⛔ | 0 | |
| 7 | ai video analytics software | 11.2 | 365 | 1 | buyer · VMS in maintenance | 8 | |
| 8 | 911 en chile | 3.7 | 67 | 2 | scored buyer, actually citizen ⛔ | 5 → 0 | same bug |
| 9 | que es el c5 en la policía | 5.0 | 201 | 3 | informational | GEO value only | |
| 10 | public safety software | 12.5 | 556 | 1 | buyer | 12 | |
| 11 | kabatone | 1.1 | 298 | 20 | navigational (brand) ⛔ | 0 | |
| — | cctv video analytics (Slack #1) | 1.9 | 701 | 1 | buyer · answer-on-SERP | — | refuted 11-30, still holds: 77% desktop, AUS/UAE/DEU spread, 1 click at position ~2. Not a snippet problem |

**`911 chile` is a citizen question, not a buyer (new: SCORER-4).** The evidence:
- **Siblings** on the same page: `el 911 funciona en chile` (20 impr), `911 funciona en chile` (16), `chile 911` (12),
  `existe el 911 en chile`, `que pasa si llamo al 911 en chile`. These are people asking whether 911 works in Chile,
  whose emergency numbers are 131/132/133.
- **Device and country:** 82 of 99 impressions are mobile; 88 are from Chile.
- **GA4:** the page drew 14 organic sessions in 28 days (11 mobile, 73% bounce) and 0 key events.
- **Why the scorer gets it wrong (run, G6):** `query_intent('el 911 funciona en chile')` returns `buyer` with value 3.0.
  The query has no buyer, citizen or informational word, so it falls through to the default `buyer`, and `911` then
  earns the CAD weight. `chile 911` and bare `911` score the same way. This is the `c5` failure in a new form.
- **Fix (in the plan):** bare emergency numbers, plus a country or "funciona"/"existe", classify as navigational in
  the shared scorer, with a regression check.
- **The buyer row that deserves the week instead** is `centro de mando` (pos 7.1, 325 impr, 2 clicks). It is not this
  week's #1, because GEO-5 has the stronger evidence (§4).

**Zero-click page one:** 17 of 54 queries (18 last pull). 7 of them gained position and still got no clicks. Almost all
are AI-video-analytics long tail. That is the AI-Overview pattern, so no snippet rewrite.

**Movers:** none up; two small drops (`access control system integrations` −1.8, `software vms` −1.6).

**Withdrawn: the `/es/k-dispatch` "money page declined 11.7 → 17.4" flag** (`seo_diff`, second week in a row). The
page had 26 search impressions in 28 days, against 18 before, and 0 clicks in both windows. The new impressions are
tail queries at positions 33–85 (`sistema dispatch`, `despacho de ems`), which pull the average down. No query that
ever converted lost rank. That is reallocation on a tiny base, not a decline (G1). The 124 Direct sessions it got in W49
are the bot above.

## 3. GEO

Named in the answer, of 52 questions, run 1 / run 2. Named means Kabat One appears in the answer text; retrieved-only
does not count (G10). These are API answers, not what a person sees in the app. GA4 AI referrals are the only measure
of real visits.

| Engine | 11-23 | 11-30 | **12-07** | Read |
|---|---|---|---|---|
| ChatGPT | 17 / 12 | 12 / 11 | **12 / 11** | flat |
| Perplexity | 4 / 3 | 10 / 9 | **11 / 11** | flat (0 answers flipped between runs) |
| Claude | 12 / 12 | 7 / 7 | **11 / —** | back to its 11-16 / 11-23 level. One run only: run 2 aborted at question 21 of 52 because the Anthropic API credit ran out |
| Gemini | 10 (11-24) | — / 12 | **11 / 7** | flat (inside run-to-run noise). Re-run interactively 12-07 afternoon after the morning's 503s; both runs complete, 0 errors. Block E 8 / 4 of 12, block D 1 / 1 of 15 |

By block, 12-07: **E (LATAM CAD in Spanish) 6–7 of 12 on every engine** is our strongest block. **D (CAD, English)
1–2 of 15 on every engine** has not moved since October. A (core) 2–3 of 12, B 0–1 of 7, C 1–2 of 6.

**Who the engines cite (first full GEO-9 read):**

| Engine | Answers | kabatone.com | CAD block (D) top sources |
|---|---|---|---|
| Claude | 52 | 36 | wifitalents 14, zipdo 13, gitnux 13, marlie.ai 11, worldmetrics 11 |
| ChatGPT | 104 | 38 | **govtechlist 26**, motorolasolutions 26, youtube 25, reddit 23, serpastra 19 |
| Perplexity | 104 | 33 | rankite 18, **govtechlist 18**, github 14, motorolasolutions 10, toolnimba 8 |

What the source data shows:

1. **The November directory listings are now retrieved, but they don't get us named.** Perplexity cites SourceForge in
   17 answers and G2 in 12. Claude cites FeaturedCustomers, SourceForge and G2 in 3 each. But in the 10 CAD-block
   answers that cited a directory, we were named twice, and both times on the Mexico C5/911 question we win anyway.
   This matches OUT-2 (graded "no lift" 11-30). We are now in the source set; the names in the answer come from the
   lists.
2. **CAD answers are built from roundup and list pages**: wifitalents, gitnux, zipdo and worldmetrics for Claude
   (already GEO-5 targets), and govtechlist for ChatGPT and Perplexity. **govtechlist.com is not on the 10-05 target
   list.**
   - Checked live 12-07: 86 cited answers across three engines (ChatGPT 49, Perplexity 28, Claude 9).
   - Its `/best/cad-software-for-government/` names Mark43, Caliber, Tyler, Motorola, CentralSquare and Sunridge;
     "Kabat One" / "Kabat" appears 0 times. The `cad-and-dispatch-software` category page also has 0.
   - `/list-your-company/` offers "Claim your free profile".
3. rankite, serpastra, serplark and toolnimba look like machine-written listicle sites. That is unverified, so they are
   not worth chasing until they show up two weeks running.

**Gemini (re-run 12-07 afternoon):** govtechlist is cited in 30 of 104 Gemini answers as well, so it is a source on three of four engines, not a ChatGPT quirk. kabatone.com is cited in 81.

Caveat: this is one day of source data. Next week's run checks whether govtechlist is a stable source (threshold:
cited again in ≥ 30 ChatGPT answers).

## 4. Plan

**P0 — this week**
1. **#1 — Claim the free govtechlist.com profile and ask to be included on `/best/cad-software-for-government/`**
   (Omer, ~30 min, account action).
   - List K-Dispatch under CAD & dispatch and point the profile at `/k-dispatch` and
     `/resources/best-cad-dispatch-software`. Read their `/methodology/` page first so the inclusion request follows their
     own selection rules.
   - **Why it beats the runner-up** (SCORER-4, which I can fix myself): GEO-5 is 9 weeks 🔴, and this is the first time
     the data names the exact page ChatGPT builds CAD answers from. It is self-serve, with no editor to pitch. The scorer
     bug misleads the analyst table, but it changes no visitor's experience.
   - **Measure:** CAD block D named, mean per engine-run. Baseline 1.2 of 15 on 12-07 (Claude 2; ChatGPT 1, 1;
     Perplexity 1, 1). Check 4 weeks after the profile goes live. Add the OUT row on the day it ships.
2. **Top up the Anthropic API credit the GEO job uses** (Omer, 2 min, account action). Claude's run 2 died at 21 of 52
   this morning. Without the top-up, next Monday's Claude engine fails on run 1 and the longest GEO trend line breaks.
   (OPS-6)
3. **SCORER-4: classify citizen emergency-number queries as navigational in `seo_weekly_agent.py`** (Claude, next
   interactive session, ~1 h). Add regression R16 (`el 911 funciona en chile` must not be buyer). It is the shared
   scorer, so the brief and the dashboard correct too. This run is analysis-only, so it is not done here.

**P1 — this month**
- **GEO-5 editorial roundups** (Omer / David Z, 9 weeks 🔴). wifitalents, gitnux, zipdo and worldmetrics are 51 of
  Claude's CAD-block citations today. The pitch kit from 10-22 still applies.
- **Re-run Gemini** with `track_geo.py --engines gemini --force` once the 503s clear (Claude or Omer, 15 min). This
  session's attempt was blocked by the unattended-run permissions. Gemini sends 55% of AI visits and has no valid
  12-07 reading.
- **ChatGPT business listing:** confirm it left Draft (Omer). OUT-3 is graded 12-21. ChatGPT named is 11.5 now against
  a 14.5 baseline, which is inside the ~5 run-to-run noise.
- **PIPE-6: fix the Slack brief's branch count** (Claude). See §5.
- **Brand demand watch** (BRAND-1): if W50 brand clicks are under 18, look at it with Omer as a sales/marketing signal,
  not an SEO task.

**P2 — backlog**
- `centro de mando` (pos 7.1, buyer): title/H1 alignment test once the GEO-5 steps are done.
- `cctv video analytics`: title test only if VMS leaves maintenance.
- Gunshot-detection page (13 → 0 clicks): watch one more pull before touching it.
- Delete stale branches (Omer): see §5.
- AUTH-1 stays parked (20 weeks).

## 5. Operations & health

| Signal | Status |
|---|---|
| Regression preflight | 15/15 pass, 0 unexpected. No FAIL to lead with |
| Production | v2.458 (PR #72, 12-04). 6 PRs merged in 7 days (#67–#72), 17 commits on `main` |
| Unattended director run | **Working.** `com.kabatone.seo-director` waited for the GEO job (09:30–10:15), then started the analyst at 10:20:39 (log). Headless token is in Keychain as `kabatone-claude-headless`, created 2026-12-01. This report is that run's output |
| GEO job | `com.kabatone.seo-geo` last exit **2**: the Claude credit abort and the Gemini partial runs. It still self-committed and pushed `d846e8b` |
| GEO page checks | **0 FAIL** / 74 WARN on 256 pages, against 19 FAIL / 77 WARN on 11-18. The 19 FAILs were fixed by the headline = H1 change. No new FAILs of any type |
| Canonicals | clean (no slashed canonicals) |
| Striking distance | 92 (97 last pull) |
| GSC / GA4 freshness | GSC through 12-05 (normal 2-day lag) · GA4 through 12-06 |
| Branches with work not on `main` | **10, all older than 7 days** (local, non-shallow count: ipro-partnership 6 commits · 229 d, `nextjs` 61 · 21 d, 8 others with 1 commit each) |

**Slack brief disagreement on branches (PIPE-6).** The brief lists 30 stale branches with 400–740 commits each. Run
locally against the same `origin/main`, the 20 extra branches all have **0 commits** not on `main`
(`copy/hero-h1-buyer`, `seo/weekly-2026-10-05`, `feat/homepage-motion`, `promote/nextjs-to-main` were checked
individually). `nextjs` has 61 commits, not 594. The likely cause is that the cloud routine's clone is shallow, so
`rev-list` cannot find the merge base. That cause is unverified; the inflated counts are confirmed. Until it is fixed,
the brief's branch table overstates the backlog threefold.

**Other reconciliation with the brief:**
- GEO freshness: it reported 11-30 as latest because it runs at 07:04, before the 07:30 GEO job. That was correct when
  written.
- Its GSC totals (559 / 163.8k) cover a window one day later than this report's. Both are right.
- It does better on one thing: it lists AI landing pages and top referrers with source/medium, which this report now
  copies in §1.

## 6. Housekeeping

**Shipped since 11-30:**
- v2.454: outcome ledger, cited domains, missed-run catch-up.
- v2.455: regression set, analyst evals, scheduled director run.
- v2.456: EN/ES switcher fix.
- v2.457: eval grader retry.
- v2.458: GEO-3 quoted-literal fix; seo-mailer retired.

**Outcome ledger (`SEO/outcomes.csv`):**
- No row was due this week. OUT-3 (ChatGPT listing) checks 12-21.
- Added OUT-4 (v2.456 switcher, check 12-14) and OUT-5 (v2.458).
- OUT-5 graded **worked**: run 12-07, `query_intent('"traffic management system" "11 ktco2e"')` returns informational
  at 0.6 (baseline: buyer, score 9.6), and `"cad software"` still returns buyer. Regression R15 passes.

**Refuted / withdrawn:**
- Slack brief "largest movement: W49 record week": Direct bot traffic (§1).
- Slack brief #1 opportunity `cctv video analytics`: still answer-on-SERP (§2).
- Slack brief branch table: inflated counts (§5).
- `seo_diff` money-page flag on `/es/k-dispatch`: withdrawn for two weeks running. There was no decline (§2).
- `seo_diff` #1 opportunity `911 chile`: citizen query, scorer bug (SCORER-4).
- My 11-30 report said "whether the directory listings appear as AI sources is unmeasurable". GEO-9 now measures it:
  they appear, and they don't get us named.

**Carry-over (🔴 = 3+ weeks unexecuted; parked items listed too):**

| Item | Owner | Weeks | Status |
|---|---|---|---|
| AUTH-1 backlink / authority program | Omer | 20 🔴 | parked by decision (blocked on budget) |
| GEO-5 third-party CAD lists | Omer | 9 🔴 | open. govtechlist is the new #1 step |
| AI-2 user-triggered AI fetches | Claude | 4 🔴 | watching. W49 rebounded to 143; close if W50 ≥ 100 |
| PLAN-3 centralize SEO/GEO | Claude | 1 | the scheduled run works. Close when this PR opens |
| OPS-4 headless login | Omer | 1 | director path fixed (Keychain token 12-01). grow-graph / Sunday update unverified |
| SCORER-4 citizen 911 queries scored buyer | Claude | 0 | new, open |
| OPS-6 Anthropic API credit for GEO | Omer | 0 | new, blocked on top-up |
| PIPE-6 Slack brief branch counts inflated | Claude | 0 | new, open |
| BRAND-1 brand clicks 16 in W49 | Claude | 0 | new, watching |
