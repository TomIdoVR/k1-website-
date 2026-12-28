#!/usr/bin/env python3.11
"""Scheduled Monday director run (PLAN-3 phase 3).

The weekly analysis used to happen only when someone asked for it, so the plan depended on a
session being opened. This runs it every Monday after the data jobs:

    07:30  com.kabatone.seo-geo        GEO monitor (four engines)
    08:07  com.kabatone.seo-weekly     GSC/GA4/keyword/AI-crawler snapshots, data only
    09:30  com.kabatone.seo-director   THIS: regression preflight, then the director's analysis

What it does:
  1. Catch-up guard: skips if this week's run already happened (stamp file), so RunAtLoad after
     a powered-off Monday runs it once at the next login, never twice.
  2. Waits (up to 90 min) for this week's GEO and snapshot commits on origin/main; if they never
     arrive it runs anyway and tells the analyst which data is missing.
  3. Fresh worktree ~/dev/k1-director on branch seo/weekly-<date> from origin/main.
  4. Runs scripts/seo_regression.py and hands the result to the analyst.
  5. Runs the kabatone-seo-director skill headless (claude -p, Opus). The analyst may write only
     under SEO/ and the two changelog files; it cannot commit, push, deploy or message anyone.
  6. Commits, pushes the branch and opens a PR. It never merges: Omer reads the report and
     merges, which is the approval for anything in its plan.

    python3.11 scripts/seo_director_run.py --catch-up     # what launchd runs
    python3.11 scripts/seo_director_run.py --dry-run      # preflight + prompt, no model, no git
    python3.11 scripts/seo_director_run.py --force        # ignore the stamp
"""
import argparse
import json
import re
import shutil
import socket
import subprocess
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from claude_headless import CLAUDE, KEYCHAIN_SERVICE, auth_ok, env as claude_env  # noqa: E402
import codex_headless  # noqa: E402
import competitor_pages  # noqa: E402
import seo_team  # noqa: E402

JOB_REPO = Path.home() / 'dev' / 'k1-website'           # the data jobs' checkout (stays on main)
WORKTREE = Path.home() / 'dev' / 'k1-director'
STAMP = Path.home() / '.local' / 'state' / 'kabatone-seo' / 'seo-director.last'
LOG = Path.home() / 'Library' / 'Logs' / 'kabatone-seo-director.log'
GH = shutil.which('gh') or '/opt/homebrew/bin/gh'
PY = sys.executable
MODEL = 'claude-opus-5-5'
SLOT = (9, 30)                       # Monday 09:30
PREREQ_WAIT = 90 * 60                # seconds to wait for the 07:30 / 08:07 jobs' commits
ANALYST_TIMEOUT = 75 * 60
EXPECTED_GH_ACCOUNT = 'omercnaani'

ANALYST_TOOLS = [
    'Read', 'Grep', 'Glob', 'Skill', 'Agent',
    'Edit(SEO/**)', 'Write(SEO/**)', 'Edit(CHANGELOG.md)', 'Edit(changelog.html)',
    'Bash(python3.11:*)', 'Bash(git log:*)', 'Bash(git show:*)', 'Bash(git diff:*)',
    'Bash(git rev-list:*)', 'Bash(git for-each-ref:*)', 'Bash(git merge-base:*)',
    'Bash(git fetch:*)', 'Bash(git status:*)', 'Bash(git branch:*)', 'Bash(git rev-parse:*)',
    'Bash(curl:*)', 'Bash(ls:*)', 'Bash(cat:*)', 'Bash(head:*)', 'Bash(tail:*)', 'Bash(wc:*)',
    'Bash(grep:*)', 'Bash(sed -n:*)', 'Bash(ps:*)', 'Bash(launchctl list:*)',
    'Bash(launchctl print:*)', 'Bash(plutil:*)', 'Bash(date:*)', 'Bash(mkdir -p SEO/*)',
]

RULES = """UNATTENDED SCHEDULED RUN. Nobody is watching this session; Omer reads the result as a PR.
- Do the weekly analysis (skill sections A-E) and write the report. Do NOT execute section F:
  no site code changes, no deploys, no Slack/email/messages, no changes to scheduled jobs,
  no purchases or account actions. Every action goes into the plan with an owner instead.
- Files you may write: SEO/weekly-report-{date}.md (the report), SEO/carry-over.md,
  SEO/outcomes.csv (grade rows that are due, with evidence; add a row for anything shipped
  since the last report), any data file a collector script writes under SEO/, and one new
  entry at the top of CHANGELOG.md and of changelog.html (next version after the top entry;
  title "Weekly SEO report {date}").
- You lead a team (SEO/SEO-TEAM.md). Write this week's orders to SEO/team-plan.json, exactly:
  {{"week": "{monday}", "geo": {{"query": "", "why": ""}}, "seo": {{"page": "", "why": ""}},
  "writer": {{"mode": "refresh or new", "page": "", "topic": "", "why": ""}}, "outreach": {{"site": "", "why": ""}}}}
  Leave a field empty to let that specialist choose. geo.query must be a question from
  SEO/geo/geo-queries.txt. Never assign a page that has an ungraded row in SEO/outcomes.csv, or
  one page to two specialists. State the orders and reasons in the report's plan section.
- Do not git commit, push, open PRs or switch branches: the wrapper does that.
- No claude.ai artifact this week (unattended); say so in the report's source line.
- If a data pull fails, say so in the report and keep going with what you have. A report that
  admits a gap is worth more than none."""


def log(msg):
    line = f'[{datetime.now():%Y-%m-%d %H:%M:%S}] {msg}'
    print(line, flush=True)
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open('a') as f:
        f.write(line + '\n')


def sh(cmd, cwd=None, timeout=None, check=False, env=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, env=env)
    if check and r.returncode:
        raise RuntimeError(f'{" ".join(map(str, cmd[:4]))} failed: {r.stderr.strip()[:400]}')
    return r


def notify(title, msg):
    sh(['osascript', '-e', f'display notification {json.dumps(msg)} with title {json.dumps(title)}'])


def this_weeks_slot(now=None, hour=SLOT[0], minute=SLOT[1]):
    now = now or datetime.now()
    slot = (now - timedelta(days=now.weekday())).replace(hour=hour, minute=minute, second=0,
                                                          microsecond=0)
    return slot - timedelta(days=7) if slot > now else slot


def wait_for_network(host='api.anthropic.com', limit=300):
    end = time.time() + limit
    while time.time() < end:
        try:
            socket.create_connection((host, 443), timeout=5).close()
            return True
        except OSError:
            time.sleep(15)
    return False


def prereqs(monday):
    """Which of this week's data commits are on origin/main."""
    sh(['git', 'fetch', '-q', 'origin', '--prune'], cwd=JOB_REPO)
    geo = sh(['git', 'show', 'origin/main:SEO/geo/geo-results.csv'], cwd=JOB_REPO).stdout
    geo_latest = max(re.findall(r'^(\d{4}-\d{2}-\d{2})', geo, re.M), default='')
    # A bare date in --since means "that date at the current time of day"; pin it to midnight.
    snaps = sh(['git', 'log', 'origin/main', f'--since={monday} 00:00', '--format=%s'],
               cwd=JOB_REPO).stdout
    return {'geo_latest': geo_latest, 'geo_ok': geo_latest >= monday,
            'traffic_ok': 'weekly traffic report' in snaps,
            'keywords_ok': 'keyword rank snapshot' in snaps}


def make_worktree(branch, base='origin/main'):
    sh(['git', 'worktree', 'remove', '--force', str(WORKTREE)], cwd=JOB_REPO)
    sh(['git', 'worktree', 'prune'], cwd=JOB_REPO)
    sh(['git', 'branch', '-D', branch], cwd=JOB_REPO)
    sh(['git', 'worktree', 'add', '-q', '-b', branch, str(WORKTREE), base],
       cwd=JOB_REPO, check=True)


def regression():
    r = sh([PY, 'scripts/seo_regression.py', '--json'], cwd=WORKTREE, timeout=300)
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        return {'results': [], 'failed': -1, 'error': (r.stderr or r.stdout)[-800:]}


def charts(date):
    """Deterministic trend charts, drawn before the analyst so it embeds rather than invents them."""
    r = sh([PY, 'scripts/rolling_windows.py', '--out', f'SEO/audits/rolling-{date}.json'],
           cwd=WORKTREE, timeout=600)
    if r.returncode != 0:
        return f'rolling_windows.py failed: {(r.stderr or r.stdout)[-300:]}'
    r = sh([PY, 'scripts/seo_charts.py', '--date', date], cwd=WORKTREE, timeout=300)
    if r.returncode != 0:
        return f'seo_charts.py failed: {(r.stderr or r.stdout)[-300:]}'
    return ''


def build_prompt(date, monday, pre, reg, chart_err=''):
    missing = [k for k, ok in (('GEO results for this Monday', pre['geo_ok']),
                               ('weekly traffic snapshot', pre['traffic_ok']),
                               ('keyword rank snapshot', pre['keywords_ok'])) if not ok]
    reg_lines = '\n'.join(f"  {r['status']:<5} {r['id']} {r['claim']}"
                          + (f" -- {r['detail']}" if r['status'] in ('FAIL', 'known') else '')
                          for r in reg.get('results', [])) or f"  regression did not run: {reg.get('error')}"
    chart_line = (f'not generated -- {chart_err}. Say so in section 5 and do not draw charts by hand.'
                  if chart_err else
                  f'SEO/charts/{date}/charts.md is ready (SVGs + numbers tables, drawn by '
                  "scripts/seo_charts.py). Paste its contents unchanged right after the report's "
                  'source line, before section 1, and refer to the charts where the text discusses '
                  'a trend. Do not edit or redraw the SVGs.')
    when = f'Monday {date}' if date == monday else f'the week of Monday {monday} (catch-up run on {date})'
    return f"""Weekly SEO + GEO analysis and plan for kabatone.com, {when}.
Use the kabatone-seo-director skill and follow it: pull fresh data (section A), apply the
guardrails, reconcile with this week's Slack brief (origin/run SEO/audits/weekly-{monday}.md
if it exists), write the report in the skill's format, and clear the verification gate.

This morning's data jobs: GEO latest run {pre['geo_latest'] or 'none found'};
{'missing: ' + ', '.join(missing) + ' -- say so in section 5.' if missing else 'all snapshots are on origin/main.'}

Regression preflight (scripts/seo_regression.py), {reg.get('failed', '?')} unexpected failure(s):
{reg_lines}
Any FAIL is a pipeline bug that can corrupt numbers in this report: lead section 5 with it and
do not trust the affected figures. A FIXD line means an open carry-over item can be closed.

Trend charts: {chart_line}

{seo_team.intel_text(seo_team.intel())}
{competitor_pages.ideas()}

Also: grade every outcome-ledger row that seo_diff marks as due."""


def second_opinion(date):
    """Codex reads the finished report and argues with it. Goes into the PR text for Omer, not into
    the report: the analyst owns the plan, this is the other view. Never blocks the run."""
    out, err = codex_headless.codex(
        f'Read SEO/weekly-report-{date}.md, written by another AI, and check it against the data files '
        'it cites. Is the number one action the right one? What did it miss, overstate or get wrong? '
        'Give file and figure for every objection. If it is sound, say so briefly instead of inventing '
        'faults. answer = your verdict in at most four sentences.', codex_headless.OPINION, WORKTREE)
    if not out:
        log(f'codex second opinion: {err}')
        return f'\n**Second opinion (Codex):** did not run ({err[:120]})\n'
    return (f"\n**Second opinion (Codex, {out['confidence']} confidence):** {out['answer']}\n\n"
            f"Strongest objection: {out['strongest_objection']}\n")


def gh_account_ok():
    out = sh([GH, 'auth', 'status', '--active'], cwd=WORKTREE)
    return EXPECTED_GH_ACCOUNT in (out.stdout + out.stderr)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--catch-up', action='store_true', help='skip if this week already ran')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--base', default='origin/main', help='ref to branch from (testing only)')
    args = ap.parse_args()

    now = datetime.now()
    slot = this_weeks_slot(now)
    monday = slot.strftime('%Y-%m-%d')
    if args.catch_up and not args.force and STAMP.exists():
        last = STAMP.read_text().strip()
        if last >= monday:
            log(f'director run for week of {monday} already done ({last}); nothing to do')
            return 0
    if not wait_for_network():
        log('no network after 5 min; exiting (next login retries)')
        return 3

    ok, why = auth_ok()
    if not ok:
        # No stamp: the next login (RunAtLoad) retries once the login is fixed.
        log(f'claude cannot authenticate headless: {why}')
        if args.dry_run:
            log('dry run: continuing past the auth failure to show the preflight and prompt')
        else:
            notify('SEO director run blocked', 'Claude login expired. Run: claude setup-token, '
                   f'then store it in Keychain as {KEYCHAIN_SERVICE} (scripts/claude_headless.py).')
            return 4

    date = now.strftime('%Y-%m-%d')
    branch = f'seo/weekly-{date}'
    if sh(['git', 'ls-remote', '--exit-code', '--heads', 'origin', branch], cwd=JOB_REPO).returncode == 0:
        log(f'{branch} already exists on origin (manual run?); stamping and exiting')
        if not args.dry_run:
            STAMP.parent.mkdir(parents=True, exist_ok=True)
            STAMP.write_text(monday)
        return 0

    deadline = time.time() + (0 if args.dry_run else PREREQ_WAIT)
    while True:
        pre = prereqs(monday)
        if (pre['geo_ok'] and pre['traffic_ok']) or time.time() >= deadline:
            break
        log(f'waiting for this week\'s data jobs: {pre}')
        time.sleep(300)
    log(f'prerequisites: {pre}')

    if not args.dry_run:
        seo_team.wait_turn()
        STAMP.parent.mkdir(parents=True, exist_ok=True)
        STAMP.write_text(monday)          # written at start: a crash must not re-run all day
    make_worktree(branch, args.base)
    reg = regression()
    log(f"regression: {reg.get('failed')} unexpected failure(s)")
    chart_err = charts(date)
    log(f"charts: {chart_err or 'ok'}")
    prompt = build_prompt(date, monday, pre, reg, chart_err)
    if args.dry_run:
        print('\n--- PROMPT ---\n' + prompt + '\n--- RULES ---\n' + RULES.format(date=date, monday=monday))
        sh(['git', 'worktree', 'remove', '--force', str(WORKTREE)], cwd=JOB_REPO)
        sh(['git', 'branch', '-D', branch], cwd=JOB_REPO)
        return 0

    log(f'analyst run starting ({MODEL}, timeout {ANALYST_TIMEOUT // 60} min)')
    env = claude_env()
    try:
        r = sh([CLAUDE, '-p', prompt, '--model', MODEL, '--output-format', 'json',
                '--append-system-prompt', RULES.format(date=date, monday=monday), '--allowedTools', *ANALYST_TOOLS],
               cwd=WORKTREE, timeout=ANALYST_TIMEOUT, env=env)
        result = json.loads(r.stdout) if r.stdout.strip().startswith('{') else {}
        log(f"analyst finished: exit {r.returncode}, turns {result.get('num_turns')}, "
            f"cost {result.get('total_cost_usd')}")
    except subprocess.TimeoutExpired:
        log('analyst run timed out')

    report = WORKTREE / 'SEO' / f'weekly-report-{date}.md'
    if not report.exists():
        log(f'no report written ({report.name}); leaving worktree for inspection')
        notify('SEO director run failed', f'No report for {date}. See {LOG}')
        return 1

    orders = [r for r in ('geo', 'seo', 'writer', 'outreach')
              if any(v for k, v in seo_team.assignment(WORKTREE, r).items() if k != 'why')]
    log(f"orders for the team: {orders or 'none'}")

    # Only what the analyst was allowed to touch goes into the commit.
    sh(['git', 'add', '--', 'SEO', 'CHANGELOG.md', 'changelog.html'], cwd=WORKTREE, check=True)
    stray = sh(['git', 'status', '--porcelain'], cwd=WORKTREE).stdout
    stray = [l for l in stray.splitlines() if not l.startswith(('A ', 'M ', 'D ', 'R '))]
    version = re.search(r'##\s*\[(v?[\d.]+)\]', (WORKTREE / 'CHANGELOG.md').read_text())
    version = version.group(1) if version else ''
    focus = re.search(r'^\*\*Focus:\*\*\s*(.+?)(?:\n\n|\Z)', report.read_text(), re.S | re.M)
    focus = re.sub(r'\s+', ' ', focus.group(1)).strip() if focus else '(no focus line)'
    msg = f'SEO: weekly director report {date}' + (f' ({version})' if version else '')
    sh(['git', 'commit', '-q', '-m', msg + '\n\nScheduled run (scripts/seo_director_run.py).\n\n'
        'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'], cwd=WORKTREE, check=True)

    # The analyst has a shell and this repo is public: nothing from the private folder may go out.
    added = '\n'.join(l for l in sh(['git', 'show', '--format=', 'HEAD'], cwd=WORKTREE).stdout.splitlines() if l.startswith('+'))
    leaks = seo_team.private_leaks(added)
    if leaks:
        log(f'report matches private notes, not pushed: {leaks}')
        notify('SEO director run stopped', f'The report matches private notes. It is on local branch {branch}.')
        return 1
    if not gh_account_ok():
        log(f'gh active account is not {EXPECTED_GH_ACCOUNT}; committed locally, not pushed')
        notify('SEO director run', f'Report committed on {branch} but not pushed (gh account).')
        return 1
    push = sh(['git', 'push', '-q', '-u', 'origin', branch], cwd=WORKTREE)
    if push.returncode:
        log(f'push failed: {push.stderr.strip()[:300]}')
        notify('SEO director run', f'Report on {branch}, push failed. See log.')
        return 1
    reg_line = (f"{sum(r['status'] == 'pass' for r in reg.get('results', []))} pass, "
                f"{reg.get('failed')} fail, {sum(r['status'] == 'known' for r in reg.get('results', []))} known-open")
    body = (f'**Focus:** {focus}\n\nReport: `SEO/weekly-report-{date}.md`\n\n'
            f'- Regression preflight: {reg_line}\n'
            f"- Data jobs: GEO latest {pre['geo_latest']}, traffic snapshot "
            f"{'yes' if pre['traffic_ok'] else 'MISSING'}, keyword snapshot {'yes' if pre['keywords_ok'] else 'MISSING'}\n"
            + (f'- Files the analyst changed outside its allowed paths (not committed): {stray}\n' if stray else '')
            + (f"- Orders for the team: {', '.join(orders)}\n" if orders else
               '- **No orders for the team this week:** each specialist will use its own ranking.\n')
            + second_opinion(date)
            + '\nScheduled Monday director run. Nothing in this PR changes the site; merging it '
              'records the report, carry-over and outcome grades. Actions in the plan need their '
              'own approval.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)')
    pr = sh([GH, 'pr', 'create', '--base', 'main', '--head', branch,
             '--title', f'SEO: weekly director report {date}' + (f' ({version})' if version else ''),
             '--body', body], cwd=WORKTREE)
    url = pr.stdout.strip().splitlines()[-1] if pr.returncode == 0 else ''
    log(f'PR: {url or pr.stderr.strip()[:300]}')
    notify('SEO weekly report ready', url or f'{branch} pushed; PR creation failed')
    return 0 if url else 1


if __name__ == '__main__':
    sys.exit(main())
