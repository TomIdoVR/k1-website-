#!/usr/bin/env python3.11
"""
KabatOne — cross-pull SEO/GEO diff.

Everything in the weekly report that requires COMPARING things rather than reading a
single file. That comparison work is where the errors have historically been: movers
hand-diffed between two JSONs, a channel called "declining" off sessions alone while
its user count rose, carry-over counts read out of last week's prose.

It deliberately does not re-implement what already exists -- clusters, opportunity
scoring and the GA4 pull live in seo_weekly_agent.py, and the zero-click block lives in
weekly_brief.py. This imports the shared scorer so a single definition of intent and
expected CTR governs every pipeline.

Usage:
  python3.11 scripts/seo_diff.py                          # newest two SEO/gsc-fresh-*.json
  python3.11 scripts/seo_diff.py --cur A.json --prior B.json
  python3.11 scripts/seo_diff.py --json out.json          # also write machine-readable
  python3.11 scripts/seo_diff.py --no-ga4                 # skip the GA4 pull (offline/fast)
  python3.11 scripts/seo_diff.py --no-vercel              # skip the AI-crawler pull (Vercel CLI)
  python3.11 scripts/seo_diff.py --ai-crawlers-only       # just update ai-crawler-history.csv
"""
from __future__ import annotations
import argparse, glob, json, os, re, subprocess, sys, collections
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from seo_weekly_agent import expected_ctr, business_value, query_intent, assign_cluster  # noqa: E402
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ga4_production import production_only  # GA4 reports count kabatone.com only

MOVER_MIN_DELTA = 1.5
MOVER_MIN_IMPR = 50
MONEY_PAGES = ('/k-dispatch', '/k-video', '/k-safety', '/k-traffic')


# ---------- loading -------------------------------------------------------------

def _rows(pull, key):
    """GSC pull shapes drifted over time: striking_distance is a dict with a 'rows'
    key, top_queries_by_impressions is a bare list. Normalise both."""
    v = pull.get(key)
    if v is None:
        return []
    return v.get('rows', []) if isinstance(v, dict) else v


def _ctr_fraction(row):
    """Some sections store ctr as a percent (0.07 == 0.07%), others as a fraction.
    Derive it from clicks/impressions instead of trusting the field -- the stored
    value has been wrong in both directions."""
    impr = row.get('impressions') or 0
    return (row.get('clicks', 0) / impr) if impr else 0.0


def query_index(pull):
    idx = {}
    for key in ('striking_distance', 'top_queries_by_impressions'):
        for r in _rows(pull, key):
            q = r.get('query')
            if q and q not in idx:
                idx[q] = r
    return idx


def page_index(pull):
    return {p['page']: p for p in _rows(pull, 'top_pages_by_impressions')}


def newest_pulls(n=2):
    files = sorted(glob.glob(str(ROOT / 'SEO' / 'gsc-fresh-*.json')), reverse=True)
    if len(files) < n:
        sys.exit(f"need {n} SEO/gsc-fresh-*.json pulls, found {len(files)}")
    return files[:n]


# ---------- comparisons ---------------------------------------------------------

def movers(cur, prior):
    ci, pi = query_index(cur), query_index(prior)
    up, down = [], []
    for q, c in ci.items():
        p = pi.get(q)
        if not p or c.get('impressions', 0) < MOVER_MIN_IMPR:
            continue
        delta = round(p['position'] - c['position'], 1)   # positive == improved
        if abs(delta) < MOVER_MIN_DELTA:
            continue
        rec = {'query': q, 'prior_position': p['position'], 'position': c['position'],
               'delta': delta, 'impressions': c['impressions'], 'clicks': c.get('clicks', 0)}
        (up if delta > 0 else down).append(rec)
    up.sort(key=lambda r: -r['delta']); down.sort(key=lambda r: r['delta'])
    return {'up': up, 'down': down}


def page_movers(cur, prior):
    ci, pi = page_index(cur), page_index(prior)
    out = []
    for url, c in ci.items():
        p = pi.get(url)
        if not p:
            continue
        delta = round(p['position'] - c['position'], 1)
        if abs(delta) < MOVER_MIN_DELTA:
            continue
        path = url.replace('https://kabatone.com', '')
        out.append({'page': path, 'prior_position': p['position'], 'position': c['position'],
                    'delta': delta, 'impressions': c.get('impressions', 0),
                    'is_money_page': any(path.rstrip('/').endswith(m) or path.rstrip('/') == m
                                         for m in MONEY_PAGES)})
    out.sort(key=lambda r: r['delta'])
    return out


def zero_click_block(cur, prior):
    """Page-1 queries returning nothing, with position deltas. A query that IMPROVED
    position and still returns zero rules out visibility as the cause -- that is the
    distinction the report hinges on, so it is computed rather than eyeballed."""
    ci, pi = query_index(cur), query_index(prior)
    page1 = [r for r in ci.values() if r.get('position', 99) <= 10]
    zero = [r for r in page1 if not r.get('clicks')]
    rows = []
    for r in sorted(zero, key=lambda x: -x.get('impressions', 0)):
        p = pi.get(r['query'])
        d = round(p['position'] - r['position'], 1) if p else None
        rows.append({'query': r['query'], 'position': r['position'],
                     'prior_position': p['position'] if p else None, 'delta': d,
                     'impressions': r.get('impressions', 0),
                     'improved_but_still_zero': bool(d and d > 0)})
    prior_zero = len([r for r in pi.values()
                      if r.get('position', 99) <= 10 and not r.get('clicks')])
    return {'page1_count': len(page1), 'zero_count': len(zero), 'prior_zero_count': prior_zero,
            'impressions': sum(r.get('impressions', 0) for r in zero),
            'improved_but_still_zero': sum(1 for r in rows if r['improved_but_still_zero']),
            'rows': rows}


def opportunities(cur):
    """Ranked by score, never by raw potential. Navigational and bot-polling queries keep
    a visible row but a qualified potential of 0 -- an unlabelled big number gets narrated
    as the headline no matter where it ranked (see CHANGELOG v2.330, v2.378)."""
    out = []
    for r in query_index(cur).values():
        impr = r.get('impressions', 0)
        if impr < 50:
            continue
        gap = expected_ctr(r['position']) - _ctr_fraction(r)
        if gap <= 0:
            continue
        intent = query_intent(r['query'])
        pot = int(impr * gap)
        out.append({'query': r['query'], 'position': r['position'], 'impressions': impr,
                    'clicks': r.get('clicks', 0), 'cluster': assign_cluster(r['query']),
                    'intent': intent, 'potential_clicks': pot,
                    'potential_clicks_qualified': 0 if intent in ('navigational', 'polling', 'acronym') else pot,
                    'score': round(impr * gap * business_value(r['query']), 1)})
    out.sort(key=lambda o: -o['score'])
    return out


def clusters(cur):
    agg = collections.defaultdict(lambda: {'impressions': 0, 'clicks': 0, 'queries': 0})
    for r in query_index(cur).values():
        a = agg[assign_cluster(r['query'])]
        a['impressions'] += r.get('impressions', 0)
        a['clicks'] += r.get('clicks', 0)
        a['queries'] += 1
    for a in agg.values():
        a['ctr_pct'] = round(a['clicks'] / a['impressions'] * 100, 2) if a['impressions'] else 0
    return dict(sorted(agg.items(), key=lambda kv: -kv[1]['impressions']))


def channels(ga4):
    """Sessions alone have produced a false alarm: AI Assistant fell 25% in sessions
    while distinct users ROSE 13%. Always carry users and sessions/user, and flag the
    bot signature (~1 session/user at high bounce) rather than reporting it as growth."""
    out = []
    for ch, d in sorted(ga4['sources_cur'].items(), key=lambda kv: -kv[1]['sessions']):
        prior = ga4['sources_prior'].get(ch, 0)
        spu = round(d['sessions'] / d['users'], 2) if d.get('users') else None
        out.append({
            'channel': ch, 'sessions': d['sessions'], 'prior_sessions': prior,
            'sessions_delta_pct': round((d['sessions'] - prior) / prior * 100, 1) if prior else None,
            'users': d.get('users'), 'sessions_per_user': spu, 'bounce': d.get('bounce'),
            'bot_signature': bool(spu and spu < 1.2 and (d.get('bounce') or 0) >= 65),
            'small_base': d['sessions'] < 100,
        })
    return out


# ---------- repo / live state ---------------------------------------------------

def _sh(cmd):
    try:
        return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True,
                              timeout=180).stdout.strip()
    except Exception:
        return ''


def _count(cmd):
    """A git count, or None if git failed or timed out.

    Never fall back to 0: on the OneDrive checkout `rev-list` can time out, and a silent 0
    printed "0 ahead / 0 behind, not diverged" on 2026-10-05 while the truth was 56 / 198.
    """
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=180)
        return int(r.stdout.strip()) if r.returncode == 0 else None
    except Exception:
        return None


def shipping():
    """What is built but not live.

    Until 2026-09-28 this compared `main` with a long-lived `nextjs` staging branch.
    That model failed: the two diverged on 2026-08-21, and finished fixes sat on
    `nextjs` for 14-27 days because nothing forced them to production (CAD-1, C5,
    VMS). `nextjs` was retired and archived as `archive/nextjs-2026-09-28`; every
    change now ships as a short-lived branch off `main` through a PR.

    So "stranded" now means one thing: a remote branch holding commits `main`
    lacks. Anything older than STALE_DAYS is the same failure in its new shape --
    work done and invisible -- and is flagged, not merely counted."""
    STALE_DAYS = 7
    _sh(['git', 'fetch', 'origin', '--prune', '--quiet'])
    # PIPE-6: in a shallow clone main's history is cut off, so `origin/main..branch` counts every
    # commit the branch ever had. The cloud routine's checkout (depth-1 main, branches fetched in
    # full) reported 30 "stale" branches at 400-740 commits each on 2026-12-07; reproduced
    # 2026-12-15 (nextjs 594 shallow, 61 real). Deepen first; if that fails, report unknown.
    shallow = _sh(['git', 'rev-parse', '--is-shallow-repository']) == 'true'
    if shallow:
        _sh(['git', 'fetch', '--unshallow', 'origin', '--quiet'])
        shallow = _sh(['git', 'rev-parse', '--is-shallow-repository']) == 'true'
    def _ver(ref):
        out = _sh(['git', 'show', f'{ref}:CHANGELOG.md'])
        m = re.match(r'##\s*\[([^\]]+)\]', out.split('\n')[0]) if out else None
        return m.group(1) if m else '?'
    branches, unknown = [], shallow
    for ref in filter(None, _sh(['git', 'for-each-ref', '--format=%(refname:short)',
                                 'refs/remotes/origin']).split('\n') if not shallow else []):
        if ref in ('origin/main', 'origin/HEAD', 'origin', 'origin/run'):
            continue  # origin/run holds the Slack brief's artifacts; it is never a ship path
        n = _count(['git', 'rev-list', '--count', f'origin/main..{ref}'])
        if n is None:
            unknown = True
            continue
        if not n:
            continue
        ts = int(_sh(['git', 'log', '-1', '--format=%ct', ref]) or 0)
        age = (datetime.now() - datetime.fromtimestamp(ts)).days if ts else None
        branches.append({'branch': ref.split('/', 1)[1], 'commits': n, 'age_days': age,
                         'stale': age is not None and age > STALE_DAYS})
    branches.sort(key=lambda b: -(b['age_days'] or 0))
    local = _sh(['git', 'rev-parse', '--abbrev-ref', 'HEAD'])
    upstream = _sh(['git', 'rev-parse', '--abbrev-ref', '@{u}'])
    return {
        'version_main': _ver('origin/main'),
        'unknown': unknown,
        'last_prod_commit': _sh(['git', 'log', 'origin/main', '-1',
                                 '--format=%h %ad %s', '--date=short']),
        'unmerged_branches': branches,
        'stale_days': STALE_DAYS,
        'local_branch': local,
        'local_unpushed': (_count(['git', 'rev-list', '--count', f'{upstream}..HEAD'])
                           or 0) if upstream else 0,
    }


def canonical_sweep():
    """A sitewide fix can leave stragglers a spot-check never finds, and a canonical
    pointing at a 308 is what actually costs indexing. The bare origin is legitimate."""
    bad = []
    for loc in ('en', 'es'):
        f = ROOT / 'src' / 'content' / loc / 'metadata.ts'
        if not f.exists():
            continue
        for i, line in enumerate(f.read_text().splitlines(), 1):
            m = re.search(r'canonical:\s*"(https://kabatone\.com[^"]*/)"', line)
            if m and m.group(1) != 'https://kabatone.com/':
                bad.append({'file': f"src/content/{loc}/metadata.ts", 'line': i,
                            'canonical': m.group(1)})
    return bad


def ga4_detail(days=28):
    """Referrer-level detail the channel table cannot show.

    Sessions by channel say whether GEO is working; they cannot say WHICH engine, and
    "AI Assistant" is four very different products in one bucket. The weekly series
    matters as much: a 28-day aggregate hides whether a small channel peaked and is now
    sliding, which is the only shape worth acting on at this base size (G9).

    Builds its client the same way seo_weekly_agent.pull_ga4 does, so there is one auth
    path to keep working.
    """
    try:
        from google.analytics.data_v1beta import BetaAnalyticsDataClient
        from google.analytics.data_v1beta.types import (
            RunReportRequest, DateRange, Dimension, Metric)
        sys.path.insert(0, str(ROOT / 'scripts'))
        from google_auth import get_oauth_credentials
        from seo_weekly_agent import GA4_PROPERTY

        creds = get_oauth_credentials(
            ['https://www.googleapis.com/auth/analytics.readonly'])
        client = production_only(BetaAnalyticsDataClient(credentials=creds))

        def run(dims, start, end, limit=200):
            req = RunReportRequest(
                property=GA4_PROPERTY,
                dimensions=[Dimension(name=d) for d in dims],
                metrics=[Metric(name='sessions')],
                date_ranges=[DateRange(start_date=start, end_date=end)], limit=limit)
            return client.run_report(req).rows

        refs = [{'source': r.dimension_values[0].value,
                 'sessions': int(r.metric_values[0].value)}
                for r in run(['sessionSource'], f'{days}daysAgo', 'yesterday')]
        refs.sort(key=lambda x: -x['sessions'])

        AI = ('chatgpt.com', 'gemini.google.com', 'perplexity.ai', 'claude.ai',
              'copilot.microsoft.com', 'copilot.com', 'duck.ai', 'bing.com/chat')
        ai = [r for r in refs if r['source'] in AI]
        tot = sum(r['sessions'] for r in ai) or 1
        for r in ai:
            r['share_pct'] = round(r['sessions'] / tot * 100, 1)

        series = []
        # isoYearIsoWeek, not year+week: GA4's 'week' starts on Sunday, so it was off by a day
        # from every other weekly series here and was mislabelled as ISO (fixed 2026-12-14, PIPE-7).
        for r in run(['isoYearIsoWeek', 'sessionDefaultChannelGroup'],
                     '90daysAgo', 'yesterday', limit=500):
            if r.dimension_values[1].value == 'AI Assistant':
                v = r.dimension_values[0].value
                series.append((f"{v[:4]}W{v[4:]}", int(r.metric_values[0].value)))
        series.sort()
        return {'top_referrers': refs[:8], 'ai_referrers': ai, 'ai_weekly': series[-13:]}
    except Exception as e:
        return {'error': f'{type(e).__name__}: {e}'}


def repo_health():
    """Countable operational facts that otherwise get remembered, and drift."""
    since = '7 days ago'
    country = len([p for p in glob.glob(
        str(ROOT / 'src' / 'app' / '[[]locale[]]' / 'resources' / '*'))
        if os.path.isdir(p) and re.search(
            r'public-safety-software-|cad-dispatch-software-', os.path.basename(p))])
    guard = None
    plan = ROOT / 'SEO' / 'kabatone-seo-master-plan.md'
    plan_age = None
    if plan.exists():
        m = re.search(r'recorded (\d+)\.', plan.read_text())
        if m:
            guard = int(m.group(1))
        plan_age = (datetime.now()
                    - datetime.fromtimestamp(plan.stat().st_mtime)).days
    return {
        'prod_pushes_this_week': int(_sh(['git', 'rev-list', '--count',
                                          f'--since={since}', 'origin/main']) or 0),
        'country_pages': country,
        'country_guardrail': guard,
        'country_over_guardrail': (country - guard) if guard else None,
        'master_plan_age_days': plan_age,
    }


def carry_over():
    """Ages the ledger so escalation is mechanical rather than dependent on someone
    re-reading last week's prose. G5 was aspirational without state: KAB-1721 sat open
    five weeks and only resurfaced by luck."""
    f = ROOT / 'SEO' / 'carry-over.md'
    if not f.exists():
        return {'available': False}
    today = datetime.now().date()
    items, section = [], None
    for line in f.read_text().splitlines():
        low = line.strip().lower()
        if low.startswith('## open'):
            section = 'open'; continue
        if low.startswith('## closed'):
            section = 'closed'; continue
        if section != 'open' or not line.startswith('|'):
            continue
        c = [x.strip() for x in line.strip('|').split('|')]
        if len(c) < 5 or c[0] in ('id', '---') or set(c[0]) <= {'-'}:
            continue
        try:
            raised = datetime.strptime(c[2], '%Y-%m-%d').date()
        except ValueError:
            continue
        weeks = (today - raised).days // 7
        # A row can be resolved but still sit in the Open section — the ledger is edited by
        # hand and moving rows is the step that gets skipped. Aging it as unexecuted turns
        # every shipped item into a standing 🔴, which is how a real escalation gets lost in
        # noise. Closed rows keep their age (useful history) but never escalate.
        raw_id = c[0]
        ident = raw_id.strip('~').strip()
        closed = bool(re.match(r'^~~.*~~$', raw_id)) or bool(
            re.search(r'\b(closed|resolved|withdrawn|superseded|shipped to production)\b',
                      c[4], re.I))
        items.append({'id': raw_id, 'ident': ident, 'item': c[1], 'first_raised': c[2],
                      'owner': c[3], 'status': c[4], 'weeks_open': weeks,
                      'closed': closed, 'escalate': weeks >= 3 and not closed})
    items.sort(key=lambda i: -i['weeks_open'])
    seen, dupes = {}, []
    for i in items:
        key = re.sub(r'-closed$', '', i['ident'], flags=re.I).lower()
        if key in seen:
            dupes.append((seen[key], i['id']))
        else:
            seen[key] = i['id']
    return {'available': True, 'items': items,
            'escalated': [i for i in items if i['escalate']],
            'closed_in_open_section': [i for i in items if i['closed']],
            'duplicate_ids': dupes,
            'blocked_on_human': [i for i in items
                                 if i['status'] == 'blocked' and not i['closed']]}


def geo_results():
    """Latest date per engine from geo-results.csv: named vs retrieved, per run and per block.

    geo-history.csv (the legacy trend) scores "our URL was retrieved" the same as "the
    answer recommended us". On 2026-10-05 that read 80%; split, Claude named KabatOne in
    3 of 40 answers while retrieving our pages in 34. Report both, lead with `named`.

    Since GEO-8 each date carries several runs (the `run` column). One run is too noisy to
    compare: on 2026-10-19 two identical runs gave ChatGPT 5 vs 10 named of 40. So report the
    mean and the range across runs, never a single run's count. Rows written before the
    column existed count as run 1."""
    import csv as _csv
    path = ROOT / 'SEO' / 'geo' / 'geo-results.csv'
    if not path.exists():
        return {'available': False}
    rows = list(_csv.DictReader(path.open()))
    out = {}
    for eng in sorted({r['engine'] for r in rows}):
        er = [r for r in rows if r['engine'] == eng]
        last = max(r['date'] for r in er)
        by_run = collections.defaultdict(dict)
        for r in er:
            if r['date'] == last:
                by_run[int(r.get('run') or 1)][r['query']] = r   # last write wins within a run
        runs = []
        for run in sorted(by_run):
            cur = by_run[run].values()
            blocks = collections.defaultdict(lambda: [0, 0, 0])
            for r in cur:
                b = blocks[r['block']]
                b[0] += 1
                b[1] += r['named_in_answer'] == 'Y'
                b[2] += 'Y' in (r['named_in_answer'], r['in_source_set'])
            runs.append({'run': run, 'n': len(cur),
                         'named': sum(v[1] for v in blocks.values()),
                         'retrieved': sum(v[2] for v in blocks.values()),
                         'blocks': {k: dict(n=v[0], named=v[1], retrieved=v[2])
                                    for k, v in sorted(blocks.items())}})
        # Answers that flipped between runs: the measured noise for this engine and date.
        flips = 0
        if len(runs) > 1:
            first = by_run[runs[0]['run']]
            for q, r in first.items():
                if any(by_run[x['run']].get(q, r)['named_in_answer'] != r['named_in_answer']
                       for x in runs[1:]):
                    flips += 1
        named = [x['named'] for x in runs]
        out[eng] = {'date': last, 'runs': runs, 'n': runs[0]['n'],
                    'named_mean': round(sum(named) / len(named), 1),
                    'named_min': min(named), 'named_max': max(named), 'flips': flips,
                    'retrieved_mean': round(sum(x['retrieved'] for x in runs) / len(runs), 1),
                    'blocks': {blk: dict(n=runs[0]['blocks'].get(blk, {}).get('n', 0),
                                         named=[x['blocks'].get(blk, {}).get('named', 0) for x in runs],
                                         retrieved=[x['blocks'].get(blk, {}).get('retrieved', 0) for x in runs])
                               for blk in sorted({k for x in runs for k in x['blocks']})}}
    return {'available': True, 'engines': out}


def geo_sources(top=10):
    """GEO-9: who the engines cite, latest date per engine (SEO/geo/geo-sources.csv, written by
    track_geo.py from 2026-12-07). Counts are answers citing the domain at least once, summed
    over runs. `watched` = GEO-5 directories and roundups, so "did the listings reach AI
    answers?" is a lookup instead of a guess (it was unmeasurable when CAD-2 closed)."""
    import csv as _csv
    path = ROOT / 'SEO' / 'geo' / 'geo-sources.csv'
    if not path.exists():
        return {'available': False}
    try:
        sys.path.insert(0, str(ROOT / 'SEO' / 'geo'))
        from track_geo import WATCH_DOMAINS
    except Exception:
        WATCH_DOMAINS = {}
    watch = {dom: k for k, ds in WATCH_DOMAINS.items() for dom in ds}
    rows = list(_csv.DictReader(path.open()))
    out = {}
    for eng in sorted({r['engine'] for r in rows}):
        er = [r for r in rows if r['engine'] == eng]
        last = max(r['date'] for r in er)
        er = [r for r in er if r['date'] == last]
        c = collections.Counter(x for r in er for x in r['domains'].split(';') if x)
        cad = collections.Counter(x for r in er if r['block'] == 'D'
                                  for x in r['domains'].split(';') if x)
        out[eng] = {'date': last, 'answers': len(er), 'top': c.most_common(top),
                    'ours': c.get('kabatone.com', 0),
                    'watched': sorted(((dm, n, watch[dm]) for dm, n in c.items() if dm in watch),
                                      key=lambda x: -x[1]),
                    'cad_answers': sum(r['block'] == 'D' for r in er),
                    'cad_top': cad.most_common(5)}
    return {'available': True, 'engines': out}


def _geo_named_mean(rows, engine=None, block=None):
    """Mean named-in-answer count per engine-run at each engine's latest date, averaged over
    engines. The unit the outcome ledger records for GEO targets."""
    per_engine = []
    for eng in sorted({r['engine'] for r in rows}):
        if engine and eng != engine:
            continue
        er = [r for r in rows if r['engine'] == eng and (not block or r['block'] == block)]
        if not er:
            continue
        last = max(r['date'] for r in er)
        runs = collections.defaultdict(int)
        for r in er:
            if r['date'] == last:
                runs[r.get('run') or '1'] += r['named_in_answer'] == 'Y'
        per_engine.append((sum(runs.values()) / len(runs), last))
    if not per_engine:
        return None, None
    return round(sum(v for v, _ in per_engine) / len(per_engine), 1), max(d for _, d in per_engine)


def _gsc_live(dim, days=28, lag=2, limit=5000):
    """One 28-day GSC pull by page or query via the shared helper; {key: row}."""
    from datetime import timedelta
    helper = Path.home() / '.claude' / 'skills' / 'seo' / 'scripts' / 'gsc_query.py'
    end = (datetime.now() - timedelta(days=lag)).strftime('%Y-%m-%d')
    start = (datetime.now() - timedelta(days=lag + days - 1)).strftime('%Y-%m-%d')
    r = subprocess.run([sys.executable, str(helper), '--property', 'https://kabatone.com/',
                        '--start-date', start, '--end-date', end, '--dimensions', dim,
                        '--limit', str(limit), '--json'],
                       capture_output=True, text=True, timeout=180, check=True)
    d = json.loads(r.stdout)
    if d.get('error') or not d.get('rows'):      # the helper exits 0 on an API error: that is no data, not zero clicks
        raise RuntimeError(str(d.get('error') or 'no rows returned'))
    return {x['keys'][0]: x for x in d['rows']}, f'{start}→{end}'


def outcomes(live=True):
    """Outcome ledger (PLAN-3 phase 2): every shipped action is written down with the metric it
    should move, a baseline, and a date to check it. This computes the current value for each
    open row and flags those past their check date. It never writes a verdict -- the analyst
    grades, in SEO/outcomes.csv, with the evidence. Without this, "did it work?" was answered
    from memory or not at all (CAD-1 and CAD-2 were graded only because someone remembered)."""
    import csv as _csv
    path = ROOT / 'SEO' / 'outcomes.csv'
    if not path.exists():
        return {'available': False}
    rows = list(_csv.DictReader(path.open()))
    today = datetime.now().strftime('%Y-%m-%d')
    geo_path = ROOT / 'SEO' / 'geo' / 'geo-results.csv'
    geo = list(_csv.DictReader(geo_path.open())) if geo_path.exists() else []
    gsc, window, errors = {}, '', []
    need = {r['target_type'] for r in rows if not r['verdict'].strip()} & {'page', 'query'}
    for dim in sorted(need) if live else []:
        try:
            gsc[dim], window = _gsc_live(dim)
        except Exception as e:
            errors.append(f'GSC {dim} pull failed: {str(e)[:120]}')
    out = []
    for r in rows:
        graded = bool(r['verdict'].strip())
        now, as_of = None, ''
        t, m = r['target_type'], r['metric']
        if not graded:
            if t in ('page', 'query') and t in gsc:
                row = gsc[t].get(r['target'])
                if row is None and t == 'page':      # GSC keys pages with or without www
                    row = gsc[t].get(r['target'].replace('://', '://www.'))
                if row:
                    now = round(row['ctr'] * 100, 2) if m == 'ctr' else (
                        round(row[m], 1) if m == 'position' else row[m])
                else:
                    now = 0 if m in ('clicks', 'impressions') else None
                as_of = window
            elif t == 'geo_block':
                now, as_of = _geo_named_mean(geo, block=r['target'])
            elif t == 'geo_engine':
                now, as_of = _geo_named_mean(geo, engine=r['target'])
            elif t == 'geo_query':       # one buyer question, percent named; graded by geo_gaps.py
                import geo_gaps
                now, as_of = geo_gaps.current(r['target'])
        due = not graded and r['check_after'] <= today and (t not in ('page', 'query') or not live or t in gsc)
        if due and t == 'page' and re.match(r'OUT-(seo|writer)-', r['id']):
            import geo_gaps          # six weeks from the merge: the PR may have waited, with the old page still up
            merged = geo_gaps.live_since(r)
            due = bool(merged) and (datetime.fromisoformat(merged) + timedelta(weeks=geo_gaps.CHECK_WEEKS)).strftime('%Y-%m-%d') <= today
        note = ''
        if t == 'geo_query' and not graded:
            rows_ = geo_gaps.load()
            g = geo_gaps.grade(rows_, r, {x['target'] for x in rows if x['target_type'] == t},
                               geo_gaps.live_since(r))
            note, due = geo_gaps.describe(g), g['suggest'] in geo_gaps.VERDICTS
        out.append(dict(r, now=now, as_of=as_of or '', graded=graded, due=due, grade=note))
    return {'available': True, 'rows': out, 'errors': errors,
            'due': [o for o in out if o['due']],
            'open': [o for o in out if not o['graded']]}


def geo_freshness():
    csv = ROOT / 'SEO' / 'geo' / 'geo-history.csv'
    if not csv.exists():
        return {'available': False}
    rows = [l.split(',') for l in csv.read_text().strip().splitlines()[1:] if l.strip()]
    # De-duplicate by (date, query), last occurrence wins.
    #
    # A date can legitimately hold more than one run: on 2026-08-31 the 12-query set ran in
    # the morning and the expanded 25-query set ran after `geo-queries.txt` grew at 13:31,
    # leaving 37 rows for 25 distinct queries. Counting rows averaged a 12-query run and a
    # 25-query run together and published 73.0% -- a number belonging to neither. Deduped,
    # that date reads 68.0% (17/25), and the 12 queries common to both runs read 83.3% in
    # each, i.e. flat rather than the 10-point fall the raw rows implied.
    #
    # This is NOT the v2.340 double-run bug. That fix worked: the 24 doubled rows written at
    # 08:07 were correctly reduced to 12 by 09:04. The failure here is that the history has
    # no run identifier, so two honest runs on one date are indistinguishable by row count.
    by_date = collections.defaultdict(dict)
    dupes = collections.Counter()
    for r in rows:
        if len(r) < 3:
            continue
        q = r[1].strip()
        if q in by_date[r[0]]:
            dupes[r[0]] += 1
        by_date[r[0]][q] = r
    runs = []
    for d in sorted(by_date):
        got = list(by_date[d].values())
        cited = sum(1 for r in got if r[2].strip().upper() == 'Y')
        runs.append({'date': d, 'queries': len(got), 'cited': cited,
                     'rate_pct': round(cited / len(got) * 100, 1) if got else 0,
                     'superseded_rows': dupes.get(d, 0),
                     'complete': len(got) >= 12})
    last = runs[-1] if runs else None
    age = None
    if last:
        age = (datetime.now(timezone.utc).date()
               - datetime.strptime(last['date'], '%Y-%m-%d').date()).days
    return {'available': True, 'runs': runs, 'last': last, 'age_days': age,
            'complete_runs': [r for r in runs if r['complete']],
            'note': 'geo-history.csv is the legacy line: Claude only, blocks A-C, run 1, and it '
                    'scores "in retrieved sources" the same as "named in the answer". '
                    'Use the four-engine named table below.'}


# Vercel observability. The MCP `create_observability_query` tool 404s, so this goes through
# the CLI. Retention is ~30 days, which is why every pull is persisted to AI_CRAWLER_CSV.
VERCEL_SCOPE = 'omercnaani-5410s-projects'
VERCEL_QUERY_SCOPE = {'type': 'project', 'ownerId': 'team_sw68iotiJDlME57CTQrVy6R9',
                      'projectIds': ['prj_q8jUVRE66gFD7SQ5oCTSkMidqsfJ']}
AI_CRAWLER_CSV = ROOT / 'SEO' / 'geo' / 'ai-crawler-history.csv'
# Vercel's lowercase bot_name -> display name. User-triggered = a person asked an AI and it
# fetched our page live inside that chat; that is the GEO line. Index crawlers build the
# engines' search indexes and training sets. Google-Extended is a robots.txt token, not a
# user agent, so it never appears in request logs.
AI_USER_BOTS = {'chatgpt-user': 'ChatGPT-User', 'claude-user': 'Claude-User',
                'perplexity-user': 'Perplexity-User'}
AI_INDEX_BOTS = {'oai-searchbot': 'OAI-SearchBot', 'gptbot': 'GPTBot', 'claudebot': 'ClaudeBot',
                 'perplexitybot': 'PerplexityBot', 'meta-externalagent': 'Meta-externalagent',
                 'amazonbot': 'Amazonbot', 'applebot-extended': 'Applebot-Extended',
                 'bytespider': 'Bytespider', 'ccbot': 'CCBot', 'exasearchbot': 'ExaSearchBot'}
AI_OTHER_BOTS = {'gpt-actions': 'GPT-Actions', 'chatgpt-operator': 'ChatGPT-Operator',
                 'duckassistbot': 'DuckAssistBot', 'exauser': 'ExaUser'}


def _vercel_bin():
    """The CLI path. The Monday LaunchAgent runs with PATH=/usr/local/bin:/usr/bin:/bin,
    which misses Homebrew's /opt/homebrew/bin, so a bare `vercel` is not found there -- and
    nor is `node`, which the CLI's shebang needs, so _vercel_query also extends PATH."""
    import shutil
    for c in (shutil.which('vercel'), '/opt/homebrew/bin/vercel', '/usr/local/bin/vercel'):
        if c and os.path.exists(c):
            return c
    return None


def _vercel_query(start, end, group_by, filt=None, limit=200):
    """Summary rows of one observability query, or raises RuntimeError.

    Read `summary`, not `data`: `data` is hourly buckets. Leave `granularity` out (setting it
    failed) and keep the default limit off -- it is 10, which silently dropped every AI bot
    below Amazonbot."""
    q = {'metric': 'vercel.request.count', 'aggregation': 'sum', 'limit': limit,
         'startTime': start.strftime('%Y-%m-%dT00:00:00Z'),
         'endTime': end.strftime('%Y-%m-%dT00:00:00Z'),
         'groupBy': group_by, 'scope': VERCEL_QUERY_SCOPE}
    if filt:
        q['filter'] = filt
    import tempfile
    vercel = _vercel_bin()
    if not vercel:
        raise RuntimeError('vercel CLI not installed')
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f:
        json.dump(q, f)
    try:
        r = subprocess.run([vercel, 'api', '/v2/observability/query', '--method', 'POST',
                            '--input', f.name, '--scope', VERCEL_SCOPE],
                           cwd=ROOT, capture_output=True, text=True, timeout=150,
                           env={**os.environ, 'PATH': os.path.dirname(vercel) + os.pathsep
                                + os.environ.get('PATH', '')})
    except subprocess.TimeoutExpired:
        raise RuntimeError('timed out after 150s')
    finally:
        os.unlink(f.name)
    try:
        return json.loads(r.stdout)['summary']
    except Exception:
        err = (r.stderr or r.stdout).strip().splitlines()
        raise RuntimeError(err[-1][:160] if err else f'exit {r.returncode}')


def ai_crawlers(weeks=4, path_days=14):
    """AI-bot requests to kabatone.com per complete ISO week, plus ChatGPT-User top paths.

    GEO results say whether engines NAME us; this says whether AI assistants FETCH us. On
    2026-11-02 ChatGPT-User fetched pages 70-100x a week while ChatGPT sent 2-5 referral
    visits, which is what moved AI-1 from "less retrieval" to "fewer clicks per mention".

    One query per week, never one 28-day query grouped by path: those time out (408). Each
    week that comes back is upserted into AI_CRAWLER_CSV so the trend outlives retention.
    Any failure leaves that piece unavailable; the report never crashes on it."""
    from datetime import timedelta
    today = datetime.now(timezone.utc).date()
    this_monday = today - timedelta(days=today.weekday())
    known = {**AI_USER_BOTS, **AI_INDEX_BOTS, **AI_OTHER_BOTS}
    out = {'weeks': [], 'errors': [], 'paths': None}
    for i in range(weeks, 0, -1):
        start = this_monday - timedelta(weeks=i)
        y, w, _ = start.isocalendar()
        label = f"{y}-W{w:02d}"
        try:
            rows = _vercel_query(start, start + timedelta(days=7), ['bot_name'])
        except RuntimeError as e:
            out['errors'].append(f"{label}: {e}")
            continue
        counts = {r['bot_name']: r['vercel_request_count_sum'] for r in rows
                  if r.get('bot_name') in known}
        out['weeks'].append({'week': label, 'start': start.isoformat(), 'bots': counts,
                             # older than retention -> the head of the week may be missing
                             'truncated': (today - start).days > 30})
    end = this_monday
    start = end - timedelta(days=path_days)
    try:
        rows = _vercel_query(start, end, ['request_path'], "bot_name eq 'chatgpt-user'", limit=10)
        out['paths'] = {'start': start.isoformat(),
                        'end': (end - timedelta(days=1)).isoformat(),
                        'rows': [(r['request_path'], r['vercel_request_count_sum']) for r in rows]}
    except RuntimeError as e:
        out['errors'].append(f"ChatGPT-User paths: {e}")
    out['history'] = _ai_crawler_persist(out['weeks'])
    return out


def _ai_crawler_persist(weeks):
    """Upsert complete weeks into the CSV (a re-pull replaces that week) and return the full
    history as {week: {bot: requests}}. Truncated weeks are not written over a full one."""
    import csv as _csv
    hist = {}
    if AI_CRAWLER_CSV.exists():
        for r in _csv.DictReader(AI_CRAWLER_CSV.open()):
            hist.setdefault(r['week'], {'start': r['week_start'], 'pulled': r['pulled'],
                                        'bots': {}})['bots'][r['bot']] = int(r['requests'])
    pulled = datetime.now().strftime('%Y-%m-%d')
    for w in weeks:
        if w['truncated'] and w['week'] in hist:
            continue
        if hist.get(w['week'], {}).get('bots') == w['bots']:
            continue   # unchanged: keep its pulled date, so a re-pull is not a diff
        hist[w['week']] = {'start': w['start'], 'pulled': pulled, 'bots': dict(w['bots'])}
    if weeks:
        with AI_CRAWLER_CSV.open('w', newline='') as f:
            wr = _csv.writer(f)
            wr.writerow(['week', 'week_start', 'bot', 'requests', 'pulled'])
            for wk in sorted(hist):
                for bot, n in sorted(hist[wk]['bots'].items()):
                    wr.writerow([wk, hist[wk]['start'], bot, n, hist[wk]['pulled']])
    return {wk: hist[wk]['bots'] for wk in sorted(hist)}


# ---------- render --------------------------------------------------------------

def render(d):
    L = []
    a = L.append
    cm, pm = d['meta']['cur'], d['meta']['prior']
    a(f"# SEO cross-pull diff — {d['meta']['generated']}")
    a(f"\n**Current:** `{cm}`  ·  **Prior:** `{pm}`\n")

    t, tp = d['totals']['cur'], d['totals']['prior']
    a("## Totals\n")
    a("| Metric | Now | Prior | Δ |")
    a("|---|---|---|---|")
    for k, label in (('total_clicks', 'Clicks'), ('total_impressions', 'Impressions'),
                     ('avg_ctr_pct', 'Avg CTR %'), ('avg_position', 'Avg position')):
        now, was = t.get(k), tp.get(k)
        if now is None or was is None:
            continue
        pct = f"{(now-was)/was*100:+.1f}%" if was else "—"
        a(f"| {label} | {now:,} | {was:,} | {pct} |")
    if t.get('total_clicks') and tp.get('total_clicks'):
        cd = (t['total_clicks']-tp['total_clicks'])/tp['total_clicks']
        idd = (t['total_impressions']-tp['total_impressions'])/tp['total_impressions']
        if cd * idd < 0 or abs(cd - idd) > 0.10:
            a(f"\n> Clicks and impressions diverged ({cd:+.0%} vs {idd:+.0%}) — that divergence is the story.")

    z = d['zero_click']
    a(f"\n## Zero-click page-1 block\n")
    a(f"**{z['zero_count']} of {z['page1_count']} page-1 queries return zero clicks** "
      f"({z['impressions']:,} impressions). Prior pull: {z['prior_zero_count']}.")
    if z['improved_but_still_zero']:
        a(f"\n> **{z['improved_but_still_zero']} of them IMPROVED position and still returned zero.** "
          f"Visibility is ruled out — look at SERP-feature absorption, not rankings or snippets.")
    a("\n| Query | Impr | Pos | Prior | Δ |")
    a("|---|---|---|---|---|")
    for r in z['rows'][:12]:
        d_ = f"{r['delta']:+.1f}" if r['delta'] is not None else "new"
        a(f"| {r['query'][:44]} | {r['impressions']:,} | {r['position']} | "
          f"{r['prior_position'] if r['prior_position'] is not None else '—'} | {d_} |")

    a("\n## Opportunities — ranked by score, intent-labelled\n")
    a("| # | Query | Pos | Impr | Potential | Qualified | Intent | Score |")
    a("|---|---|---|---|---|---|---|---|")
    for i, o in enumerate(d['opportunities'][:12], 1):
        flag = " ⛔" if o['intent'] in ('navigational', 'acronym') else ""
        a(f"| {i} | {o['query'][:36]} | {o['position']} | {o['impressions']:,} | "
          f"{o['potential_clicks']} | **{o['potential_clicks_qualified']}** | "
          f"{o['intent']}{flag} | {o['score']} |")
    nav = [o for o in d['opportunities'][:12] if o['intent'] in ('navigational', 'acronym')]
    if nav:
        a(f"\n> ⛔ {', '.join(repr(o['query']) for o in nav)} — navigational, or a bare acronym "
          f"(a definition lookup). Qualified potential is 0 by design. Keep the row visible, "
          f"never headline the raw number.")

    cl = d.get('clusters') or {}
    if cl:
        a("\n## Clusters — impressions vs click efficiency\n")
        a("| Cluster | Impressions | Clicks | CTR | Queries |")
        a("|---|---|---|---|---|")
        for name, v in list(cl.items())[:8]:
            a(f"| {name} | {v['impressions']:,} | {v['clicks']} | {v['ctr_pct']}% | {v['queries']} |")
        worst = [ (n,v) for n,v in cl.items() if v['impressions'] >= 2000 and v['ctr_pct'] < 0.2 ]
        if worst:
            a("\n> Impression-rich, click-poor: "
              + ", ".join(f"**{n}** ({v['impressions']:,} impr @ {v['ctr_pct']}%)" for n,v in worst)
              + " — that is where the leak is, and it is a cluster-level problem, not a page one.")

    mv = d['movers']
    a(f"\n## Movers (≥{MOVER_MIN_DELTA} positions, ≥{MOVER_MIN_IMPR} impressions)\n")
    a(f"**Up {len(mv['up'])} · Down {len(mv['down'])}**\n")
    for lbl, rows in (('Up 🟢', mv['up'][:6]), ('Down 🔴', mv['down'][:6])):
        if not rows:
            continue
        a(f"**{lbl}**\n")
        a("| Query | Prior | Now | Δ | Impr |")
        a("|---|---|---|---|---|")
        for r in rows:
            a(f"| {r['query'][:40]} | {r['prior_position']} | {r['position']} | "
              f"{r['delta']:+.1f} | {r['impressions']:,} |")
        a("")
    money = [p for p in d['page_movers'] if p['is_money_page'] and p['delta'] < 0]
    if money:
        a("> ⚠️ **Money page declined:** " + ", ".join(
            f"`{p['page']}` {p['prior_position']}→{p['position']} ({p['delta']:+.1f})" for p in money)
          + ". One pull is not a trend — say so, and name it as an escalation trigger for next week.")

    if d.get('channels'):
        a("\n## Channels — users carried alongside sessions\n")
        a("| Channel | Sessions | Prior | Δ | Users | S/U | Bounce | Flag |")
        a("|---|---|---|---|---|---|---|---|")
        for c in d['channels']:
            fl = []
            if c['bot_signature']:
                fl.append('BOT?')
            if c['small_base']:
                fl.append('small base')
            dl = f"{c['sessions_delta_pct']:+.0f}%" if c['sessions_delta_pct'] is not None else "—"
            a(f"| {c['channel']} | {c['sessions']:,} | {c['prior_sessions']:,} | {dl} | "
              f"{c['users']} | {c['sessions_per_user']} | {c['bounce']}% | {' · '.join(fl) or '—'} |")
        for c in d['channels']:
            if (c['sessions_delta_pct'] or 0) < -10 and c['small_base']:
                a(f"\n> **Do not call `{c['channel']}` a decline on sessions alone.** "
                  f"Small base ({c['sessions']} sessions). Check whether distinct users rose; "
                  f"fewer repeat sessions from more people is an improvement.")
            if c['bot_signature']:
                a(f"\n> **`{c['channel']}` shows the bot signature** "
                  f"({c['sessions_per_user']} sessions/user at {c['bounce']}% bounce). "
                  f"Exclude from every conclusion; never report as growth.")

    gd = d.get('ga4_detail') or {}
    if gd and not gd.get('error'):
        if gd.get('ai_referrers'):
            a("\n### AI Assistant by engine\n")
            a("| Engine | Sessions | Share |")
            a("|---|---|---|")
            for r in gd['ai_referrers']:
                a(f"| {r['source']} | {r['sessions']} | {r['share_pct']}% |")
            a("\n> The GEO monitor measures what four engines' API answers say; this table is the "
              "only evidence about which engines actually send visitors. Read them together, not "
              "interchangeably (G10).")
        if gd.get('ai_weekly'):
            ser = gd['ai_weekly']
            vals = [v for _, v in ser]
            # The final bucket is the week in progress, unless the data ends on a Sunday
            # (a Monday run): then it is a complete ISO week and belongs in the trend (PIPE-8).
            # Averaging a partial week in manufactures a decline that does not exist -- the
            # exact G9 failure this series was added to prevent.
            y = datetime.now().date() - timedelta(days=1)
            iy, iw, idow = y.isocalendar()
            partial = ser[-1][0] == f"{iy}W{iw:02d}" and idow != 7
            if partial:
                a(f"\n**AI weekly series (13w):** " + " · ".join(str(v) for v in vals[:-1])
                  + f" · _{vals[-1]}*_")
                complete = vals[:-1]
                a(f"> _*last bucket ({ser[-1][0]}) is the week in progress and is excluded "
                  f"from the trend below._")
            else:
                a(f"\n**AI weekly series (13w, all complete weeks):** " + " · ".join(str(v) for v in vals))
                complete = vals
            if len(complete) >= 6:
                peak = max(complete)
                recent = sum(complete[-3:]) / 3; early = sum(complete[-6:-3]) / 3
                trend = "rising" if recent > early * 1.15 else (
                        "declining" if recent < early * 0.85 else "flat")
                a(f">\n> Peak {peak}; last 3 complete weeks average {recent:.1f} vs prior 3 "
                  f"at {early:.1f} — **{trend}**. On this base, read the series, never the "
                  f"28-day delta alone (G9).")
        if gd.get('top_referrers'):
            a("\n**Top referrers:** " + " · ".join(
                f"{r['source']} {r['sessions']}" for r in gd['top_referrers'][:6]))

    rh = d.get('repo_health') or {}
    if rh:
        a("\n## Operations & health\n")
        a("| Signal | Value | |")
        a("|---|---|---|")
        a(f"| Striking distance (pos 5–15) | {d.get('striking_distance_count','?')} | |")
        a(f"| Production pushes this week | {rh['prod_pushes_this_week']} | "
          f"{'⚠️ none' if not rh['prod_pushes_this_week'] else '✅'} |")
        over = rh.get('country_over_guardrail')
        a(f"| Country pages vs guardrail | {rh['country_pages']} vs {rh.get('country_guardrail','?')} | "
          f"{'⚠️ ' + str(over) + ' over' if over and over > 0 else '✅'} |")
        age = rh.get('master_plan_age_days')
        a(f"| Master plan age | {age}d | {'⚠️ stale' if age and age > 14 else '✅'} |")

    s = d['shipping']
    a("\n## Shipping\n")
    if s.get('unknown'):
        a("> ⚠️ **A git count failed or timed out — the branch list below may be incomplete.** "
          "Do not report 'everything is live' from it. Re-run, or count by hand.\n")
    a(f"- Production: **{s['version_main']}** — last commit `{s['last_prod_commit']}`")
    ub = s.get('unmerged_branches') or []
    stale = [b for b in ub if b['stale']]
    if not ub:
        a("- ✅ No branch holds work that `main` lacks — everything built is live.")
    else:
        a(f"- Branches holding work not on `main`: **{len(ub)}**"
          + (f" — **{len(stale)} older than {s['stale_days']} days**" if stale else ""))
        a("\n| Branch | Commits not on main | Last commit |")
        a("|---|---|---|")
        for b in ub[:12]:
            a(f"| `{b['branch']}` | {b['commits']} | {b['age_days']}d{' 🔴' if b['stale'] else ''} |")
        if stale:
            a(f"\n> 🔴 **{len(stale)} branch(es) have held unshipped work for over "
              f"{s['stale_days']} days.** This is how CAD-1, C5 and VMS sat invisible for "
              f"14–27 days. Open a PR against `main`, or delete the branch if it is abandoned.")
    if s['local_unpushed']:
        a(f"\n> **{s['local_unpushed']} commits on `{s['local_branch']}` exist only on this "
          f"machine.** Unpushed work is invisible in every metric.")

    g = d['geo']
    a("\n## GEO\n")
    if not g.get('available'):
        a("- `geo-history.csv` missing.")
    else:
        last = g['last']
        a(f"- Last run **{last['date']}** ({g['age_days']}d ago) — {last['cited']}/{last['queries']} "
          f"cited ({last['rate_pct']}%){'' if last['complete'] else ' — PARTIAL RUN, not comparable'}")
        comp = g['complete_runs']
        if len(comp) >= 2:
            a(f"- Complete runs only: " + " → ".join(f"{r['date']} {r['rate_pct']}%" for r in comp[-4:]))
        if g['age_days'] is not None and g['age_days'] > 10:
            a(f"- ⚠️ **{g['age_days']} days stale** — run `python3.11 SEO/geo/track_geo.py`")
        a(f"- ⚠️ {g['note']}")
    gr = d.get('geo_results') or {}
    if gr.get('available'):
        a("\n**Named in the answer vs only retrieved** (`geo-results.csv`, latest date per engine). "
          "Lead with *named*; retrieval alone is not a recommendation. Single runs are noisy: read the "
          "mean, and treat a week-over-week move inside the range as no change.\n")
        a("| Engine | Date | Runs | Named, mean | Range | Flipped between runs | Named or retrieved, mean |")
        a("|---|---|---|---|---|---|---|")
        for eng, e in gr['engines'].items():
            nr = len(e['runs'])
            rng = f"{e['named_min']}–{e['named_max']}" if nr > 1 else "1 run, no range"
            fl = f"{e['flips']}/{e['n']}" if nr > 1 else "—"
            a(f"| {eng} | {e['date']} | {nr} | **{e['named_mean']}**/{e['n']} | {rng} | {fl} | "
              f"{e['retrieved_mean']}/{e['n']} |")
        a("\nBy block (named per run; D = CAD, E = LATAM CAD in Spanish):\n")
        a("| Engine | " + " | ".join(sorted({b for e in gr['engines'].values() for b in e['blocks']})) + " |")
        blks = sorted({b for e in gr['engines'].values() for b in e['blocks']})
        a("|---|" + "---|" * len(blks))
        for eng, e in gr['engines'].items():
            cells = []
            for blk in blks:
                b = e['blocks'].get(blk)
                cells.append(f"{' / '.join(map(str, b['named']))} of {b['n']}" if b else "—")
            a(f"| {eng} | " + " | ".join(cells) + " |")
        if any(len(e['runs']) == 1 for e in gr['engines'].values()):
            a("\n> ⚠️ One run only for some engines: their counts carry ±3–5 of noise (GEO-8).")
    gs = d.get('geo_sources') or {}
    if gs.get('available'):
        a("\n**Who the engines cite** (`geo-sources.csv`, GEO-9; answers citing each domain, "
          "summed over runs). *Watched* = GEO-5 directories and roundups.\n")
        a("| Engine | Date | Answers | kabatone.com | Top sources | Watched | CAD block (D) top |")
        a("|---|---|---|---|---|---|---|")
        for eng, e in gs['engines'].items():
            top = ', '.join(f"{dm} {n}" for dm, n in e['top'][:6])
            w = ', '.join(f"{dm} {n}" for dm, n, _ in e['watched']) or 'none'
            cad = ', '.join(f"{dm} {n}" for dm, n in e['cad_top']) or '—'
            a(f"| {eng} | {e['date']} | {e['answers']} | {e['ours']} | {top} | {w} | {cad} |")
    else:
        a("\n- Cited domains: `geo-sources.csv` not written yet (first run with GEO-9 is 2026-12-07).")

    ac = d.get('ai_crawlers')
    if ac is not None:
        a("\n## AI crawlers — who fetches our pages (Vercel)\n")
        hist = ac.get('history') or {}
        if not ac['weeks']:
            a("- ⚠️ **Live pull unavailable** — " + "; ".join(ac['errors'] or ['no weeks returned']))
            if hist:
                a(f"- Last persisted weeks in `{AI_CRAWLER_CSV.relative_to(ROOT)}`: "
                  + " · ".join(f"{wk} user-triggered "
                               f"{sum(b.get(k, 0) for k in AI_USER_BOTS)}"
                               for wk, b in list(hist.items())[-4:]))
        else:
            wks = ac['weeks']
            a("Verified bot requests per complete ISO week (Mon–Sun, UTC). **User-triggered** = "
              "a person asked the AI and it fetched our page inside that chat: the line that "
              "matters for GEO. Index crawlers feed search indexes and training.\n")
            a("| Bot | Type | " + " | ".join(w['week'][5:] + ('*' if w['truncated'] else '')
                                          for w in wks) + " |")
            a("|---|---|" + "---:|" * len(wks))

            def row(name, kind, keys, bold=False):
                vals = [sum(w['bots'].get(k, 0) for k in keys) for w in wks]
                cells = [f"**{v:,}**" if bold else f"{v:,}" for v in vals]
                a(f"| {'**' + name + '**' if bold else name} | {kind} | " + " | ".join(cells) + " |")
                return vals

            for group, kind in ((AI_USER_BOTS, 'user'), (AI_INDEX_BOTS, 'index'),
                                (AI_OTHER_BOTS, 'other agent')):
                for k, name in group.items():
                    if any(w['bots'].get(k) for w in wks) or group is AI_USER_BOTS:
                        row(name, kind, [k])
            user = row('User-triggered total', 'user', AI_USER_BOTS, bold=True)
            row('Index crawlers total', 'index', AI_INDEX_BOTS, bold=True)
            if any(w['truncated'] for w in wks):
                a("\n\\* Week starts beyond Vercel's ~30-day retention: its first days may be missing.")
            if len(user) >= 2:
                cur, prev = user[-1], user[-2]
                avg = sum(user[:-1]) / len(user[:-1])
                chg = f"{(cur - prev) / prev * 100:+.0f}%" if prev else "n/a"
                a(f"\n- **User-triggered {wks[-1]['week']}: {cur}** vs {prev} the week before "
                  f"({chg}); prior {len(user) - 1}-week mean {avg:.0f}. One week is not a trend — "
                  "compare with the AI-referral sessions in GA4 before calling it.")
            if len(hist) > len(wks):
                a("- Persisted user-triggered trend: " + " → ".join(
                    f"{wk[5:]} {sum(b.get(k, 0) for k in AI_USER_BOTS)}"
                    for wk, b in list(hist.items())[-8:]))
            if ac['errors']:
                a("- ⚠️ Partial pull — " + "; ".join(ac['errors']))
        p = ac.get('paths')
        if p:
            a(f"\n**ChatGPT-User top paths, {p['start']} → {p['end']}** "
              f"({sum(n for _, n in p['rows'])} requests in the top {len(p['rows'])}):\n")
            for path, n in p['rows']:
                a(f"- `{path}` — {n}")
        elif ac['weeks']:
            a("\n- ChatGPT-User top paths unavailable this run.")

    if d['canonical_issues']:
        a("\n## ⚠️ Canonical sweep — stragglers found\n")
        for c in d['canonical_issues']:
            a(f"- `{c['file']}:{c['line']}` → `{c['canonical']}` (points at a 308)")
    else:
        a("\n## Canonical sweep\n\n- ✅ No slashed canonicals outside the bare origin.")

    oc = d.get('outcomes') or {}
    if oc.get('available'):
        a("\n## Outcome ledger — did shipped actions work?\n")
        a("From `SEO/outcomes.csv`. *Now* is computed; the verdict is yours, written into the "
          "file with its evidence. GEO units are mean named per engine-run.\n")
        a("| Id | Change | Target · metric | Expected | Baseline | Now | Check after | Status |")
        a("|---|---|---|---|---|---|---|---|")
        for o in oc['rows']:
            tgt = o['target'].replace('https://kabatone.com', '')
            if o['graded']:
                now, status = o['measured'] or '—', f"graded: {o['verdict']}"
            else:
                now = '—' if o['now'] is None else f"{o['now']} ({o['as_of']})"
                status = '⏰ **due — grade it**' if o['due'] else 'waiting'
                if o.get('grade'):
                    status += f". {o['grade']}"
            a(f"| {o['id']} | {o['change'][:48]} | {o['target_type']} `{tgt}` · {o['metric']} | "
              f"{o['expected']} | {o['baseline']} | {now} | {o['check_after']} | {status} |")
        for e in oc['errors']:
            a(f"- ⚠️ {e}")
        if oc['due']:
            a(f"\n> ⏰ **{len(oc['due'])} outcome(s) due.** Grade each in the report (worked / no lift / "
              "worse / inconclusive, with the numbers) and write the verdict into `SEO/outcomes.csv`: "
              + ", ".join(o['id'] for o in oc['due']))
        a("\n_Every action shipped this week gets a row: metric, baseline, expected direction, "
          "check date ~4 weeks out._")

    co = d.get('carry_over') or {}
    if co.get('available'):
        a("\n## Carry-over ledger\n")
        if not co['items']:
            a("- Nothing open.")
        else:
            a("| Item | Owner | Weeks | Status | |")
            a("|---|---|---|---|---|")
            for i in co['items']:
                mark = '🔴' if i['escalate'] else ('✅' if i.get('closed') else '')
                a(f"| {i['id']} — {i['item'][:52]} | {i['owner']} | **{i['weeks_open']}** | "
                  f"{i['status']} | {mark} |")
            esc = co['escalated']
            if esc:
                a(f"\n> 🔴 **{len(esc)} item(s) at 3+ weeks unexecuted.** State plainly in the "
                  f"report that these have not moved: "
                  + ", ".join(f"{i['id']} ({i['weeks_open']}w)" for i in esc))
            else:
                a("\n> ✅ **Nothing open at 3+ weeks.** Closed rows still listed above are "
                  "excluded from escalation by status, not by age.")
            stale = co.get('closed_in_open_section') or []
            if stale:
                a(f"\n> **{len(stale)} closed row(s) still filed under `## Open`** — move them "
                  "to `## Closed` so the section means what it says: "
                  + ", ".join(i['id'] for i in stale))
            dupes = co.get('duplicate_ids') or []
            if dupes:
                a(f"\n> ⚠️ **{len(dupes)} duplicate ledger id(s)** — the same item is aging "
                  "twice and escalating twice. Resolve, do not silently dedupe: "
                  + ", ".join(f"{a_}/{b}" for a_, b in dupes))
            human = co['blocked_on_human']
            if human:
                a(f"\n> **{len(human)} blocked on a human**, not on work: "
                  + ", ".join(f"{i['id']} → {i['owner']}" for i in human)
                  + ". Distinguish these from not-yet-done in §10.")
        a("\n_Update `SEO/carry-over.md` as part of the report — move shipped items to Closed._")
    else:
        a("\n## Carry-over ledger\n\n- ⚠️ `SEO/carry-over.md` missing — carry-over counts "
          "will be guesswork. Create it.")

    a("\n---\n\n## Verification gate — clear before publishing\n")
    a("Every claim below is the kind that has shipped wrong before. Check each by "
      "**execution or an explicit history query**, not by recall:\n")
    a("- [ ] Every superlative — *first / never / largest / only / since tracking began* — "
      "checked against the **full** history, not two adjacent pulls")
    a("- [ ] Every 🔴 flag re-verified live; every channel decline checked against **users**, not sessions")
    a("- [ ] Every claim about code behaviour proved by **running** it (G6)")
    a("- [ ] Every recommendation grepped against CHANGELOG + commit **bodies** for prior rejection (G1)")
    a("- [ ] Every 'broken' finding checked against staging — is it already fixed but unshipped? (G2)")
    a("- [ ] Every opportunity carries an intent label; no bare potential-click number (G8)")
    a("- [ ] Every dwell/bounce figure quotes its **session count and window** (G9)")
    a("- [ ] `git fetch` re-run immediately before executing or choosing a version (G7)")
    a("- [ ] Every due outcome graded; every action shipped this week has an outcome row")
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cur'); ap.add_argument('--prior')
    ap.add_argument('--json'); ap.add_argument('--out')
    ap.add_argument('--no-ga4', action='store_true')
    ap.add_argument('--no-vercel', action='store_true', help='skip the AI-crawler pull')
    ap.add_argument('--no-gsc-live', action='store_true',
                    help='skip the live GSC pulls the outcome ledger uses')
    ap.add_argument('--ai-crawlers-only', action='store_true',
                    help='only pull AI-crawler counts and update the history CSV')
    args = ap.parse_args()

    if args.ai_crawlers_only:
        ac = ai_crawlers()
        for e in ac['errors']:
            print(f"  ! {e}", file=sys.stderr)
        print(f"ai-crawlers: {len(ac['weeks'])} week(s) pulled, "
              f"{len(ac['history'])} in {AI_CRAWLER_CSV.relative_to(ROOT)}")
        return 0 if ac['weeks'] else 1

    if args.cur and args.prior:
        cf, pf = args.cur, args.prior
    else:
        cf, pf = newest_pulls(2)
    try:
        cur, prior = json.load(open(cf)), json.load(open(pf))
    except FileNotFoundError as e:
        sys.exit(f"pull not found: {e.filename}\n"
                 f"available: {', '.join(os.path.basename(f) for f in sorted(glob.glob(str(ROOT/'SEO'/'gsc-fresh-*.json')), reverse=True)[:5])}")
    except json.JSONDecodeError as e:
        sys.exit(f"pull is not valid JSON ({e}) -- re-run gsc_pull_weekly.py")

    ga4 = None
    if not args.no_ga4:
        try:
            from seo_weekly_agent import pull_ga4
            ga4 = pull_ga4(28)
        except Exception as e:
            print(f"  ! GA4 pull failed ({e}) — channels omitted", file=sys.stderr)

    data = {
        'meta': {'cur': os.path.basename(cf), 'prior': os.path.basename(pf),
                 'generated': datetime.now().strftime('%Y-%m-%d %H:%M')},
        'totals': {'cur': cur.get('totals', {}), 'prior': prior.get('totals', {})},
        'movers': movers(cur, prior),
        'page_movers': page_movers(cur, prior),
        'zero_click': zero_click_block(cur, prior),
        'opportunities': opportunities(cur),
        'clusters': clusters(cur),
        'channels': channels(ga4) if ga4 else None,
        'shipping': shipping(),
        'canonical_issues': canonical_sweep(),
        'geo': geo_freshness(),
        'geo_results': geo_results(),
        'geo_sources': geo_sources(),
        'outcomes': outcomes(live=not args.no_gsc_live),
        'ai_crawlers': None if args.no_vercel else ai_crawlers(),
        'carry_over': carry_over(),
        'ga4_detail': ga4_detail() if ga4 else None,
        'repo_health': repo_health(),
        'striking_distance_count': len([r for r in query_index(cur).values()
                                        if 5 <= r.get('position', 99) <= 15
                                        and r.get('impressions', 0) >= 10]),
    }
    md = render(data)
    if args.out:
        Path(args.out).write_text(md); print(f"wrote {args.out}", file=sys.stderr)
    else:
        print(md)
    if args.json:
        json.dump(data, open(args.json, 'w'), indent=1, default=str)
        print(f"wrote {args.json}", file=sys.stderr)
    return 0


if __name__ == '__main__':
    sys.exit(main())
