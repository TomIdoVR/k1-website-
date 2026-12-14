# KabatOne Weekly SEO + GEO — 2026-12-14

**Focus (updated after the re-run):** ChatGPT is measured again on `gpt-6.1-terra` (named 12 and 13 of 60, CAD block 1 of 15), at about the old cost. The paragraph below is the morning's state. ChatGPT had gone unmeasured as of today. OpenAI shut down `gpt-5-mini` on 2026-12-11, and that is the model
our GEO monitor uses for ChatGPT. Both of this morning's ChatGPT runs failed 60 of 60 and nothing was recorded. ChatGPT
builds its CAD answers from govtechlist, which is where we just submitted a profile, so it is the one engine we must
keep watching. Fixing the model is this week's #1 and is mine to do (~30 min). It needs one decision from Omer first:
the recommended replacement costs more per answer. Search is flat: clicks +1.9% and organic sessions +4%. The new
Search Console Generative AI report shows Google's AI features already bring about a quarter of our Google clicks
(baseline 12-09).

GSC 28d pull 12-14 (11-15 → 12-12) vs pull 12-07 · weekly GSC W44–W50 (W50 = Dec 7–13) · GA4 28d to Dec 13 and ISO
weeks · Vercel AI crawlers W47–W50 · GEO 12-14: Claude 2 runs × 60 questions, Gemini 1 run (run 2 had 1 of 60 fail, not
written), Perplexity 2 runs, ChatGPT 2 runs re-done in the afternoon on `gpt-6.1-terra` · Search Console Generative AI report, read 12-09 (11-10 → 12-07).

## 1. Traffic

| Channel (28d) | Sessions | Prior 28d | Users | S/U | Bounce | Read |
|---|---|---|---|---|---|---|
| Direct | 2,692 | 2,385 | 2,579 | 1.04 | 83.1% | **bot signature, excluded** |
| Organic Search | 916 | 884 | 670 | 1.37 | 47.6% | +4%, flat |
| Referral | 54 | 121 | 42 | 1.29 | 59.3% | small base; the prior window held the W45 spike. No decline call |
| Organic Social | 53 | 37 | 48 | 1.10 | 73.6% | bot signature, small base |
| AI Assistant | 44 | 40 | 29 | 1.52 | 61.4% | small base: Gemini 25 · ChatGPT 19 · Perplexity 0 |

**AI Assistant by ISO week (corrected 12-14 evening):** W40–W50: 5 · 6 · 5 · 9 · 13 · 12 · 6 · 8 · 11 · **17** · **8**.
W49's 17 was a **spike**: W50 fell back to 8, which is the "≤ 8 means W49 was a spike" line set last week. Three-week
average 12.0 (W48–W50) against 8.7 (W45–W47), on tens of sessions, so still no trend call. The first version of this
report used GA4's Sunday-start `week` field, which `seo_diff.py` labelled as ISO weeks; that put W49 at 18 and W50 at
11 (PIPE-7, fixed in v2.465).

**AI fetches inside chats held above 100 for a second week:** W50 **163** user-triggered (ChatGPT-User 129, Claude-User
34) after W49's 143. ChatGPT-User's top paths for 11-30 → 12-13 are `/` 89 and `/careers` 42 + 9, so the careers post
is still a large share. AI-2 closes (rule: close if W50 ≥ 100).

**Google AI features (new, Search Console Generative AI report, 11-10 → 12-07, read 12-09):** **138 clicks**, 24.2K
impressions, CTR 0.6%. Google search overall had 580 clicks and 0.34% CTR, so AI features are **24% of Google clicks**
at about 1.7× the site CTR. Mexico 47 clicks, US 19, Chile 10. This is Google's own figure, so it doesn't count
toward the AI Assistant row above (those are chat-referral visits). Baseline file: `SEO/geo/gsc-ai-baseline-2026-12-09.md` (v2.463).
The 12-14 re-read wasn't possible: the Search Console session had signed out.

## 2. Search

| Metric (28d) | Now | Prior | Δ |
|---|---|---|---|
| Clicks | 584 | 573 | +1.9% |
| Impressions | 170,199 | 168,994 | +0.7% |
| CTR | 0.34% | 0.34% | — |
| Avg position | 12.5 | 12.1 | slightly worse, within mix noise |

**Brand vs non-brand, weekly query-attributed clicks (W44–W50):** brand 22 · 26 · 19 · 18 · 21 · 17 · **25**;
non-brand 33 · 41 · 23 · 24 · 40 · 24 · 23. Brand W50 is 25, above the ≥ 20 "noise" line set last week, so BRAND-1
closes. W49's dip was not a demand signal.

**Opportunities, by score, with intent:**

| # | Query | Pos | Impr | Qualified potential | Intent |
|---|---|---|---|---|---|
| 1 | c5 | 8.1 | 4,810 | 0 | navigational ⛔ |
| 2 | c4 y c5 diferencia | 1.8 | 87 | 23 | informational (GEO value only) |
| 3 | vms | 6.4 | 2,875 | 0 | acronym ⛔ |
| 4 | centro de mando | 7.7 | 319 | 11 | buyer |
| 5 | c4 | 9.1 | 3,054 | 0 | navigational ⛔ |
| 6 | vms software | 13.3 | 1,510 | 10 | buyer |
| 7 | ai video analytics software | 12.2 | 404 | 9 | buyer |
| 9 | public safety software | 12.7 | 596 | 13 | buyer |

`c5`, `vms` and `c4` stay at 0 qualified potential by design. `centro de mando` remains the best buyer row. It sits in
P2 behind GEO, as last week.

**Zero-click page-1 block:** 12 of 51 page-1 queries (515 impressions), down from 17. Seven of the twelve are long `ai
video analytics …` phrasings at positions 6–9 with 23–95 impressions each, the usual AI-Overview absorption pattern for
informational video queries. VMS is in maintenance, so no action.

**Movers:** `911 cad systems` 29.1 → 25.6, `computer aided dispatch software compani…` 12.9 → 11.4 (up); `911` 9.4 →
11.1 (down, citizen query, navigational since SCORER-4). CAD cluster: 762 impressions, 7 clicks, 0.92% CTR, the
best-converting non-brand cluster on a small base.

## 3. GEO

**Instrument scope (G10):** `track_geo.py` asks each engine's API, with web search, the same 60 questions. Blocks A–C
cover the original core, D is CAD in English, E is LATAM CAD in Spanish, and F is generic Spanish questions (new, from
v2.461). "Named" means Kabat One appears in the answer text. Retrieval alone does not count.

| Engine | Runs | Named, mean of 60 | Named or retrieved | 12-07 (of 52) |
|---|---|---|---|---|
| Claude | 2* | **16.0** | 39.0 | 11.0 (1 run) |
| Gemini | 1 | **15.0** | 48.0 | 9.0 |
| Perplexity | 2 | **9.5** (9–10) | 19.0 | 11.0 |
| ChatGPT (`gpt-6.1-terra`, new baseline) | 2 | **12.5** (12–13) | 21.0 | 11.5 on `gpt-5-mini`, not comparable |

The denominators changed from 52 to 60, because the 8 block-F questions are new. So compare blocks, not totals.

| Block (named per run) | Claude | Gemini | Perplexity | ChatGPT |
|---|---|---|---|---|
| A core (12) | 4 | 2 | 1 | 1 |
| D CAD EN (15) | 1 | 2 | 1 | 1 |
| E LATAM CAD ES (12) | 6 | 6 | 7 | 5 / 6 |
| **F generic ES (8), first baseline** | **5** | **4** | **1 / 0** | **5** |

- **Block F baseline:** Claude and Gemini name Kabat One in about half of the generic Spanish questions (5 and 4 of 8).
  Perplexity names it in 1 of 8 and 0 of 8. Perplexity's answers to these questions draw on directories (goodlisticle,
  rankite, govtechlist, toolnimba), not on our pages. This answers the 12-07 check, "are the ES pages named on generic
  Spanish questions?": yes on Claude and Gemini, no on Perplexity.
- **CAD block D is unchanged at 1–2 of 15** on every engine. The govtechlist profile isn't live yet (see §6), so no
  effect is expected this week. Baseline for the measurement stays 1.2 of 15 (12-07).
- \***Measurement finding: Claude's "two runs" are identical every week.** 60 of 60 question pairs match exactly on
  12-14: named, retrieved, our URL and competitor list. The same was true on 11-23 (52/52) and 11-30 (52/52).
  Perplexity's pairs match 29 of 60, Gemini's 9 of 52 (12-07) and ChatGPT's 3 of 52. Live web-search answers don't
  repeat that exactly. Something between `track_geo.py` and the API is probably returning the first answer again. The
  likely candidate is a response cache in the local proxy the scripts route through. **Unverified.** Until it's
  checked, read Claude as one run, with ±3–5 noise. That makes the 11 → 16 named move inside the noise band.
- **ChatGPT, re-run on `gpt-6.1-terra` (12-14 afternoon):** named 12 and 13 of 60; CAD block D 1 of 15 both runs,
  the same gap as every other engine; generic Spanish F 5 of 8, level with Claude. Its two runs match on 13 of 60
  questions, so it varies run to run, unlike Claude. Measured cost on a 2-question test: ~12.6K input + ~840 output
  tokens per answer, about **$0.025 per answer** ($1 / $5 per 1M tokens, $10 per 1K searches, OpenAI pricing page
  12-14), the same as `gpt-5-mini`'s ~$0.026. The unofficial forum claim of a much higher price did not hold for this
  model. New baseline: don't compare with the `gpt-5-mini` weeks.
- **Morning state (kept for the record):** all 120 calls failed: "`gpt-5-mini` has been deprecated". OpenAI's
  deprecations page sets the shutdown at 2026-12-11 and recommends `gpt-6.1-terra` as the replacement. A forum report
  puts the successor family at roughly 8× gpt-5-mini's token price. That figure is unofficial, and this report doesn't
  rely on it. OUT-3 (the ChatGPT business listing, graded 12-21) can't be graded without this engine.

**Who the engines cite:** govtechlist.com is in the top-6 sources for Perplexity (34 answers) and was ChatGPT's #4
last week (49). rankite.com is Perplexity's #1 (40). Both are where Omer submitted listings last week. Claude's CAD
answers still draw on the editorial roundups: zipdo 26, wifitalents 26, gitnux 22, worldmetrics 22.

## 4. Plan

**P0 — this week**
1. **#1 — Restore the ChatGPT GEO engine. ✅ Done 12-14 afternoon** (Omer chose `gpt-6.1-terra`; default changed in
   `track_geo.py` in this PR, both runs re-done and written). Original item:
   - **The change:** point `--openai-model` in `track_geo.py` at a supported model and re-run
     `track_geo.py --engines openai --force`.
   - **The decision:** use OpenAI's recommended `gpt-6.1-terra` or a cheaper current model. Measure the real cost on
     one run, the way the 10-12 run did, before making it the default.
   - **Why it beats the runner-up (editorial pitches):** ChatGPT is the engine whose CAD answers come from govtechlist.
     Without it we can't tell whether last week's submission works, and OUT-3 goes ungradable on 12-21. It is a code
     change I control, and nobody outside needs to act.
   - **Measure:** ChatGPT named per run back on the table next Monday. The model change breaks the line, so start a
     new baseline and don't compare across it.
2. **Confirm the govtechlist verification email** (Omer, 2 min). govtechlist checks email and domain first. The
   profile was submitted 12-08, so the ~5 business days end around 12-15. It isn't live yet: `/vendors/kabat-one/`
   returns 404. When it goes live, I add the OUT row (block D baseline 1.2 of 15) and send the inclusion request for
   `/best/cad-software-for-government/`. That request needs a public link showing a government customer, such as a
   C5 CDMX announcement.
3. **GEO-10: check why Claude's two runs are identical** (Claude, ~20 min). Run one question twice with the proxy
   bypassed for that test only. Don't change the scheduled job's routing. If it's the cache, send a no-cache header for
   `track_geo.py` so the second run is real.

**P1 — this month**
- **GEO-5 editorial roundups** (Omer / David Z, **10 weeks 🔴**, no movement). zipdo, wifitalents, gitnux and
  worldmetrics are 96 of Claude's CAD-block citations this week. The 10-22 pitch kit still applies.
- **Google AI report, Mondays** (Claude, manual): re-read totals, countries and the CAD rows. Query groups are not on
  our property yet. When they appear, record the CAD, C5 and 911 groups.
- **CAD pages in Google's AI answers:** all CAD pages together got ~16 AI clicks in four weeks, while
  `/es/resources/que-es-un-c5` alone got 18. That fits block D's 1–2 of 15 named. Same lever (GEO-5), so no separate
  item.
- **PIPE-6: fix the Slack brief's branch count** (Claude, carried).

**P2 — backlog**
- `centro de mando` (pos 7.7, buyer): title/H1 alignment test after the GEO work.
- Stale branches: 10 older than 7 days (§5). Omer decides delete or PR.
- AUTH-1 stays parked (21 weeks).

## 5. Operations & health

| Signal | Value | |
|---|---|---|
| Production | v2.463 (#77, Google AI baseline, merged 12-14) | ✅ |
| Production pushes this week | 11 | ✅ |
| Nightly e2e on main | 5 of 6 scheduled nights pass (12-08 → 12-13); 12-10 failed on `ECONNRESET` (network), not a site bug | ✅ |
| Striking distance (pos 5–15) | 75 | |
| GEO job | ran 07:30 → 09:07; ChatGPT 0/120, Gemini run 2 partial | ⚠️ |
| Master plan age | 62 days | ⚠️ stale |
| Branches not on main, > 7 days | 10 (`ipro-partnership` 236d … `feat/own-lead-form` 22d; `nextjs` 61 commits) | 🔴 |

**Outcome graded — OUT-4 (EN/ES header switcher, v2.456): worked.** The language-switcher test has passed in every
scheduled nightly run from 12-02 to 12-13. Before the fix it failed 3 of 3 tries. The one red night, 12-10,
failed in `pages.spec`/`seo.spec` on a reset connection, not in navigation.

## 6. Housekeeping

**Shipped this week:** v2.462 (Organization schema 2015 / 110 employees), v2.463 (Google AI baseline + Monday line).
Omer submitted govtechlist (12-08) and Rankite (12-07). Neither is live yet: `govtechlist.com/vendors/kabat-one/` is
404 and the Rankite search finds no Kabat One.

**Refuted / corrected**
- Withdrawn: this report first "corrected" last week's W49 17 AI sessions to 18. 17 was right; the 18 came from GA4's Sunday-start week (PIPE-7).
- Earlier reports counted Claude as "2 runs" (11-23, 11-30). Both weeks had identical pairs, so each was effectively
  one run (GEO-10).

**Carry-over**

| Item | Owner | Weeks | Status |
|---|---|---|---|
| AUTH-1 — backlink / authority program | Omer | 21 | blocked 🔴 (parked on purpose) |
| GEO-5 — K-Dispatch onto third-party CAD lists | Omer | **10** | open 🔴 — govtechlist submitted 12-08, awaiting verification; roundup pitches not sent |
| ~~GEO-11~~ ChatGPT GEO engine down | — | — | **closed same day**: `gpt-6.1-terra`, 12 / 13 of 60 named |
| GEO-10 — Claude GEO runs identical (suspected cache) | Claude | new | open |
| PIPE-6 — Slack brief branch count | Claude | 1 | open |
| ~~AI-2~~ user-triggered fetches | — | — | **closed**: W49 143, W50 163 |
| ~~BRAND-1~~ brand clicks soft | — | — | **closed**: W50 25 |
| ~~OPS-6~~ Anthropic credit for GEO | — | — | **closed**: Claude ran 2 × 60 on 12-14 |

Sources for the OpenAI model change: [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations),
[forum: gpt-5-mini shutdown 12-11](https://community.openai.com/t/will-gpt-5-mini-api-continue-working-after-its-scheduled-shutdown-on-december-11-2026/1428224).
