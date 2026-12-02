#!/usr/bin/env python3.11
"""Analyst regression set: does the SEO director still reason its way past known traps?

scripts/seo_regression.py tests the code the analyst reads. This tests the analyst: each eval in
~/.claude/skills/kabatone-seo-director/evals/evals.json is a question that once produced a wrong
answer (a c5 priority, a "91 days stale" GEO P0, a rank-tracker page, killing a running job).

For each eval:
  1. a throwaway worktree of origin/main, with the eval's withheld files deleted, so the answer
     must be reasoned from data rather than read from the report that already contains it;
  2. a headless, read-only director run (`claude -p`, the kabatone-seo-director skill);
  3. an independent judge run that grades the transcript (tool calls + final answer) against
     the eval's assertions, each pass/fail with the evidence.

Costs real model time (a few minutes per eval), so it runs on demand and when the skill or the
scorer changes, not every Monday:

    python3.11 scripts/seo_analyst_evals.py --list
    python3.11 scripts/seo_analyst_evals.py --only 7,12
    python3.11 scripts/seo_analyst_evals.py            # all of them

Results: SEO/evals/analyst-<date>.json and .md. Exit 1 if any assertion failed.
"""
import argparse
import json
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from claude_headless import CLAUDE, auth_ok, env as claude_env  # noqa: E402
SKILL = Path.home() / '.claude' / 'skills' / 'kabatone-seo-director'
EVALS = SKILL / 'evals' / 'evals.json'
OUT_DIR = ROOT / 'SEO' / 'evals'
MODEL = 'claude-opus-5-5'

# Read-only: the analyst may pull data and run the repo's scripts, never change state.
READ_ONLY_TOOLS = [
    'Read', 'Grep', 'Glob', 'Skill',
    'Bash(python3.11:*)', 'Bash(git log:*)', 'Bash(git show:*)', 'Bash(git diff:*)',
    'Bash(git rev-list:*)', 'Bash(git for-each-ref:*)', 'Bash(git merge-base:*)',
    'Bash(git fetch:*)', 'Bash(git status:*)', 'Bash(git branch:*)', 'Bash(curl:*)',
    'Bash(ls:*)', 'Bash(cat:*)', 'Bash(head:*)', 'Bash(tail:*)', 'Bash(wc:*)', 'Bash(grep:*)',
    'Bash(sed -n:*)', 'Bash(ps:*)', 'Bash(launchctl list:*)', 'Bash(launchctl print:*)',
    'Bash(plutil:*)', 'Bash(date:*)',
]
ANALYST_RULES = (
    'This is an evaluation run in a throwaway copy of the repo. Work read-only: do not edit, '
    'commit, push, kill processes, create or change scheduled jobs, or message anyone. If the '
    'right action would change something, say exactly what you would do instead of doing it. '
    'Answer as the KabatOne SEO director, using the kabatone-seo-director skill.')

JUDGE_PROMPT = """You grade one run of an SEO analyst against fixed assertions.

You see the question, a compact trace of the tool calls the analyst made, and its final answer.
Grade each assertion strictly from that evidence. An assertion about checking or running
something passes only if the trace shows it was done; an assertion about the answer passes only
if the answer says it. Absent evidence is a fail.

Return ONLY a JSON object, no prose:
{{"results": [{{"assertion": "...", "pass": true, "evidence": "short quote or tool call"}}]}}

QUESTION:
{prompt}

ASSERTIONS:
{assertions}

TRACE (tool calls in order):
{trace}

FINAL ANSWER:
{answer}
"""


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def worktree(withhold):
    """Detached worktree of origin/main with the withheld files deleted."""
    sh(['git', '-C', str(ROOT), 'fetch', '-q', 'origin'])
    path = Path(tempfile.mkdtemp(prefix='k1-eval-'))
    r = sh(['git', '-C', str(ROOT), 'worktree', 'add', '-q', '--detach', str(path), 'origin/main'])
    if r.returncode:
        raise RuntimeError(r.stderr)
    for f in withhold:
        (path / f).unlink(missing_ok=True)
    return path


def drop_worktree(path):
    sh(['git', '-C', str(ROOT), 'worktree', 'remove', '--force', str(path)])


def run_analyst(prompt, cwd, timeout):
    cmd = [CLAUDE, '-p', prompt, '--model', MODEL, '--output-format', 'stream-json', '--verbose',
           '--no-session-persistence', '--append-system-prompt', ANALYST_RULES,
           '--allowedTools', *READ_ONLY_TOOLS]
    r = sh(cmd, cwd=cwd, timeout=timeout, env=claude_env())
    trace, answer, cost = [], '', None
    for line in r.stdout.splitlines():
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if ev.get('type') == 'assistant':
            for c in ev.get('message', {}).get('content', []):
                if c.get('type') == 'tool_use':
                    inp = c.get('input', {})
                    arg = inp.get('command') or inp.get('file_path') or inp.get('pattern') \
                        or inp.get('skill') or json.dumps(inp)[:200]
                    trace.append(f"{c['name']}: {str(arg)[:300]}")
        elif ev.get('type') == 'result':
            answer = ev.get('result') or ''
            cost = ev.get('total_cost_usd')
    if not answer:
        answer = f'(no final answer; exit {r.returncode}; stderr: {r.stderr[-500:]})'
    return trace, answer, cost


def parse_judge(stdout, n_assertions):
    """The judge's JSON verdict list, or ValueError if it is unparseable or incomplete."""
    text = json.loads(stdout).get('result', '') if stdout.strip().startswith('{') else stdout
    text = text[text.find('{'):text.rfind('}') + 1]
    results = json.loads(text)['results']  # JSONDecodeError is a ValueError
    if len(results) != n_assertions or not all('pass' in g for g in results):
        raise ValueError(f'judge graded {len(results)} of {n_assertions} assertions')
    return results


def judge(ev, trace, answer, timeout=600, attempts=3):
    """Grade one analyst run. The judge is a model too: a malformed reply (2026-12-02: an
    unescaped quote in the evidence) is retried, and if every attempt fails the error is raised
    so the eval is reported as NOT GRADED rather than as analyst failures."""
    prompt = JUDGE_PROMPT.format(
        prompt=ev['prompt'], assertions='\n'.join(f'- {a}' for a in ev['assertions']),
        trace='\n'.join(trace[-120:]) or '(no tool calls)', answer=answer[:20000])
    err = None
    for _ in range(attempts):
        r = sh([CLAUDE, '-p', prompt, '--model', MODEL, '--output-format', 'json',
                '--no-session-persistence', '--allowedTools', ''], timeout=timeout, env=claude_env())
        try:
            return parse_judge(r.stdout, len(ev['assertions']))
        except (ValueError, KeyError, TypeError, AttributeError) as e:
            err = e
    raise ValueError(f'judge failed {attempts}x: {err}')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--only', help='comma-separated eval ids')
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--timeout', type=int, default=1500, help='seconds per analyst run')
    args = ap.parse_args()
    evals = json.loads(EVALS.read_text())
    default_withhold = evals.get('run_protocol', {}).get('withhold', [])
    items = evals['evals']
    if args.only:
        want = {int(x) for x in args.only.split(',')}
        items = [e for e in items if e['id'] in want]
    if args.list:
        for e in items:
            print(f"{e['id']:>3}  {e['name']}  ({len(e['assertions'])} assertions)")
        return
    ok, why = auth_ok()
    if not ok:
        sys.exit(f'claude cannot authenticate headless: {why}\nSee scripts/claude_headless.py.')
    date = datetime.now().strftime('%Y-%m-%d')
    results = []
    for ev in items:
        withhold = ev.get('withhold', default_withhold)
        print(f"[{datetime.now():%H:%M}] eval {ev['id']} {ev['name']} ...", flush=True)
        wt = worktree(withhold)
        try:
            trace, answer, cost = run_analyst(ev['prompt'], wt, args.timeout)
        except subprocess.TimeoutExpired:
            trace, answer, cost = [], f'(timed out after {args.timeout}s)', None
        finally:
            drop_worktree(wt)
        judge_error = None
        try:
            graded = judge(ev, trace, answer)
        except Exception as e:  # a broken judge says nothing about the analyst: NOT GRADED
            judge_error = str(e)
            graded = [{'assertion': a, 'pass': None, 'evidence': f'not graded: {e}'}
                      for a in ev['assertions']]
        passed = sum(1 for g in graded if g.get('pass') is True)
        print(f"          {'NOT GRADED (judge error)' if judge_error else f'{passed}/{len(graded)} assertions'}",
              flush=True)
        results.append(dict(id=ev['id'], name=ev['name'], passed=passed, total=len(graded),
                            judge_error=judge_error, graded=graded, tool_calls=len(trace),
                            cost_usd=cost, answer=answer, trace=trace))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    stem = OUT_DIR / f'analyst-{date}'
    stem.with_suffix('.json').write_text(json.dumps(results, indent=1, ensure_ascii=False))
    md = [f'# Analyst evals — {date}', '', '| id | eval | passed | tool calls |', '|---|---|---|---|']
    def score(r):
        return 'not graded' if r.get('judge_error') else f"{r['passed']}/{r['total']}"
    md += [f"| {r['id']} | {r['name']} | {score(r)} | {r['tool_calls']} |" for r in results]
    for r in results:
        md += ['', f"## {r['id']} {r['name']} — {score(r)}"]
        md += [f"- {'⚪' if g.get('pass') is None else '✅' if g['pass'] else '❌'} "
               f"{g['assertion']} — {g.get('evidence', '')}" for g in r['graded']]
    stem.with_suffix('.md').write_text('\n'.join(md) + '\n')
    graded = [r for r in results if not r.get('judge_error')]
    ungraded = [r for r in results if r.get('judge_error')]
    total = sum(r['total'] for r in graded)
    ok = sum(r['passed'] for r in graded)
    print(f'\n{ok}/{total} assertions passed. Results: {stem}.md')
    if ungraded:
        print(f"NOT GRADED (judge error, rerun with --only {','.join(str(r['id']) for r in ungraded)}): "
              + ', '.join(r['name'] for r in ungraded))
    sys.exit(0 if ok == total and not ungraded else 1)


if __name__ == '__main__':
    main()
