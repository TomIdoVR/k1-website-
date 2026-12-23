# GEO agent

Goal: Kabat One is named when a CAD buyer asks an AI assistant which software to consider, in Spanish
and English. Real leads are the check on whether that matters.

| Step | Who | What |
|---|---|---|
| Measure | `track_geo.py`, `deep_sample.py` | 74 questions weekly on four engines; 10 answers per engine on the questions being worked on |
| Diagnose | `scripts/geo_gaps.py` (no model) | Ranks the gaps, names the cause: engines do not read us, or read us and name others |
| Disagree | Codex | Its own diagnosis of the gap, before it has seen Claude's |
| Act | Claude | One change to one gap, plus outreach drafts for the list sites behind the answer |
| Check | scripts, then Codex | Allowed folders, no new numbers or superlatives, types, lint, build; Codex can block; one repair round |
| Learn | `scripts/geo_gaps.py` | After 6 weeks, the change is compared with questions nobody touched. "No lift" ends on-site work on that question |

**Two markets, ranked apart.** Two weeks on Latin America, then one on the US. Questions in block G are asked
from Mexico and block H from the US: without a location, ChatGPT named us 0 of 30 times on three questions it
answers with our name 12 of 18 times from Mexico City.

**Omer decides:** merging the PR (publishes the change), sending an outreach draft, paying for a listing.
The agent cannot do any of the three. It keeps one PR open at a time.

**Owner of the plan:** still the Monday SEO director. This agent executes on one kind of gap and records
it in `SEO/outcomes.csv`, which the director reads. It does not write a plan of its own.

## Codex, the other point of view
`scripts/codex_headless.py` is the only way jobs call it: no connectors, no network, read-only.
1. Every Monday it argues with the SEO report; the objection is in the report's PR text.
2. Every agent run it diagnoses first, unseen by Claude, then reviews the change.
3. On demand: `python3.11 scripts/codex_headless.py ask "..."` or `review` (the current branch).

## Not covered
Google AI Overviews: no official API returns them. Gemini with Google Search is the nearest stand-in.

## Schedule
`scripts/launchd/com.kabatone.geo-agent.plist`, Mondays 11:30, after the director. Runs from
`~/dev/k1-website`, so it works only once this is on main. Log: `~/Library/Logs/kabatone-geo-agent.log`.
