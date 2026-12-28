# The SEO team

One lead, five specialists. The lead sets priorities; a specialist does one job a week and stops.

| Who | When | Job | Ends in |
|---|---|---|---|
| **Intel** (the Intel persona's weekly scan) | Mon 07:00 | What competitors did, from the web. A script checks every quote on its source page and drops what it cannot find | Private brief, read by everyone below |
| **Lead** (`seo_director_run.py`) | Mon 09:30 | Reads the numbers, writes the report and this week's orders | PR with the report and `SEO/team-plan.json` |
| **GEO** (`geo_agent_run.py`) | Mon 11:30 | Get Kabat One named in AI answers | PR, one page |
| **SEO** | Tue 10:00 | One search fix on one page | PR, one page |
| **Writer** | Wed 10:00 | One week rewrites a page, the next week writes a new one | PR, one page |
| **Outreach** | Thu 10:00 | Pitches and follow-ups for the list sites behind AI answers | Private drafts |

Intel, SEO, Writer and Outreach run from `scripts/seo_team_run.py <role>`; shared rules are in `scripts/seo_team.py`.

## Rules
1. **One plan.** Orders come from `SEO/team-plan.json` once Omer has merged the lead's PR. With no order for the
   week, a specialist uses its own ranking and says so in its PR.
2. **One owner per page.** A changed page is off limits until the lead grades its result (6 weeks after the merge), and
   while an open PR touches it (PRs idle for 30 days count as parked). A page whose fix was graded "no lift" rests for six months. Checked by script, including changes made through
   shared copy files and metadata.
3. **CAD first.** SEO and Writer only pick pages and topics about dispatch, 911 and command centers.
4. **One open PR each** for GEO, SEO and Writer. No new work until Omer has answered the last.
5. **Codex reviews** every page change and can block it; it also reads every outreach draft. A blocked PR opens as a draft.
6. **Facts.** Kabat One facts come from `src/content/cad-vendor-facts.ts`, which no agent may edit, or from text already on
   the site. Competitor facts come from the site or from a verified Intel item, linked on the page.
7. **Omer decides.** No agent can merge, send, sign up or spend.

## What stays out of this repo, because it is public
Competitor briefs, outreach drafts and the contact tracker live in `~/kabatone-agents/O-output/`. The personas' own
notes hold business information. Three things keep them out:
- Roles that read the open web get no access to files. Roles that edit pages can read only their own copy of the repo.
- `scripts/competitor_pages.py` compares competitors' sitemaps with last week's and lists new CAD and 911 pages.
  The SEO agent, the Writer and the lead see the addresses only, as ideas and never as a source for a claim.
- Outreach receives each site's notes from the tracker and may not use an address listed in its `bounced` column.
- Agents receive only the checked quotes from Intel, not the scan's own summaries.
- Before any push, including the lead's report, a script compares the text with the private folder. Eight words in a row
  in common stop it.

The lead is the exception to the first point: it has a shell, so it relies on the last two.

## Merging
Every PR adds a changelog entry at the top, so two open at once will conflict there. Merge one, then ask Claude to
bring the other up to date.

## Schedule
Files are in `scripts/launchd/`. They run from `~/dev/k1-website`, so only what is on main runs. Agents take turns: if
several start together, each waits for the one before it. Logs: `~/Library/Logs/kabatone-<role>-agent.log`.
