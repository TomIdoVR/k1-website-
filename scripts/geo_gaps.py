#!/usr/bin/env python3.11
"""Which buyer questions are we losing, why, and did the last fix work? Deterministic, no model.

Diagnose: for every CAD buyer question (blocks D, E, G, H) over the last WINDOW days, how often an AI
answer names Kabat One, how often it read our site, who is named instead and which third-party
sites the answer was built from. The cause decides the action:

    won            named in half the answers or more           leave it alone
    not_read       engines rarely read any page of ours        on-site: a page that answers it
    read_not_named they read us and still name others          on-site: say who we are and for whom;
                                                               off-site when list sites feed the answer
    no_location    Spanish, names no country, asked without a location: not reliable, see block G
    offsite_only   an on-site fix was already graded "no lift" stop rewriting the page, go to the lists

Grade: a fix is judged against the questions nobody touched. If every question rose, the engines
changed, not our page. Suggests a verdict; the analyst writes it into SEO/outcomes.csv.

    python3.11 scripts/geo_gaps.py            # ranked table + grades
    python3.11 scripts/geo_gaps.py --json
"""
import argparse
import collections
import csv
import json
import math
import re
import subprocess
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEO = ROOT / 'SEO' / 'geo'
FOCUS = set('DEGH')         # CAD is the 2027 focus; other blocks are reported elsewhere
WINDOW = 21                 # days of answers a diagnosis looks at
SETTLE = 14                 # days after shipping before answers count: engines must re-read the page
CHECK_WEEKS = 6             # weeks live before a verdict
MIN_AFTER = 24              # answers needed after a fix before any verdict
MIN_CONTROLS = 8            # untouched questions needed to know what the engines did on their own
LISTS = {'gitnux.org', 'zipdo.co', 'worldmetrics.org', 'wifitalents.com', 'govtechlist.com',
         'rankite.com', 'civiciq.com', 'criticalcommunicationsreview.com', 'sourceforge.net',
         'slashdot.org', 'g2.com', 'capterra.com', 'getapp.com', 'softwareadvice.com',
         'featuredcustomers.com', 'govlaunch.com', 'devopsschool.com', 'toolsinfo.com',
         'wplegible.com'}
# A question that asks for vendors can name us; one that asks what CAD is mostly cannot.
_VENDOR = re.compile(r'alternativ|empresas|proveedor|\bmejor|\bbest\b|software|sistemas? de despacho 911$|'
                     r'plataforma', re.I)
_SPANISH = re.compile(r'[¿ñ]|despacho|alternativas|sistema|municip', re.I)
_PLACE = re.compile(r'méxico|colombia|latinoam|norma técnica|sismed|\bc[245]\b', re.I)


def market(block, q):
    """'us' or 'latam'. The two are ranked apart: scored together, one would always crowd out the other."""
    return 'us' if block == 'H' or (block == 'D' and not _SPANISH.search(q) and 'polícia' not in q) else 'latam'


def load(geo=GEO):
    """Weekly and deep answers as one list, each with its cited domains."""
    src = {}
    p = geo / 'geo-sources.csv'
    if p.exists():
        for r in csv.DictReader(p.open(newline='')):
            src[r['date'], r['engine'], r['run'], r['query']] = r['domains']
    rows = []
    for r in csv.DictReader((geo / 'geo-results.csv').open(newline='')):
        r['domains'] = src.get((r['date'], r['engine'], r.get('run') or '1', r['query']), '')
        rows.append(r)
    p = geo / 'geo-deep.csv'
    if p.exists():
        rows += csv.DictReader(p.open(newline=''))
    return rows


def ledger(path=ROOT / 'SEO' / 'outcomes.csv'):
    return [r for r in csv.DictReader(path.open(newline='')) if r['target_type'] == 'geo_query']


def wilson(k, n, z=1.96):
    """95% range for a rate. 0 of 8 is "0 to 32%", which is why single runs prove nothing."""
    if not n:
        return 0.0, 1.0
    p, d = k / n, 1 + z * z / n
    c, h = p + z * z / (2 * n), z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return max(0.0, (c - h) / d), min(1.0, (c + h) / d)


def named(rows):
    return sum(r['named_in_answer'] == 'Y' for r in rows), len(rows)


def rate(rows):
    """Named share as the mean of per-engine shares, so an engine sampled more often (or one that
    dropped out of a run) does not move the number."""
    by = collections.defaultdict(list)
    for r in rows:
        by[r['engine']].append(r['named_in_answer'] == 'Y')
    return sum(sum(v) / len(v) for v in by.values()) / len(by) if by else 0.0


def gaps(rows, outcomes, window=WINDOW):
    latest = max(r['date'] for r in rows)
    since = (date.fromisoformat(latest) - timedelta(days=window)).isoformat()
    by = collections.defaultdict(list)
    for r in rows:
        if r['block'] in FOCUS and r['date'] > since:
            by[r['block'], r['query']].append(r)
    waiting = {o['target'] for o in outcomes if not o['verdict'].strip()}
    failed = {o['target'] for o in outcomes if o['verdict'].strip() in ('no lift', 'worse')}
    out = []
    for (block, q), rs in by.items():
        k, n = named(rs)
        lo, hi = wilson(k, n)
        share = rate(rs)
        read = sum(r['in_source_set'] == 'Y' for r in rs) / n
        with_src = [set(r['domains'].split(';')) - {''} for r in rs if r['domains']]
        lists = sum(bool(d & LISTS) for d in with_src) / len(with_src) if with_src else 0.0
        doms = collections.Counter(d for ds in with_src for d in ds if d != 'kabatone.com')
        comps = collections.Counter(c for r in rs for c in r['competitors'].split('; ') if c)
        pages = collections.Counter(re.sub(r'[?#].*', '', r['kabatone_url']) for r in rs if r['kabatone_url'])
        # Spanish, no country, asked from nowhere: a low estimate of what a Mexican buyer sees.
        blind = block not in 'GH' and _SPANISH.search(q) and not _PLACE.search(q)
        cause = ('won' if share >= .5 else 'no_location' if blind else 'offsite_only' if q in failed
                 else 'not_read' if read < .3 else 'read_not_named')
        # Room to improve x how reachable x whether a win can name a vendor.
        score = (1 - share) * (.4 + .6 * read) * (1 if _VENDOR.search(q) else .5)
        per = {e: '{}/{}'.format(*named([r for r in rs if r['engine'] == e]))
               for e in sorted({r['engine'] for r in rs})}
        out.append({'query': q, 'block': block, 'market': market(block, q), 'named': k, 'answers': n, 'share': round(share, 3),
                    'range': [round(lo, 2), round(hi, 2)], 'read_share': round(read, 2),
                    'list_site_share': round(lists, 2), 'cause': cause,
                    'status': 'waiting for results' if q in waiting else 'open',
                    'score': 0 if cause in ('won', 'no_location') or q in waiting else round(score, 3),
                    'engines': per, 'top_sources': doms.most_common(8),
                    'list_sites': [(d, c) for d, c in doms.most_common() if d in LISTS][:6],
                    'named_instead': comps.most_common(4), 'our_pages': pages.most_common(3)})
    return sorted(out, key=lambda g: -g['score'])


def live_since(outcome, repo=ROOT, ref='origin/main'):
    """The day the change reached main, which is when it went live, or None if that cannot be
    established. `shipped` is only the day the PR was written, and a PR can wait for weeks while the
    old page is still up, so it is never used as a stand-in."""
    r = subprocess.run(['git', 'log', '--first-parent', '--diff-merges=first-parent', '--no-patch',
                        '--date=short-local', '--format=%cd', f"-S{outcome['id']},", ref, '--', 'SEO/outcomes.csv'],
                       cwd=repo, capture_output=True, text=True)
    days = [d for d in r.stdout.split() if re.fullmatch(r'\d{4}-\d\d-\d\d', d)]
    return max(days[-1], outcome['shipped']) if days and not r.returncode else None


def _side(cells, dates):
    """Mean of the daily rates over `dates`, and its variance. Each day counts once, so extra
    samples on one good day do not become the answer. (k+1)/(n+2) in the variance: with the raw
    rate, 0 of 10 would claim to be known exactly."""
    m = v = 0.0
    for d in dates:
        k, n = cells[d]
        m += k / n
        p = (k + 1) / (n + 2)
        v += p * (1 - p) / n
    return m / len(dates), v / len(dates) ** 2


def grade(rows, outcome, touched, live, today=None):
    """Before/after for one fix, minus the change on untouched questions.

    Like for like: same engine, same dates, every question counted once. An engine takes part only
    if the target and at least MIN_CONTROLS untouched questions were asked on it, on shared dates,
    before and after. The noise term includes how much untouched questions drift on their own, so
    an ordinary swing is not called a win."""
    target = outcome['target']
    res = {'id': outcome['id'], 'target': target, 'live_since': live, 'due': None, 'answers_after': 0,
           'engines': [], 'controls': 0, 'control_points': None, 'net_points': None}
    if not live:
        return dict(res, suggest='not live yet')
    day = date.fromisoformat(live)
    lo, hi = (day - timedelta(days=28)).isoformat(), (day - timedelta(days=1)).isoformat()
    after = (day + timedelta(days=SETTLE)).isoformat()
    res['due'] = due = (day + timedelta(weeks=CHECK_WEEKS)).isoformat()
    c = collections.defaultdict(lambda: [0, 0])          # (side, engine, query, date) -> k, n
    for r in rows:
        side = 0 if lo <= r['date'] <= hi else 1 if r['date'] >= after else None
        if side is not None and r['block'] in FOCUS and (r['query'] == target or r['query'] not in touched):
            x = c[side, r['engine'], r['query'], r['date']]
            x[0] += r['named_in_answer'] == 'Y'
            x[1] += 1
    tree = collections.defaultdict(lambda: collections.defaultdict(dict))
    for (side, e, q, d), kn in c.items():
        tree[side, e][q][d] = kn
    use = {}
    for e in sorted({e for _, e in tree}):
        days, ok = [], None
        for side in (0, 1):
            qs = tree[side, e]
            # Dates on which this engine answered the target and enough untouched questions.
            ds = [d for d in qs.get(target, {}) if sum(d in v for q, v in qs.items() if q != target) >= MIN_CONTROLS]
            full = {q for q, v in qs.items() if q != target and ds and all(d in v for d in ds)}
            ok = full if ok is None else ok & full
            days.append(ds)
        if all(days) and len(ok) >= MIN_CONTROLS:
            use[e] = (days, ok)
    ctrl = set.intersection(*(ok for _, ok in use.values())) if use else set()

    def change(q):
        d = v = 0.0
        for e, (days, _) in use.items():
            (m0, v0), (m1, v1) = (_side(tree[s, e][q], days[s]) for s in (0, 1))
            d, v = d + m1 - m0, v + v0 + v1
        return d / len(use), v / len(use) ** 2
    n_after = sum(tree[1, e][target][d][1] for e, (days, _) in use.items() for d in days[1])
    res.update(answers_after=n_after, engines=list(use), controls=len(ctrl))
    if (today or date.today().isoformat()) < due:
        return dict(res, suggest='too early')
    if len(ctrl) < MIN_CONTROLS:
        return dict(res, suggest='not enough untouched questions to compare')
    if n_after < MIN_AFTER:
        return dict(res, suggest='too few answers')
    d, v = change(target)
    cs = [change(q) for q in ctrl]
    mean = sum(x for x, _ in cs) / len(cs)
    var = sum((x - mean) ** 2 for x, _ in cs) / (len(cs) - 1)
    drift = max(0.0, var - sum(x for _, x in cs) / len(cs))
    net, se = d - mean, math.sqrt(v + drift + var / len(cs))
    # d > 0: a question stuck at zero cannot fall with the others, and that is not a win.
    suggest = ('worked' if d > 0 and net / se > 1.64 else 'worse' if net / se < -1.64
               else 'no lift' if d <= 0 or net < .1 else 'inconclusive')
    return dict(res, suggest=suggest, points=round(100 * d, 1), net_points=round(100 * net, 1),
                control_points=round(100 * mean, 1))


VERDICTS = ('worked', 'worse', 'no lift', 'inconclusive')     # anything else: do not grade yet


def grades(rows, outcomes):
    touched = {o['target'] for o in outcomes}
    return [grade(rows, o, touched, live_since(o)) for o in outcomes if not o['verdict'].strip()]


def current(query, rows=None):
    """Named share in percent on the question's latest date, for the outcome ledger."""
    rs = [r for r in (rows or load()) if r['query'] == query]
    if not rs:
        return None, None
    last = max(r['date'] for r in rs)
    return round(100 * rate([r for r in rs if r['date'] == last]), 1), last


def describe(x):
    if x['suggest'] not in VERDICTS:
        s = f"Not gradable: {x['suggest']}"
        return s + (f" (live {x['live_since']}, due {x['due']}, {x['answers_after']} usable answers since)" if x['due'] else '')
    return (f"Live {x['live_since']}. Named share {x['points']:+} points; {x['controls']} untouched questions "
            f"{x['control_points']:+}; net {x['net_points']:+} on {', '.join(x['engines'])}. Suggest: {x['suggest']}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    rows, led = load(), ledger()
    gs, gr = gaps(rows, led), grades(rows, led)
    if a.json:
        print(json.dumps({'gaps': gs, 'grades': gr}, indent=1, ensure_ascii=False))
        return 0
    print(f"{'score':>5}  {'named':>7}  {'95% range':>9}  read  lists  cause           market  question")
    for g in gs:
        lo, hi = g['range']
        print(f"{g['score']:>5.2f}  {g['named']:>3}/{g['answers']:<3}  {lo:>4.0%}-{hi:<4.0%}  "
              f"{g['read_share']:>4.0%}  {g['list_site_share']:>5.0%}  {g['cause']:<14}  {g['market']:<6}  {g['query'][:70]}"
              + (f"  [{g['status']}]" if g['status'] != 'open' else ''))
    for x in gr:
        print(f"\n{x['id']} {x['target'][:60]}: {describe(x)}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
