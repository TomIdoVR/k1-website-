# KabatOne Weekly SEO + GEO — 2026-11-30

**Focus:** Search recovered: W48 clicks 157 (W47 122), so last week's dip was demand. The automated Slack brief put three
P0s on top and all three were wrong. Its data file had no GEO section, so it called GEO "91 days stale" the morning it
ran. It treated a rank-tracker query as a buyer and asked for a snippet rewrite where Google answers on the results
page. Omer decided to centralize: one analyst (this report) owns the plan; the Slack brief and the local orchestrator
become data-only. Phase 1 ships with this report (v2.453).

GSC 28d pull 11-30 (11-01 → 11-28) vs pull 11-23 · weekly GSC W45–W48 (W48 = Nov 22–28) · GA4 28d Nov 2 – Nov 29 ·
Vercel AI crawlers W45–W48 · GEO 11-30: 4 engines × 52 questions × 2 runs (Gemini run 1 not written, 1 of 52 failed) ·
rolling windows `SEO/audits/rolling-2026-11-30.json` · previous report `SEO/weekly-report-2026-11-23.md` ·
artifact https://claude.ai/artifact/JNPPBxqC7QihdZ6vvFo71v

---

## 1. Traffic

| Channel (28d) | Sessions | Prior 28d | Users | S/U | Bounce | Read |
|---|---|---|---|---|---|---|
| Organic Search | 889 | 961 | 686 | 1.30 | 44.2% | flat vs last week's 28d (876 / 673 users); −8% is vs the October-peak window |
| AI Assistant | 37 | 33 | 25 | 1.48 | 54.1% | small base (G9): Gemini 21 · ChatGPT 16 |
| Referral | 91 | 106 | 80 | 1.14 | 72.5% | bot signature, excluded |
| Direct | 2,204 | 2,114 | 2,094 | 1.05 | 81.6% | bot signature, excluded |

AI-referred weekly: 13 · 8 · 7 · 8 (W45–W48). Last 3 complete weeks average 7.7 vs 11.0 the 3 before. At ~8 a week a
couple of visits swing it: watch, not a decline. AI fetches inside chats held (W48 38).

## 2. Search

| Week | Clicks | Read |
|---|---|---|
| W45 | 181 | |
| W46 | 163 | |
| W47 | 122 | demand dip (11-23 report said 125; GSC has since revised) |
| **W48** | **157** | recovered |

- 28d clicks 623 vs 612, impressions 165.5k vs 162.9k. Average position 11.2 → 11.6.
- **Rank tracker went quiet ~Nov 20:** `motorola solutions alternatives` 301 → 3 impressions/week, `kabatone alternatives`
  123 → 0 (both denylisted v2.452). That explains the homepage and brand-impression slide and part of the position drift.
  Clicks on our own name held at 25. Not the Kabat One rename.

### CAD-2 verdict: closed, folded into GEO-5

`best-cad` weekly clicks 15 · 11 · 4 · 7 (W45–W48), position 10 → 11.2. The 11-02 on-page edits did not hold. GA4
shows 0 directory referrals and the CAD block in AI answers did not move (1–3 of 15 on every engine). The lever left is
editorial roundups (GEO-5). `/es/k-dispatch` 5.3 → 11.7 on 34 impressions: watch only.

Instrument gap: `geo-results.csv` stores only our URL, not the domains each engine cited, so whether the directory
listings appear as AI sources is unmeasurable today. Filed as GEO-9.

### Opportunities (score order, intent-labelled)

| Query | Pos | Impr 28d | Intent | Qualified potential |
|---|---|---|---|---|
| vms software | 12.1 | 1,369 | buyer · VMS in maintenance | 23 |
| centro de mando | 6.7 | 301 | buyer | 16 |
| video analytics software | 18.7 | 949 | buyer · VMS in maintenance | 12 |
| ai video analytics software | 10.8 | 344 | buyer · VMS in maintenance | 7 |
| computer aided dispatch software | 17.3 | 508 | buyer · −2.4 pos | 4 |
| looking for enterprise platform for port security | — | 314 | rank tracker ⛔ (denylisted v2.453) | 0 |
| que es un c4 · que es el c5 | 4–7 | — | informational ⛔ GEO only | 0 |

Zero-click page-one block: 18 of 50 (27 last pull); 6 improved position and still got none. Almost all AI video
analytics.

## 3. GEO

Named in the answer, of 52 questions (run 1 / run 2). Restated on all 52; the 11-23 report used the core 40.

| Engine | 11-16 | 11-23 | **11-30** | Read |
|---|---|---|---|---|
| ChatGPT | 10 / 12 | 17 / 12 | **12 / 11** | flat |
| Gemini | 12 / 12 | 10 (11-24) | **10* / 12** | measured again after the cap was raised |
| Perplexity | 12 / 12 | 4 / 3 | **10 / 9** | recovered; 11-23 was the instrument |
| Claude | 11 / 11 | 12 / 12 | **7 / 7** | fell (retrieved 38 → 33); one week, watch |

*Gemini run 1 named 10 of 51 answers; not written (partial-run rule). Block E (Mexico buyers, of 12): Perplexity 8 / 7,
ChatGPT 7 / 4, Gemini 6, Claude 5. Block D (CAD, of 15): 1–3 on every engine. Gemini sends 57% of AI visits.
Instrument scope (G10): named = in the answer text; retrieved-only not counted.

## 4. Plan

**P0 — this week**
1. **#1 (Claude, shipped v2.453) — centralize, phase 1.** One plan owner. The Slack brief's collector gains a `geo` block
   from `geo-results.csv` and uses the shared `is_serp_polling` denylist; the port-security query is denylisted; the
   local orchestrator runs data-only by default (`--ai` restores the LLM plan); the deterministic dashboard drops its
   unlabeled "could unlock ~N clicks". The cloud routine's prompt is changed to numbers-only after merge. Beats the
   runner-up (GEO-5 roundups) because it's fully in my control and stops wrong P0s reaching #marketing.
2. Refute the 11-30 Slack brief (below).

**P1 — this month**
- GEO-5 editorial CAD roundups — Omer / David Z, 8 weeks 🔴. Now the only CAD lever.
- ChatGPT business listing: profile created, domain verified, Omer did the ID check; confirm it left Draft.
- info@kabatone.com: on the site 12 times, nobody reads it. Route or replace (Omer).
- Centralize phases 2–3 (PLAN-3): outcome ledger, cited-domain capture (GEO-9), missed-run catch-up, analyst regression
  set, scheduled Monday director run.

**P2 — backlog**
`cctv video analytics` title test only if VMS leaves maintenance · OPS-1 retire the mailer · 10 branches with work not on
main + remote `nextjs` · GEO-3.

## 5. Operations & health

- **OPS-3 closed:** the 11-30 jobs pushed GEO, keyword, AI-crawler and traffic snapshots to `origin/main`.
- **PIPE-3 closed:** `origin/run` has the cloud brief for 11-09, 11-16, 11-23, 11-30.
- **GEO job 07:30 missed** (Mac off at 07:30, booted 07:49); started by hand 07:55, all four engines ran. launchd does not
  run a missed calendar slot after power-off. The 08:07 job's fallback covers it only if the Mac is on by then (PLAN-3).
- Production v2.452 (PR #66). Striking distance 97. Canonicals clean. Master plan 48 days old.

## 6. Housekeeping

**Shipped since 11-23:** v2.452 (denylist + report) · Gemini re-run 11-24 after the cap was raised · ChatGPT business
listing created and domain verified · v2.453 this report + centralize phase 1.

**Refuted / withdrawn:**
- Slack brief P0 "GEO 91 days stale" — GEO ran 11-23, 11-24 and 11-30; the collector JSON had no GEO data (fixed v2.453).
- Slack brief P0 "port-security page" — rank tracker (above), denylisted.
- Slack brief P0 "cctv video analytics snippet" — 605 impressions at pos ~2, real mixed traffic (124 mobile, US 220), 0
  clicks: answer-on-SERP pattern; VMS is in maintenance. P2 test at most.
- Slack brief "que es un c4" (informational) and "Organic Social −66%" (small base).
- My 11-23 GEO table used core-40 counts; restated here on 52 so weeks compare. My 11-23 caution on Perplexity was right:
  it recovered with no site change.

**Carry-over:** see `SEO/carry-over.md` (updated with this report).
