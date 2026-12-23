#!/usr/bin/env python3.11
"""Ask a few questions many times, so a gap (or a fix) is measured rather than guessed.

The weekly monitor asks every question twice per engine. That is enough for a trend over 68
questions and far too little for one question: 0 of 2 is compatible with a true rate of 60%.
This tops the chosen questions up to --target deep answers per engine today (default 10), on top
of whatever the weekly run collected.

Results go to geo-deep.csv, NOT geo-results.csv: the weekly reports average whole runs, and a run
holding only the hard questions would drag that average down.

    python3.11 SEO/geo/deep_sample.py --target 10 "question one" "question two"
"""
import argparse
import collections
import csv
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import track_geo as tg  # noqa: E402

DEEP = tg.HERE / 'geo-deep.csv'
FIELDS = tg.RESULT_FIELDS + ['domains']
PER_ENGINE = 4      # parallel requests per engine
SLOWER = {'perplexity': 1}      # 71 of 360 calls hit its rate limit at 4 (2026-12-23)


def already(day, path=DEEP):
    n = collections.Counter()
    if path.exists():
        for r in csv.DictReader(path.open(newline='')):
            if r['date'] == day:
                n[r['engine'], r['query']] += 1
    return n


def sample(questions, target=10, engines=tuple(tg.MODELS)):
    """Append rows; returns (rows, errors). An engine without a key, or out of credit, is an
    error line and the others continue."""
    day, blocks = datetime.now().strftime('%Y-%m-%d'), {q: b for b, q in tg.load_queries()}
    have, errors, lock = already(day), [], threading.Lock()
    if not DEEP.exists():
        with DEEP.open('w', newline='') as f:
            csv.DictWriter(f, fieldnames=FIELDS, lineterminator='\n').writeheader()

    def save(row):                      # as it arrives: a crash must not lose paid answers
        with lock, DEEP.open('a', newline='') as f:
            csv.DictWriter(f, fieldnames=FIELDS, lineterminator='\n').writerow(row)
        return row

    def one(ask, eng, q, i):
        text, urls = tg.ask_checked(ask, q, tg.PLACES.get(blocks.get(q), ''))
        named, src, url, comps = tg.classify(text, urls)
        return {'date': day, 'engine': eng, 'block': blocks.get(q, '-'), 'query': q,
                'named_in_answer': 'Y' if named else 'N', 'in_source_set': 'Y' if src else 'N',
                'kabatone_url': url, 'competitors': '; '.join(comps), 'run': i,
                'domains': ';'.join(tg.domains_of(urls))}

    def engine(eng):
        ask = tg.ENGINES[eng](tg.MODELS[eng])
        if ask is None:
            errors.append(f'{eng}: no key')
            return []
        jobs = [(q, i) for q in questions for i in range(have[eng, q] + 1, target + 1)]
        rows, dead = [], []

        def guarded(job):
            if dead:
                return
            try:
                for wait in (10, 30, 60, 0):
                    try:
                        rows.append(save(one(ask, eng, *job)))
                        break
                    except tg.FatalEngineError:
                        raise
                    except Exception as e:
                        if not wait or '429' not in str(e):
                            raise
                        time.sleep(wait)
            except tg.FatalEngineError as e:
                dead.append(str(e)[:160])
            except Exception as e:
                errors.append(f'{eng}: {job[0][:40]}: {str(e)[:100]}')
        with ThreadPoolExecutor(SLOWER.get(eng, PER_ENGINE)) as ex:
            list(ex.map(guarded, jobs))
        if dead:
            errors.append(f'{eng}: stopped: {dead[0]}')
        return rows

    with ThreadPoolExecutor(len(engines)) as ex:
        rows = [r for rs in ex.map(engine, engines) for r in rs]
    return rows, errors


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('questions', nargs='+')
    ap.add_argument('--target', type=int, default=10)
    ap.add_argument('--engines', default=','.join(tg.MODELS))
    a = ap.parse_args()
    rows, errors = sample(a.questions, a.target, tuple(a.engines.split(',')))
    tally = collections.defaultdict(lambda: [0, 0])
    for r in rows:
        tally[r['query'], r['engine']][0] += r['named_in_answer'] == 'Y'
        tally[r['query'], r['engine']][1] += 1
    for (q, e), (y, n) in sorted(tally.items()):
        print(f'{y:>2}/{n:<2} {e:<10} {q[:80]}')
    if not rows and not errors:
        print(f'every question already has {a.target} answers per engine today')
    for e in errors:
        print('ERROR', e)
    sys.exit(1 if errors else 0)
