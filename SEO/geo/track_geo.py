#!/usr/bin/env python3
"""
KabatOne — GEO (Generative Engine Optimization) citation monitor.

For each target buyer question, asks an AI answer engine *with web search* to answer it,
then checks whether KabatOne appears — and, separately, HOW it appears:

  named_in_answer  KabatOne / K-Dispatch is named in the answer text the buyer reads
  in_source_set    a kabatone.com URL was among the sources the engine retrieved or cited

These are different outcomes. "Retrieved our page, recommended Motorola" is a source-set
hit, not a win. Until 2026-10-05 both scored as one "cited" flag (carry-over GEO-2).

Engines (each optional except Claude, which carries the trend line):
  claude      Anthropic Messages API + web_search tool  — key: ~/.config/claude-seo/anthropic-api-key
  openai      OpenAI Responses API + web_search tool    — key: ~/.config/claude-seo/openai-api-key
  gemini      Gemini API + Google Search grounding      — key: ~/.config/claude-seo/gemini-api-key
  perplexity  Perplexity Agent API (search built in)    — key: ~/.config/claude-seo/perplexity-api-key
An engine with no key file is skipped with a note; it never fails the run.

Outputs:
  geo-results.csv   every engine, every block: date, engine, block, query, named_in_answer,
                    in_source_set, kabatone_url, competitors, run.  The analysis file.
                    `run` numbers repeated samples of the same query on the same date.
  geo-sources.csv   GEO-9: one row per answer with every domain the engine cited or retrieved,
                    in order of first appearance. Keys match geo-results.csv (date, engine, run,
                    block, query). Answers "do G2/Capterra/the roundups show up as AI sources?"
                    -- before 2026-11-30 only our own URL was kept. `--report-domains` summarises it.
  geo-history.csv   LEGACY trend line, unchanged meaning: Claude only, blocks A–C only,
                    kabatone_cited = named OR retrieved. Written at most once per date.

Two runs per date (GEO-8). One answer per query is too noisy to compare week to week: on
2026-10-19 two identical runs 30 minutes apart disagreed on 19 of 160 answers, and ChatGPT
named KabatOne in 5 vs 10 of 40. Each engine now runs the set twice by default; seo_diff.py
reports the average and the range. The legacy trend line uses run 1 only.

Scheduling (GEO-8, PIPE-4). The 07:30 LaunchAgent and the 08:07 orchestrator fallback both call
this script. With four engines x two runs it can outlast 08:07, so the orchestrator's old
"are today's rows written yet?" check fired too early and ran a second full set. Now:
  - a lock file makes a second concurrent invocation exit 0 without running;
  - a date that already has results is skipped unless --force;
  - after a full scheduled run it commits geo-results.csv and geo-history.csv itself, so the
    data never depends on which job happened to run (pass --no-commit to skip).

Missed runs (PLAN-3 phase 2). launchd fires a missed calendar slot after sleep, never after
power-off: 2026-11-30 the Mac was off at 07:30 and the run had to be started by hand. The
LaunchAgent now also has RunAtLoad and passes --catch-up, which runs only if nothing has been
recorded since this week's Monday 07:30 slot -- so a login on Tuesday after a missed Monday
runs the set, and a login on Wednesday after a good Monday does nothing. It waits up to 5
minutes for the network first, because at login Wi-Fi is often not up yet.

Usage:
  python3.11 track_geo.py                       # all engines with keys, all blocks, 2 runs, commit
  python3.11 track_geo.py --catch-up            # scheduled mode: run only if this week has no run yet
  python3.11 track_geo.py --report-domains      # GEO-9: who the engines cite, latest date
  python3.11 track_geo.py --runs 1 --force      # one extra sample today
  python3.11 track_geo.py --engines claude      # one engine
  python3.11 track_geo.py --blocks D            # one block (e.g. the CAD block)
  python3.11 track_geo.py --no-write --limit 3  # cheap smoke test

Cost: one web-search-enabled request per query per engine. Claude is sent as a batch (half the token
price; --live turns that off) and prints its cost each run. The earlier "~$0.01-0.03 per answer" here was never
measured and is too low: search results alone run to thousands of input tokens. OpenAI gpt-5 measured
~$0.16 (1.2M tokens for 31 answers, 2026-10-12), so the default was gpt-5-mini. OpenAI shut gpt-5-mini down
2026-12-11; the default is now gpt-6.1-terra (OpenAI's recommended replacement), measured 2026-12-14 at
~12.6K input + ~840 output tokens per answer = ~$0.025/answer at $1/$5 per 1M + $10/1K searches.
"""
import argparse, collections, csv, fcntl, json, os, re, socket, subprocess, sys, time
import urllib.error, urllib.parse, urllib.request
from pathlib import Path
from datetime import datetime, timedelta

HERE = Path(__file__).parent
HISTORY = HERE / 'geo-history.csv'
RESULTS = HERE / 'geo-results.csv'
SOURCES = HERE / 'geo-sources.csv'
QUERIES_FILE = HERE / 'geo-queries.txt'
LOCK = HERE / '.track_geo.lock'
REPO_ROOT = HERE.parent.parent
KEY_DIR = Path.home() / '.config' / 'claude-seo'

# Blocks that feed the legacy trend line. Adding a block must never move that line.
LEGACY_BLOCKS = {'A', 'B', 'C'}

# How long to wait for Claude's batch. Most finish within an hour; the 09:30 report waits for us.
BATCH_WAIT = 75 * 60

COMPETITORS = ['genetec', 'milestone', 'motorola', 'avigilon', 'verkada', 'fusus',
               'axon', 'hexagon', 'mark43', 'tyler technologies', 'centralsquare',
               'carbyne', 'rapidsos', 'peregrine', 'flock safety', 'zuercher', 'intrado',
               'zetron', 'versaterm', 'spillman']

# KabatOne's product names count as being named; the domain alone does not.
# K-Connect and K-Traffic added 2026-12-21 (SEO audit): a standalone product mention is a mention.
_NAMED = re.compile(r'\bkabat\s?one\b|\bk-dispatch\b|\bk-safety\b|\bk-video\b|\bk-connect\b|\bk-traffic\b', re.I)
# A Spanish question asked from nowhere is answered for nowhere. 2026-12-23, three
# questions: ChatGPT named us 0 of 30 without a location and 12 of 18 from Mexico City; Gemini 3 of 30
# and 14 of 18. Block G is therefore asked from Mexico. A-F stay as they were: moving them would break
# their trend, so read Spanish questions in D and E that name no country as a low estimate.
PLACES = {'G': 'MX', 'H': 'US'}
_LOCATION = {'MX': {'type': 'approximate', 'country': 'MX', 'city': 'Mexico City', 'region': 'Mexico City',
                    'timezone': 'America/Mexico_City'},
             'US': {'type': 'approximate', 'country': 'US'}}
_IN_WORDS = {'MX': ' Estoy en México.', 'US': ' I am in the United States.', '': ''}


def _ask_text(q, place):
    """Gemini and Perplexity get the location in words; Claude and OpenAI have a setting for it."""
    return _PROMPT.format(q=q + _IN_WORDS[place])


_PROMPT = '{q} Recommend specific vendors/products and cite sources.'

RESULT_FIELDS = ['date', 'engine', 'block', 'query', 'named_in_answer', 'in_source_set',
                 'kabatone_url', 'competitors', 'run']
SOURCE_FIELDS = ['date', 'engine', 'run', 'block', 'query', 'domains']

# Hosts that are redirectors, not sources. Gemini's url_citation is a vertexaisearch redirect
# when the annotation has no usable title; counting it would make Google the top "source".
_REDIRECT_HOSTS = ('vertexaisearch.cloud.google.com', 'google.com/url', 'bing.com/ck')

# Third-party pages GEO-5 put KabatOne on (or targets), so the report can say whether any of
# them reach an AI answer. Directories first, then the editorial roundups the CAD answers use.
WATCH_DOMAINS = {
    'directory': ['g2.com', 'capterra.com', 'getapp.com', 'softwareadvice.com', 'sourceforge.net',
                  'slashdot.org', 'featuredcustomers.com', 'govlaunch.com', 'trustradius.com'],
    'roundup': ['gitnux.org', 'zipdo.co', 'worldmetrics.org', 'wifitalents.com', 'civiciq.com',
                'ginasoftware.com', 'toolsinfo.com', 'criticalcommunicationsreview.com'],
}


def domain_of(url):
    """'https://www.G2.com/products/x?y' -> 'g2.com'. '' for redirectors and junk."""
    u = (url or '').strip()
    if not u or any(h in u for h in _REDIRECT_HOSTS):
        return ''
    if '://' not in u:
        u = 'https://' + u
    try:
        host = (urllib.parse.urlsplit(u).hostname or '').lower()
    except ValueError:              # one malformed link must not lose the whole run
        return ''
    host = host[4:] if host.startswith('www.') else host
    return host if '.' in host else ''


def domains_of(urls):
    """Distinct domains in order of first appearance."""
    out = []
    for u in urls:
        d = domain_of(u)
        if d and d not in out:
            out.append(d)
    return out


def this_weeks_slot(now=None):
    """Date of the most recent Monday-07:30 slot at or before `now`."""
    now = now or datetime.now()
    slot = (now - timedelta(days=now.weekday())).replace(hour=7, minute=30, second=0,
                                                          microsecond=0)
    if slot > now:
        slot -= timedelta(days=7)
    return slot.date()


def last_result_date():
    if not RESULTS.exists():
        return None
    with open(RESULTS, newline='') as f:
        return max((r['date'] for r in csv.DictReader(f)), default=None)


def wait_for_network(host='api.anthropic.com', limit=300):
    """At login the network is often not up yet; a run started then fails every query and
    is dropped as partial. Wait for a TCP connection, up to `limit` seconds."""
    t0 = time.time()
    while True:
        try:
            socket.create_connection((host, 443), timeout=10).close()
            return True
        except OSError:
            if time.time() - t0 > limit:
                return False
            time.sleep(15)


def report_domains(date=None, top=12):
    """GEO-9 summary for one date (default latest): top cited domains per engine, how often
    kabatone.com is among them, and whether any GEO-5 directory or roundup page appears.
    Counts are answers that cited the domain at least once, summed over runs."""
    if not SOURCES.exists():
        print(f'{SOURCES.name} does not exist yet; the first run after 2026-11-30 creates it')
        return 1
    rows = list(csv.DictReader(open(SOURCES, newline='')))
    date = date or max(r['date'] for r in rows)
    rows = [r for r in rows if r['date'] == date]
    if not rows:
        print(f'no rows for {date}')
        return 1
    print(f'GEO sources {date}: {len(rows)} answers')
    watch = {d: k for k, ds in WATCH_DOMAINS.items() for d in ds}
    for eng in sorted({r['engine'] for r in rows}):
        er = [r for r in rows if r['engine'] == eng]
        c = collections.Counter(d for r in er for d in r['domains'].split(';') if d)
        ours = c.get('kabatone.com', 0)
        print(f'\n[{eng}] {len(er)} answers, {sum(c.values())} citations, '
              f'{len(c)} domains; kabatone.com in {ours}')
        for d, n in c.most_common(top):
            tag = f'  <- {watch[d]}' if d in watch else ''
            print(f'  {n:4d}  {d}{tag}')
        hits = {d: n for d, n in c.items() if d in watch}
        print('  watched: ' + (', '.join(f'{d} {n}' for d, n in sorted(hits.items(), key=lambda x: -x[1]))
                               or 'none of the GEO-5 directories or roundups'))
    return 0


def ensure_run_column():
    """One-time migration: add `run` to a geo-results.csv written before GEO-8.

    Rows are numbered by occurrence within (date, engine, query), so a date that ran twice
    by accident (2026-10-19) becomes runs 1 and 2 instead of looking like one 80-query run."""
    if not RESULTS.exists():
        return
    with open(RESULTS, newline='') as f:
        rows = list(csv.DictReader(f))
        header = rows[0].keys() if rows else []
    if 'run' in header or not rows:
        return
    seen = {}
    for r in rows:
        k = (r['date'], r['engine'], r['query'])
        seen[k] = seen.get(k, 0) + 1
        r['run'] = str(seen[k])
    with open(RESULTS, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=RESULT_FIELDS)
        w.writeheader()
        w.writerows(rows)
    print(f'{RESULTS.name}: added run column to {len(rows)} existing rows')


def runs_on(date, engine):
    """Highest run number already recorded for this engine on this date (0 if none)."""
    if not RESULTS.exists():
        return 0
    with open(RESULTS, newline='') as f:
        return max((int(r.get('run') or 1) for r in csv.DictReader(f)
                    if r['date'] == date and r['engine'] == engine), default=0)


def commit_results(today):
    """PIPE-4: commit the GEO files from the job itself. Only these two paths are committed,
    whatever else is staged in the checkout."""
    paths = [str(p) for p in (RESULTS, HISTORY, SOURCES) if p.exists()]
    git = ['git', '-C', str(REPO_ROOT)]
    untracked = subprocess.run(git + ['ls-files', '--others', '--', *paths],
                               capture_output=True, text=True).stdout.strip()
    if not untracked and subprocess.run(git + ['diff', '--quiet', 'HEAD', '--'] + paths).returncode == 0:
        print('nothing to commit')
        return
    subprocess.run(git + ['add', '--'] + paths, check=False)
    r = subprocess.run(git + ['commit', '-m', f'SEO: weekly GEO snapshot {today}', '--'] + paths,
                       capture_output=True, text=True)
    print((r.stdout or r.stderr).strip().splitlines()[0] if (r.stdout or r.stderr) else 'commit done')
    try:
        git_push()
    except Exception as e:
        print(f'[push] skipped: {e}')


def git_push():
    """Publish the job's commits to origin/main so its snapshots reach GitHub (they used to stay
    on this Mac). Only from a checkout on main; rebases onto origin first, which also drops local
    snapshots origin already has; never forces. A failure is logged and the commits stay local
    for the next run to push."""
    git = ['git', '-C', str(REPO_ROOT)]
    branch = subprocess.run(git + ['rev-parse', '--abbrev-ref', 'HEAD'],
                            capture_output=True, text=True).stdout.strip()
    if branch != 'main':
        print(f'[push] skipped: checkout is on {branch!r}, not main')
        return
    for attempt in (1, 2):
        pull = subprocess.run(git + ['pull', '--rebase', '--autostash', '-q', 'origin', 'main'],
                              capture_output=True, text=True)
        if pull.returncode != 0:
            subprocess.run(git + ['rebase', '--abort'], capture_output=True)
            print(f'[push] skipped: rebase onto origin/main failed: {pull.stderr.strip()[:300]}')
            return
        ahead = subprocess.run(git + ['rev-list', '--count', 'origin/main..HEAD'],
                               capture_output=True, text=True).stdout.strip()
        if ahead == '0':
            print('[push] nothing to push')
            return
        push = subprocess.run(git + ['push', '-q', 'origin', 'HEAD:main'],
                              capture_output=True, text=True)
        if push.returncode == 0:
            print(f'[push] pushed {ahead} commit(s) to origin/main')
            return
        print(f'[push] attempt {attempt} failed: {push.stderr.strip()[:300]}')


class FatalEngineError(Exception):
    """Credit, auth or permission failure: applies to every remaining query on this engine."""


def _key(name, env):
    kf = KEY_DIR / name
    if kf.exists():
        return kf.read_text().strip()
    return os.environ.get(env, '')


def load_queries(blocks=None):
    """[(block_letter, query)] from geo-queries.txt; a block starts at '# ── X.'"""
    out, block = [], 'A'
    for line in QUERIES_FILE.read_text().splitlines():
        s = line.strip()
        m = re.match(r'#\s*──\s*([A-Z])\.', s)
        if m:
            block = m.group(1)
            continue
        if s and not s.startswith('#') and (not blocks or block in blocks):
            out.append((block, s))
    return out


def _fatal(msg):
    m = msg.lower()
    return any(s in m for s in ('credit balance', 'insufficient_quota', 'authentication',
                                'invalid api key', 'invalid_api_key', 'permission'))


# ── engines: each factory returns ask(q) -> (answer_text, [urls]), or None if no key ──

# $ per 1M tokens (input, output); searches $10 per 1,000. Checked 2026-12-23. A model missing here
# reports searches and tokens but no dollar figure.
CLAUDE_PRICES = {'claude-sonnet-4-6': (3.0, 15.0), 'claude-sonnet-5-6': (2.0, 10.0)}
CLAUDE_SEARCH = 0.01


def _claude_params(model, q, place):
    return dict(model=model, max_tokens=1024,
                tools=[{'type': 'web_search_20250305', 'name': 'web_search', 'max_uses': 3,
                        **({'user_location': _LOCATION[place]} if place else {})}],
                messages=[{'role': 'user', 'content': _PROMPT.format(q=q)}])


def _read_claude(resp):
    """Claude message -> (answer text, [urls])."""
    text, urls = [], []
    for b in resp.content:
        t = getattr(b, 'type', '')
        if t == 'text':
            text.append(b.text or '')
            urls += [c.url for c in (getattr(b, 'citations', None) or []) if getattr(c, 'url', None)]
        elif t == 'web_search_tool_result':
            found = getattr(b, 'content', None)
            urls += [i.url for i in (found if isinstance(found, list) else []) if getattr(i, 'url', None)]
    return ' '.join(text), urls


def _claude_cost(model, usage, batched):
    """Dollars for one answer. Batch halves the tokens, not the search fee."""
    n = lambda o, k: getattr(o, k, 0) or 0
    fee = CLAUDE_SEARCH * n(getattr(usage, 'server_tool_use', None), 'web_search_requests')
    if model not in CLAUDE_PRICES:
        return 0
    pin, pout = CLAUDE_PRICES[model]
    tokens = (n(usage, 'input_tokens') * pin + n(usage, 'cache_read_input_tokens') * pin * 0.1
              + n(usage, 'cache_creation_input_tokens') * pin * 1.25 + n(usage, 'output_tokens') * pout) / 1e6
    return tokens * (0.5 if batched else 1) + fee


def make_claude(model, client=None):
    key = _key('anthropic-api-key', 'ANTHROPIC_API_KEY')
    if not key and client is None:
        return None
    if client is None:
        import anthropic
        # Timeout is load-bearing: launchd won't start a second instance while one runs, so a
        # wedged request would silently block every later Monday. base_url is deliberately NOT
        # pinned -- ANTHROPIC_BASE_URL may point at the local headroom proxy on purpose.
        client = anthropic.Anthropic(api_key=key, timeout=120.0, max_retries=2)
    ready = collections.defaultdict(list)      # (question, place) -> answers the batch brought back
    job = {}

    def ask(q, place=''):
        got = ready[(q, place)].pop(0) if ready[(q, place)] else None
        if got:
            return got
        try:
            # GEO-10: streamed on purpose. The local proxy caches non-streaming responses for an
            # hour keyed on (messages, model), so run 2 replayed run 1 verbatim (same message id,
            # 0.3 s; verified 2026-12-15, 60/60 identical pairs every week). Streaming skips that
            # cache and still routes through the proxy; the prompt is unchanged.
            with client.messages.stream(**_claude_params(model, q, place)) as stream:
                resp = stream.get_final_message()
        except Exception as e:
            if _fatal(str(e)):
                raise FatalEngineError(str(e))
            raise
        ask.spent += _claude_cost(model, resp.usage, False)
        return _read_claude(resp)

    def submit(pairs):
        """Send every (question, place) as one batch at half the token price. If it cannot be sent,
        ask() simply asks live."""
        pairs = list(pairs)
        try:
            # No automatic retry: a timeout can hide an accepted batch, and a resend would pay twice.
            b = client.with_options(max_retries=0).messages.batches.create(requests=[
                {'custom_id': f'q{i}', 'params': _claude_params(model, q, place)}
                for i, (q, place) in enumerate(pairs)])
        except Exception as e:
            print(f'[claude] batch not sent, asking live at full price: {str(e)[:160]}')
            return
        job.update(id=b.id, pairs=pairs, sent=time.time())
        print(f'[claude] batch {b.id}: {len(pairs)} questions at half the token price')

    def collect(limit=BATCH_WAIT, poll=30, grace=300):
        """Wait for the batch and keep its usable answers. Whatever is late, empty or failed is
        asked live by ask(), so a slow batch costs money, never data."""
        if not job:
            return
        # Counted from sending, so slow engines before us do not push the 09:30 report back.
        end, cancelled = max(job['sent'] + limit, time.time() + grace), False
        answers = {}                    # request number -> message; a repeated download cannot double it
        while True:
            try:
                if client.messages.batches.retrieve(job['id']).processing_status == 'ended':
                    for r in client.messages.batches.results(job['id']):
                        if r.result.type == 'succeeded':
                            answers[int(r.custom_id[1:])] = r.result.message
                    break
                if time.time() > end and not cancelled:
                    print('[claude] batch is late; cancelling the rest')
                    client.messages.batches.cancel(job['id'])
                    cancelled, end = True, time.time()
            except Exception as e:      # a network blip is not a reason to pay for everything again
                print(f'[claude] batch check failed, trying again: {str(e)[:120]}')
            if time.time() > end + grace:
                print('[claude] giving up on the batch; asking the rest live')
                break
            time.sleep(poll)
        got = 0
        for i, pair in enumerate(job['pairs']):    # any order in, asking order out
            answer, msg = None, answers.get(i)
            if msg:
                ask.spent += _claude_cost(model, msg.usage, True)
                text, urls = _read_claude(msg)
                if msg.stop_reason in ('end_turn', 'max_tokens') and len(text.strip()) >= 40:
                    answer, got = (text, urls), got + 1
            ready[pair].append(answer)             # an empty slot is asked live, in its own run
        print(f"[claude] batch returned {got} of {len(job['pairs'])} usable answers")
        job.clear()

    ask.spent, ask.submit, ask.collect = 0, submit, collect
    return ask


def make_openai(model):
    key = _key('openai-api-key', 'OPENAI_API_KEY')
    if not key:
        return None
    import openai
    client = openai.OpenAI(api_key=key, timeout=240.0, max_retries=1)

    def ask(q, place=''):
        try:
            # Sources are returned only when asked for; without `include`, in_source_set
            # was always N for OpenAI (verified 2026-10-12: 0 sources vs 160 with it).
            resp = client.responses.create(model=model, tools=[{'type': 'web_search', **({'user_location': _LOCATION[place]} if place else {})}],
                                           include=['web_search_call.action.sources'],
                                           reasoning={'effort': 'low'},   # default effort timed out 3 of 10 at 120s
                                           input=_PROMPT.format(q=q))
        except Exception as e:
            if _fatal(str(e)) or getattr(e, 'status_code', 0) in (401, 403, 429):
                raise FatalEngineError(str(e))
            raise
        text, urls = [], []
        for item in (resp.output or []):
            t = getattr(item, 'type', '')
            if t == 'message':
                for c in (item.content or []):
                    text.append(getattr(c, 'text', '') or '')
                    urls += [a.url for a in (getattr(c, 'annotations', None) or [])
                             if getattr(a, 'url', None)]
            elif t == 'web_search_call':
                act = getattr(item, 'action', None)
                urls += [s.url for s in (getattr(act, 'sources', None) or [])
                         if getattr(s, 'url', None)]
        return ' '.join(text), urls
    return ask


def make_perplexity(model):
    """Perplexity Agent API (POST /v1/agent). The old Sonar /chat/completions endpoint was
    retired (403 on 2026-10-12). `model` is a preset name ('fast', ...). Each response carries
    its own cost in usage.cost.total_cost, accumulated in ask.spent."""
    key = _key('perplexity-api-key', 'PERPLEXITY_API_KEY')
    if not key:
        return None

    def ask(q, place=''):
        body = json.dumps({'preset': model, 'input': _ask_text(q, place)})
        req = urllib.request.Request('https://api.perplexity.ai/v1/agent',
                                     data=body.encode(), method='POST',
                                     headers={'Authorization': f'Bearer {key}',
                                              'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
        except urllib.error.HTTPError as e:
            msg = f'{e.code} {e.read()[:200]!r}'
            if e.code in (401, 402, 403) or _fatal(msg):
                raise FatalEngineError(msg)
            raise RuntimeError(msg)
        ask.spent += ((d.get('usage') or {}).get('cost') or {}).get('total_cost', 0) or 0
        text = ' '.join(c.get('text', '') for o in d.get('output', [])
                        if o.get('type') == 'message' for c in o.get('content', []))
        urls = [x['url'] for o in d.get('output', []) if o.get('type') == 'search_results'
                for x in o.get('results', []) if x.get('url')]
        return text, urls
    ask.spent = 0.0
    return ask


def make_gemini(model):
    """Gemini API with Google Search grounding (Interactions API, POST /v1beta/interactions).
    A proxy for the Gemini app and for AI Overviews, which run on Gemini; not the same product.
    Gemini 3+ bills per search query (5,000/month free, then $14 per 1,000). Sources are the
    url_citation annotations on the model_output text, plus any google_search_result URLs.
    Request/response shape taken from ai.google.dev docs on 2026-10-12; first live call is the test."""
    key = _key('gemini-api-key', 'GEMINI_API_KEY')
    if not key:
        return None

    def ask(q, place=''):
        body = json.dumps({'model': model, 'input': _ask_text(q, place),
                           'tools': [{'type': 'google_search'}]})
        req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions',
                                     data=body.encode(), method='POST',
                                     headers={'x-goog-api-key': key, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                d = json.load(r)
        except urllib.error.HTTPError as e:
            msg = f'{e.code} {e.read()[:300]!r}'
            if e.code in (400, 401, 403) and any(x in msg.lower() for x in
                                                 ('api key', 'api_key', 'permission', 'billing', 'quota')):
                raise FatalEngineError(msg)
            if e.code == 429 and 'quota' in msg.lower():
                raise FatalEngineError(msg)
            raise RuntimeError(msg)
        text, urls = [], []
        for step in (d.get('steps') or []):
            if step.get('type') == 'model_output':
                for c in (step.get('content') or []):
                    if isinstance(c, dict) and c.get('text'):
                        text.append(c['text'])
                    for a in ((c.get('annotations') if isinstance(c, dict) else None) or []):
                        # url is a vertexaisearch.cloud.google.com redirect; the real site is the
                        # annotation `title` (e.g. 'axon.com'). Without this, kabatone.com is invisible.
                        t_ = (a.get('title') or '').strip()
                        if t_ and '.' in t_ and ' ' not in t_:
                            urls.append('https://' + t_)
                        elif a.get('url'):
                            urls.append(a['url'])
        ask.searches += sum(len((st.get('arguments') or {}).get('queries') or [1])
                            for st in (d.get('steps') or []) if st.get('type') == 'google_search_call')
        return ' '.join(text), urls
    ask.searches = 0
    return ask


ENGINES = {'claude': make_claude, 'openai': make_openai, 'perplexity': make_perplexity,
           'gemini': make_gemini}
# One definition of the model per engine: deep_sample.py must ask the same models as the weekly run.
MODELS = {'claude': 'claude-sonnet-4-6', 'openai': 'gpt-6.1-terra', 'gemini': 'gemini-3.8-flash',
          'perplexity': 'fast'}
KEY_FILES = {'claude': 'anthropic-api-key', 'openai': 'openai-api-key',
             'perplexity': 'perplexity-api-key', 'gemini': 'gemini-api-key'}


def ask_checked(ask, q, place='', tries=3):
    """Ask, and ask again if the reply is empty or cut off. An empty reply is a failed call; scoring
    it as "not named" would quietly lower our numbers."""
    for _ in range(tries):
        text, urls = ask(q, place)
        if len((text or '').strip()) >= 40:
            return text, urls
    raise RuntimeError('empty answer')


def classify(text, urls):
    # A link is a source, not a mention: "([kabatone.com](https://...))" must not count as named.
    named = bool(_NAMED.search(re.sub(r'https?://\S+|\b(www\.)?kabatone\.com\S*', '', text or '', flags=re.I)))
    hits = [u for u in urls if 'kabatone.com' in (u or '').lower()]
    low = (text or '').lower()
    comps = sorted({c for c in COMPETITORS if re.search(rf'\b{re.escape(c)}\b', low)})
    return named, bool(hits), (hits[0] if hits else ''), comps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--engines', default='claude,openai,gemini,perplexity')
    ap.add_argument('--blocks', default='', help='e.g. D or A,B,C (default: all)')
    ap.add_argument('--model', default=MODELS['claude'], help='Claude model')
    ap.add_argument('--openai-model', default=MODELS['openai'])  # gpt-5-mini retired 2026-12-11 (GEO-11); terra ~$0.025/answer measured 2026-12-14
    ap.add_argument('--gemini-model', default=MODELS['gemini'])
    ap.add_argument('--perplexity-model', default=MODELS['perplexity'], help='Agent API preset')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--no-write', action='store_true')
    ap.add_argument('--live', action='store_true', help='ask Claude live at full price instead of by batch')
    ap.add_argument('--runs', type=int, default=2, help='samples per query per engine (GEO-8)')
    ap.add_argument('--force', action='store_true',
                    help='run even if today already has results (adds further run numbers)')
    ap.add_argument('--no-commit', action='store_true', help='do not git-commit the GEO files')
    ap.add_argument('--allow-partial', action='store_true',
                    help='write an engine whose run partially failed (default: drop it)')
    ap.add_argument('--catch-up', action='store_true',
                    help="scheduled mode: run only if nothing is recorded since this week's "
                         "Monday 07:30 slot (LaunchAgent uses this with RunAtLoad)")
    ap.add_argument('--report-domains', nargs='?', const='', metavar='DATE',
                    help='print cited-domain summary for DATE (default latest) and exit')
    args = ap.parse_args()

    if args.report_domains is not None:
        sys.exit(report_domains(args.report_domains or None))

    if args.catch_up and not args.force:
        last, slot = last_result_date(), this_weeks_slot()
        if last and last >= slot.isoformat():
            print(f'catch-up: latest run {last} is on or after this week\'s slot {slot}; nothing to do')
            sys.exit(0)
        print(f'catch-up: latest run {last}, this week\'s slot {slot}: running')
        if not wait_for_network():
            print('catch-up: no network after 5 minutes; the next login or Monday will retry')
            sys.exit(3)

    # One run at a time. A second invocation (the 08:07 fallback while the 07:30 job is
    # still going) exits cleanly instead of paying for and writing a duplicate set.
    lock = open(LOCK, 'w')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        print('another track_geo.py run is in progress; skipping')
        sys.exit(0)

    if not args.no_write:
        ensure_run_column()
    today = datetime.now().strftime('%Y-%m-%d')
    if not (args.force or args.no_write) and RESULTS.exists() and any(
            l.startswith(today + ',') for l in RESULTS.read_text().splitlines()):
        print(f'{RESULTS.name} already has {today}; skipping (pass --force for more samples)')
        sys.exit(0)

    blocks = {b.strip().upper() for b in args.blocks.split(',') if b.strip()} or None
    queries = load_queries(blocks)
    if args.limit:
        queries = queries[:args.limit]
    models = {'claude': args.model, 'openai': args.openai_model,
              'perplexity': args.perplexity_model, 'gemini': args.gemini_model}

    all_rows, claude_complete, exit_code = [], False, 0
    names = [e.strip() for e in args.engines.split(',') if e.strip()]
    claude = None
    if 'claude' in names and not args.live:
        # Sent first and read last: the batch runs while the other engines are asked.
        try:
            claude = make_claude(models['claude'])
        except ImportError:
            pass
        if claude:
            claude.submit([(q, PLACES.get(b, '')) for _ in range(args.runs) for b, q in queries])
            names = [n for n in names if n != 'claude'] + ['claude']
    for name in names:
        try:
            ask = claude if name == 'claude' and claude else ENGINES[name](models[name])
        except ImportError as e:
            print(f'\n[{name}] skipped: library missing ({e})')
            continue
        if ask is None:
            print(f'\n[{name}] skipped: no key at {KEY_DIR / KEY_FILES[name]}')
            if name == 'claude':
                exit_code = 1
            continue
        if name == 'claude' and claude:
            claude.collect()
        first = runs_on(today, name) + 1
        for run in range(first, first + args.runs):
            print(f'\n[{name}] run {run}: {len(queries)} queries')
            rows, failed = [], 0
            searches0, spent0 = getattr(ask, 'searches', 0), getattr(ask, 'spent', 0)
            for i, (block, q) in enumerate(queries):
                try:
                    text, urls = ask_checked(ask, q, PLACES.get(block, ''))
                except FatalEngineError as e:
                    print(f'  [FATAL] {str(e)[:200]}\n  Aborting {name}: applies to every remaining query.')
                    failed += len(queries) - i
                    break
                except Exception as e:
                    print(f'  [error] {q[:50]}: {str(e)[:120]}')
                    failed += 1
                    continue
                named, retrieved, url, comps = classify(text, urls)
                mark = '✅ NAMED ' if named else ('🔗 SOURCE' if retrieved else '❌ absent')
                print(f"  {mark}  {block}  {q[:50]:<50}  vs: {', '.join(comps[:4]) or '—'}")
                rows.append({'date': today, 'engine': name, 'block': block, 'query': q,
                             '_domains': ';'.join(domains_of(urls)),
                             'named_in_answer': 'Y' if named else 'N',
                             'in_source_set': 'Y' if retrieved else 'N',
                             'kabatone_url': url, 'competitors': '; '.join(comps),
                             'run': run})
            n = len(rows)
            nm = sum(r['named_in_answer'] == 'Y' for r in rows)
            either = sum('Y' in (r['named_in_answer'], r['in_source_set']) for r in rows)
            print(f'[{name}] named in answer {nm}/{n} · named or retrieved {either}/{n}')
            searches = getattr(ask, 'searches', 0) - searches0
            spent = getattr(ask, 'spent', 0) - spent0
            if searches:
                print(f'[{name}] {searches} grounded searches ({searches / max(n, 1):.1f} per answer); free tier 5,000/month, then $14 per 1,000')
            if spent and name != 'claude':
                print(f'[{name}] reported cost ${spent:.3f} (${spent / max(n, 1):.4f} per answer)')
            if failed:
                print(f'[{name}] {failed}/{len(queries)} failed — a partial run distorts the trend.')
                if not args.allow_partial:
                    print(f'[{name}] not written (pass --allow-partial to record it anyway).')
                    if name == 'claude':
                        exit_code = 2
                    continue
            all_rows += rows
            if name == 'claude' and not failed and run == 1:
                claude_complete = True

        if name == 'claude' and ask.spent:
            print(f'[claude] cost ${ask.spent:.2f} for all runs, batch and live (from reported tokens and searches)')

    if args.no_write or not all_rows:
        sys.exit(exit_code)

    new = not RESULTS.exists()
    with open(RESULTS, 'a', newline='') as f:
        w = csv.DictWriter(f, fieldnames=RESULT_FIELDS, extrasaction='ignore')
        if new:
            w.writeheader()
        w.writerows(all_rows)
    print(f'\nappended {len(all_rows)} rows -> {RESULTS.name}')
    new = not SOURCES.exists()
    with open(SOURCES, 'a', newline='') as f:
        w = csv.DictWriter(f, fieldnames=SOURCE_FIELDS)
        if new:
            w.writeheader()
        w.writerows({k: r[k] for k in ('date', 'engine', 'run', 'block', 'query')}
                    | {'domains': r['_domains']} for r in all_rows)
    print(f'appended {len(all_rows)} rows -> {SOURCES.name}')

    # Legacy trend line: Claude, blocks A–C, full set only, one snapshot per date.
    legacy = [r for r in all_rows if r['engine'] == 'claude' and r['block'] in LEGACY_BLOCKS
              and r['run'] == 1]
    already = HISTORY.exists() and any(l.startswith(today + ',')
                                       for l in HISTORY.read_text().splitlines())
    if legacy and already:
        print(f'{HISTORY.name} already has {today}; legacy trend not re-written.')
    elif legacy and claude_complete and not args.limit and not blocks:
        with open(HISTORY, 'a', newline='') as f:
            w = csv.writer(f)
            for r in legacy:
                cited = 'Y' if 'Y' in (r['named_in_answer'], r['in_source_set']) else 'N'
                w.writerow([today, r['query'], cited, r['competitors']])
        print(f'appended {len(legacy)} rows -> {HISTORY.name} (legacy trend)')
    if not args.no_commit and not args.limit and not blocks:
        commit_results(today)
    sys.exit(exit_code)


if __name__ == '__main__':
    main()
