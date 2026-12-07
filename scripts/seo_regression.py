#!/usr/bin/env python3.11
"""Regression set for the SEO/GEO program (PLAN-3 phase 3).

Every check here is a mistake that already reached a report or a Slack post. The case log
(~/.claude/skills/kabatone-seo-director/references/case-log.md) records why each one was wrong;
this file makes sure the code that feeds the analyst cannot quietly start making it again.

Deterministic, offline except where noted, ~2 seconds. It runs before every scheduled director
run (scripts/seo_director_run.sh) and on demand:

    python3.11 scripts/seo_regression.py          # table, exit 1 on any unexpected failure
    python3.11 scripts/seo_regression.py --json   # machine-readable

`known` marks a check that fails today because the bug is still open; it names the carry-over
item. When a known check starts passing, the run says so: close the item and drop the flag.

The analyst's judgement (the part a model does) is covered by the skill's evals, not here:
~/.claude/skills/kabatone-seo-director/evals/evals.json, run with scripts/seo_analyst_evals.py.
"""
import argparse
import csv
import hashlib
import importlib.util
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
sys.path.insert(0, str(ROOT / 'SEO' / 'geo'))


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


swa = _load('swa', ROOT / 'scripts' / 'seo_weekly_agent.py')
CASES = []


def case(cid, source, claim, known=None):
    """Register a check. `claim` is the wrong statement the check prevents."""
    def wrap(fn):
        CASES.append(dict(id=cid, source=source, claim=claim, known=known, fn=fn))
        return fn
    return wrap


def expect(cond, detail):
    if not cond:
        raise AssertionError(detail)


# ── Intent: volume is not opportunity ─────────────────────────────────────────────────────

@case('R1', 'case-log #2, #4', '"c5 is the biggest opportunity on the site"')
def _():
    for q in ('c5', 'c5 mapa', 'camaras de videovigilancia c5', 'camara del c5'):
        expect(swa.query_intent(q) == 'navigational', f'{q!r} -> {swa.query_intent(q)}')
        expect(swa.business_value(q) <= 0.2, f'{q!r} business_value {swa.business_value(q)}')


@case('R2', 'case-log #4', '"que significa c4 y c5" scores as a buyer at 2.5')
def _():
    for q in ('que significa c4 y c5', 'que es un c4', 'que es el c5'):
        expect(swa.query_intent(q) == 'informational', f'{q!r} -> {swa.query_intent(q)}')


@case('R3', 'case-log #4', 'brand terms compete in the opportunity queue')
def _():
    brief = _load('wb', ROOT / 'scripts' / 'weekly_brief.py')
    for q in ('grupo kabat', 'kabatone', 'kabat one'):
        expect(swa.query_intent(q) == 'navigational', f'{q!r} -> {swa.query_intent(q)}')
        expect(brief.is_brand(q), f'{q!r} not brand in weekly_brief')


@case('R4', 'report 11-23, 11-30 (PIPE-5)', 'a rank-tracker query is a buyer worth a new page')
def _():
    brief = _load('wb', ROOT / 'scripts' / 'weekly_brief.py')
    for q in ('looking for enterprise platform for port security',
              'motorola solutions alternatives', 'kabatone alternatives'):
        expect(swa.is_serp_polling(q), f'{q!r} missing from the shared denylist')
        # 11-30: port security had a tablet share, so the profile rule alone let it through.
        expect(brief.is_synthetic(314, 0, 0.0, 0.82, query=q), f'{q!r} not synthetic in the brief')


@case('R5', 'report 11-30 refutation', 'real mixed traffic gets thrown out as a bot')
def _():
    brief = _load('wb', ROOT / 'scripts' / 'weekly_brief.py')
    q = 'cctv video analytics'
    expect(not swa.is_serp_polling(q), f'{q!r} wrongly denylisted')
    expect(not brief.is_synthetic(605, 0, 2.2, 0.6, query=q), f'{q!r} flagged synthetic')


@case('R6', 'case-log #6, G8', 'the qualified potential of a non-buyer row is a real number')
def _():
    sd = _load('seo_diff', ROOT / 'scripts' / 'seo_diff.py')
    pull = sorted((ROOT / 'SEO').glob('gsc-fresh-*.json'))[-1]
    opps = sd.opportunities(json.loads(pull.read_text()))
    expect(opps, f'no opportunities computed from {pull.name}')
    bad = [o['query'] for o in opps if o['intent'] in ('navigational', 'polling', 'acronym')
           and o['potential_clicks_qualified']]
    expect(not bad, f'non-buyer rows with qualified potential: {bad[:5]}')
    expect(opps == sorted(opps, key=lambda o: -o['score']), 'opportunities not ranked by score')


@case('R7', 'case-log #6, G8', 'the dashboard headlines a summed "~N extra clicks" figure')
def _():
    rep = _load('wr', ROOT / 'scripts' / 'weekly_report.py')
    opp = lambda q, i, p: dict(query=q, intent=i, impressions=5000, position=8.0, ctr_pct=0.1,
                               expected_ctr_pct=4.0, score=40.0, cluster='x',
                               potential_clicks=p, potential_clicks_qualified=0 if i != 'buyer' else p)
    data = _fixture_brief([opp('c5', 'navigational', 209), opp('vms software', 'buyer', 23)])
    html = rep.render_html(data, '', '', 'none', '2026-12-01')
    expect('unlock' not in html.lower(), '"unlock" figure is back in the dashboard')
    expect('+209' not in html, 'raw potential of a navigational row is printed')
    expect(re.search(r'\+23 · buyer', html), 'buyer row lacks its intent label')


# ── GEO: read the instrument, not a document about it ────────────────────────────────────

@case('R8', 'report 11-30 (PIPE-5)', '"GEO is 91 days stale" the morning it ran')
def _():
    brief = _load('wb', ROOT / 'scripts' / 'weekly_brief.py')
    path = ROOT / 'SEO' / 'geo' / 'geo-results.csv'
    newest = max(r['date'][:10] for r in csv.DictReader(path.open()))
    geo = brief.pull_geo_context(path)
    expect(geo['available'] and geo['source'] == 'SEO/geo/geo-results.csv', f'geo block: {geo}')
    expect(geo['latest_run'] == newest, f'brief says {geo["latest_run"]}, csv has {newest}')


@case('R9', 'G10, report 10-05', 'one engine run is a trend; "retrieved" counts as "named"')
def _():
    sd = _load('seo_diff', ROOT / 'scripts' / 'seo_diff.py')
    g = sd.geo_results()
    expect(g['available'], 'geo_results unavailable')
    for eng, e in g['engines'].items():
        expect(len(e['runs']) >= 1 and 'named_min' in e and 'named_max' in e,
               f'{eng}: no run range reported')
        for r in e['runs']:
            expect(r['named'] <= r['retrieved'], f'{eng} run {r["run"]}: named > retrieved')


@case('R10', 'GEO-9 (v2.454)', 'which sites the engines cite is unmeasurable')
def _():
    tg = _load('track_geo', ROOT / 'SEO' / 'geo' / 'track_geo.py')
    got = tg.domains_of(['https://www.g2.com/products/x', 'https://vertexaisearch.cloud.google.com/r/1',
                         'https://gitnux.org/best-cad', 'https://g2.com/other'])
    expect(got == ['g2.com', 'gitnux.org'], f'domains_of -> {got}')


# ── Schedules: a missed Monday is caught up, never doubled ───────────────────────────────

@case('R11', 'report 11-30 (Mac off at 07:30)', 'a missed Monday slot stays missed, or runs twice')
def _():
    tg = _load('track_geo', ROOT / 'SEO' / 'geo' / 'track_geo.py')
    mon = datetime(2026, 11, 30)
    expect(tg.this_weeks_slot(mon.replace(hour=7, minute=29)) == datetime(2026, 11, 23).date(),
           'Monday 07:29 should still belong to last week')
    expect(tg.this_weeks_slot(mon.replace(hour=7, minute=30)) == mon.date(),
           'Monday 07:30 should be this week')
    expect(tg.this_weeks_slot(datetime(2026, 12, 3, 12)) == mon.date(),
           'Thursday should map to that week\'s Monday')
    src = (ROOT / 'scripts' / 'seo_weekly_agent.py').read_text()
    expect("'--catch-up'" in src.split('def _run_geo_monitor')[1].split('\ndef ')[0],
           'orchestrator calls track_geo without --catch-up (would re-run Monday\'s GEO set)')


@case('R12', 'report 11-30 (centralize)', 'the orchestrator writes its own LLM plan by default')
def _():
    src = (ROOT / 'scripts' / 'seo_weekly_agent.py').read_text()
    expect(re.search(r"if not args\.ai or args\.no_ai:", src), 'data-only default is gone')


# ── Ledgers: the analyst grades, the tools never do ──────────────────────────────────────

@case('R13', 'outcome ledger (v2.454)', 'a tool silently grades its own actions')
def _():
    sd = _load('seo_diff', ROOT / 'scripts' / 'seo_diff.py')
    path = ROOT / 'SEO' / 'outcomes.csv'
    before = hashlib.sha256(path.read_bytes()).hexdigest()
    out = sd.outcomes(live=False)
    expect(out['available'], 'outcomes unavailable')
    expect(hashlib.sha256(path.read_bytes()).hexdigest() == before, 'outcomes() modified outcomes.csv')
    cols = set(next(csv.reader(path.open())))
    need = {'id', 'shipped', 'version', 'change', 'target', 'metric', 'expected', 'baseline',
            'check_after', 'measured', 'verdict'}
    expect(need <= cols, f'outcomes.csv missing {need - cols}')
    for r in out['rows']:
        expect(re.fullmatch(r'\d{4}-\d{2}-\d{2}', r['check_after']), f'{r["id"]}: bad check_after')


# ── Already tried: settled decisions stay settled ────────────────────────────────────────

@case('R14', 'case-log #1 (v2.314)', '"turn on trailingSlash: true" (breaks /api/slack/events)')
def _():
    cfg = (ROOT / 'next.config.ts').read_text()
    expect(not re.search(r'trailingSlash\s*:\s*true', cfg), 'trailingSlash: true is in next.config.ts')


# ── Open bugs, tracked so the fix is noticed ─────────────────────────────────────────────

@case('R15', 'GEO-3', 'a quoted-literal academic query scores as a buyer')
def _():
    q = '"traffic management system" "11 ktco2e"'
    expect(swa.query_intent(q) != 'buyer', f'{q!r} -> {swa.query_intent(q)}')


@case('R16', 'SCORER-4', 'a citizen asking whether 911 works in Chile scores as a buyer')
def _():
    for q in ('911 chile', 'el 911 funciona en chile', 'chile 911', 'existe el 911 en chile'):
        expect(swa.query_intent(q) != 'buyer', f'{q!r} -> {swa.query_intent(q)}')
    for q in ('911 cad', 'software de despacho 911', 'sistema 911'):
        expect(swa.query_intent(q) == 'buyer', f'buyer query {q!r} -> {swa.query_intent(q)}')


def _fixture_brief(opps):
    """A real brief (the 11-30 cloud run, from origin/run) with its opportunities replaced."""
    data = json.loads((ROOT / 'scripts' / 'fixtures' / 'weekly-brief-2026-11-30.json').read_text())
    data['search']['opportunities'] = opps
    return data


def run():
    results = []
    for c in CASES:
        try:
            c['fn']()
            ok, detail = True, ''
        except Exception as e:  # an exception is a failure with its message
            ok, detail = False, f'{type(e).__name__}: {e}'
        status = ('xpass' if ok else 'known') if c['known'] else ('pass' if ok else 'FAIL')
        results.append(dict(id=c['id'], source=c['source'], claim=c['claim'],
                            known=c['known'], status=status, detail=detail[:300]))
    return results


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()
    res = run()
    failed = [r for r in res if r['status'] == 'FAIL']
    if args.json:
        print(json.dumps({'results': res, 'failed': len(failed)}, indent=1))
    else:
        for r in res:
            mark = {'pass': 'ok  ', 'FAIL': 'FAIL', 'known': 'open', 'xpass': 'FIXD'}[r['status']]
            print(f"{mark} {r['id']:<4} {r['claim']}  [{r['source']}]")
            if r['status'] == 'FAIL' or r['status'] == 'known':
                print(f"          {r['detail']}" + (f"  (open item {r['known']})" if r['known'] else ''))
            if r['status'] == 'xpass':
                print(f"          now passes: close {r['known']} and drop the known flag")
        print(f"\n{sum(r['status'] == 'pass' for r in res)} pass, {len(failed)} fail, "
              f"{sum(r['status'] == 'known' for r in res)} known-open, "
              f"{sum(r['status'] == 'xpass' for r in res)} newly fixed")
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
