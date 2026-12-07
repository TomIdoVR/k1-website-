#!/usr/bin/env python3.11
"""Trend charts for the weekly SEO report. Deterministic: reads stored data, draws SVGs, no model.

    python3.11 scripts/seo_charts.py                      # date = newest rolling-*.json
    python3.11 scripts/seo_charts.py --date 2026-12-07

Writes SEO/charts/<date>/:
  traffic.svg     search clicks, impressions, organic and AI-assistant sessions (7-day totals, weekly)
  geo.svg         share of AI answers that name Kabat One, per engine: all questions and the CAD block D
  ai-fetches.svg  user-triggered AI fetches per ISO week (ChatGPT-User, Claude-User)
  charts.md       the image links plus a numbers table under each chart, ready to paste into the report

Inputs: SEO/audits/rolling-<date>.json (scripts/rolling_windows.py), SEO/geo/geo-results.csv,
SEO/geo/ai-crawler-history.csv. Direct and Unassigned are not charted: both carry the bot signature.

Design rules (dataviz skill): one y-scale per panel, never dual-axis; 2px lines; fixed categorical
order blue/orange/aqua/yellow, validated for colour-vision deficiency; three of those sit below 3:1
on white, so every line is direct-labelled and every chart ships with its numbers table.
Static SVG because GitHub renders images in markdown but strips scripts, so there is no hover.
"""
import argparse, collections, csv, json, sys
from datetime import date as Date
from pathlib import Path

import matplotlib
matplotlib.use('svg')
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent.parent
SEO = ROOT / 'SEO'
WEEKS = 20

INK, INK2, GRID, AXIS, SURFACE = '#191919', '#666666', '#e7e7e7', '#c2c2c2', '#ffffff'
SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600']          # fixed order, never cycled
ENGINES = [('openai', 'ChatGPT'), ('perplexity', 'Perplexity'), ('claude', 'Claude'), ('gemini', 'Gemini')]
ENGINE_COLOR = {k: SERIES[i] for i, (k, _) in enumerate(ENGINES)}  # colour follows the entity

plt.rcParams.update({
    'font.family': ['Helvetica Neue', 'Helvetica', 'Arial', 'DejaVu Sans'], 'font.size': 12,
    'svg.fonttype': 'none', 'axes.edgecolor': AXIS, 'axes.labelcolor': INK2, 'xtick.color': INK2,
    'ytick.color': INK2, 'axes.titlecolor': INK, 'figure.facecolor': SURFACE, 'axes.facecolor': SURFACE,
})


def style(ax, title, sub=None):
    ax.set_title(title, loc='left', fontsize=13, fontweight='bold', pad=20 if sub else 8)
    if sub:
        ax.text(0, 1.02, sub, transform=ax.transAxes, fontsize=11, color=INK2, va='bottom')
    for s in ('top', 'right', 'left'):
        ax.spines[s].set_visible(False)
    ax.grid(axis='y', color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    ax.tick_params(length=0)
    ax.set_ylim(bottom=0)


def short(d):
    return Date.fromisoformat(d).strftime('%b %-d')


def weekly(rows, n=WEEKS):
    """7-day totals, one point per week, counted back from the newest complete day."""
    pts = rows[::-1][::7][:n][::-1]
    return [(r['date'], r['sum7']) for r in pts]


def line(ax, xs, ys, color, label=None, end_label=True, fmt='{:,.0f}'):
    ax.plot(xs, ys, color=color, linewidth=2, solid_capstyle='round')
    ax.plot(xs[-1:], ys[-1:], 'o', color=color, markersize=6, markeredgecolor=SURFACE, markeredgewidth=2)
    if end_label:
        txt = (f'{label} ' if label else '') + fmt.format(ys[-1])
        ax.annotate(txt, (xs[-1], ys[-1]), xytext=(6, 0), textcoords='offset points',
                    va='center', fontsize=11, color=INK)


def xticks(ax, dates, every=4):
    idx = list(range(len(dates)))[::-1][::every][::-1]
    ax.set_xticks(idx, [short(dates[i]) for i in idx])


PNG_DIR = None


def save(fig, out, name):
    fig.savefig(out / f'{name}.svg')
    if PNG_DIR:                       # previews for checking layout; not committed
        fig.savefig(Path(PNG_DIR) / f'{name}.png', dpi=110)


def table(header, rows):
    out = ['| ' + ' | '.join(header) + ' |', '|' + '---|' * len(header)]
    out += ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows]
    return '\n'.join(out)


# ---- traffic -------------------------------------------------------------------------------------
def traffic(rolling, out):
    s = rolling['series']
    panels = [('gsc_clicks', 'Search clicks', 'Google Search Console'),
              ('gsc_impressions', 'Search impressions', 'Google Search Console'),
              ('ga4_organic_search', 'Organic search sessions', 'GA4'),
              ('ga4_ai_assistant', 'AI-assistant sessions', 'GA4 · small base: read with care')]
    fig, axes = plt.subplots(4, 1, figsize=(6.4, 11.5))   # one column: readable on a phone
    data = {}
    for ax, (key, title, src) in zip(axes.flat, panels):
        pts = weekly(s[key]['rows'])
        data[key] = pts
        xs = list(range(len(pts)))
        ys = [v for _, v in pts]
        line(ax, xs, ys, SERIES[0])
        style(ax, title, f'7-day total, weekly · {src}')
        xticks(ax, [d for d, _ in pts])
        ax.set_xlim(-0.5, len(xs) + 2.5)
        ax.yaxis.set_major_locator(matplotlib.ticker.MaxNLocator(nbins=5, integer=True))
        ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f'{v:,.0f}'))
    fig.tight_layout(h_pad=2.2)
    save(fig, out, 'traffic')
    plt.close(fig)
    last = 8
    rows = []
    for i in range(-last, 0):
        rows.append([data['gsc_clicks'][i][0] + ' (GSC) / ' + data['ga4_organic_search'][i][0] + ' (GA4)']
                    + [f'{data[k][i][1]:,}' for k in ('gsc_clicks', 'gsc_impressions',
                                                       'ga4_organic_search', 'ga4_ai_assistant')])
    return table(['7 days ending', 'Clicks', 'Impressions', 'Organic sessions', 'AI sessions'], rows)


# ---- GEO -----------------------------------------------------------------------------------------
TREND_BLOCKS = set('ABCDE')   # the question set when the charts started (2026-12-07); F+ reported elsewhere


def geo_series():
    named = collections.defaultdict(lambda: [0, 0])     # (date, engine, scope) -> [named, asked]
    for r in csv.DictReader(open(SEO / 'geo' / 'geo-results.csv')):
        d = r['date'][:10]
        y = r['named_in_answer'] == 'Y'
        if r['block'] not in TREND_BLOCKS:   # later blocks must not move the 'all' line
            continue
        for scope in ('all', 'D') if r['block'] == 'D' else ('all',):
            c = named[(d, r['engine'], scope)]
            c[0] += y
            c[1] += 1
    return named


def geo(out):
    named = geo_series()
    fig, axes = plt.subplots(2, 1, figsize=(6.4, 7.4))
    dates = sorted({d for d, _, _ in named})
    day0 = Date.fromisoformat(dates[0])
    pos = {d: (Date.fromisoformat(d) - day0).days / 7 for d in dates}   # real spacing, in weeks
    rows = collections.defaultdict(dict)
    for ax, scope, title, sub in (
            (axes[0], 'all', 'All questions', '% of AI answers that name Kabat One · runs averaged'),
            (axes[1], 'D', 'US CAD questions (block D, GEO-5 target)',
             '15 questions: one answer moves a line ~7 points')):
        ends = []
        for eng, name in ENGINES:
            pts = [(d, *named[(d, eng, scope)]) for d in dates if named[(d, eng, scope)][1]]
            if not pts:
                continue
            xs = [pos[d] for d, _, _ in pts]
            ys = [100 * n / a for _, n, a in pts]
            line(ax, xs, ys, ENGINE_COLOR[eng], end_label=False)
            ends.append([ys[-1], xs[-1], f'{name} {ys[-1]:.0f}%', ENGINE_COLOR[eng]])
            for d, n, a in pts:
                rows[(d, eng)][scope] = f'{n}/{a}'
        # direct labels at line ends, nudged apart so they never overlap
        ends.sort()
        top = max(e[0] for e in ends) if ends else 1
        gap = max(top, 10) * 0.13
        for i in range(1, len(ends)):
            ends[i][0] = max(ends[i][0], ends[i - 1][0] + gap)
        for y, x, name, color in ends:
            ax.annotate(f'{name}', (pos[dates[-1]], y), xytext=(8, 0), textcoords='offset points',
                        va='center', fontsize=11, color=INK)
        style(ax, title, sub)
        ax.set_xlim(-0.5, pos[dates[-1]] + 3.4)
        ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f'{v:.0f}%'))
        mondays = [d for d in dates if Date.fromisoformat(d).weekday() == 0][::-1][::3][::-1]
        ax.set_xticks([pos[d] for d in mondays], [short(d) for d in mondays])
    handles = [plt.Line2D([], [], color=ENGINE_COLOR[e], linewidth=2) for e, _ in ENGINES]
    fig.legend(handles, [n for _, n in ENGINES], loc='lower center', ncol=4, frameon=False,
               fontsize=11, bbox_to_anchor=(0.5, -0.01))
    fig.tight_layout(rect=(0, 0.04, 1, 1), h_pad=2.2)
    save(fig, out, 'geo')
    plt.close(fig)
    recent = [d for d in dates][-6:]
    trs = []
    for d in recent:
        cells = []
        for eng, _ in ENGINES:
            c = rows.get((d, eng), {})
            cells.append(f"{c.get('all', '—')} · {c.get('D', '—')}")
        trs.append([d] + cells)
    note = ('Each cell: named / asked, all questions · block D, summed over the runs that day. '
            'The question set grew from 40 to 52, so the chart shows shares. A missing run '
            '(partial, not written) leaves a gap.')
    return table(['Run date'] + [n for _, n in ENGINES], trs) + '\n\n' + note


# ---- AI fetches ----------------------------------------------------------------------------------
def fetches(out):
    bots = [('chatgpt-user', 'ChatGPT-User'), ('claude-user', 'Claude-User')]
    by = collections.defaultdict(dict)
    for r in csv.DictReader(open(SEO / 'geo' / 'ai-crawler-history.csv')):
        by[r['week']][r['bot']] = int(r['requests'])
    weeks = sorted(by)[-WEEKS:]
    fig, ax = plt.subplots(figsize=(6.4, 3.8))
    for i, (k, name) in enumerate(bots):
        ys = [by[w].get(k, 0) for w in weeks]
        line(ax, list(range(len(weeks))), ys, SERIES[i], label=name)
    style(ax, 'User-triggered AI fetches per week', 'requests from inside a chat · Vercel logs · AI-2')
    ax.set_xticks(range(len(weeks)), [w.split('-')[1] for w in weeks])
    ax.set_xlim(-0.5, len(weeks) + 2.6)
    fig.legend([plt.Line2D([], [], color=SERIES[i], linewidth=2) for i in range(len(bots))],
               [n for _, n in bots], loc='lower center', frameon=False, fontsize=11, ncol=2,
               bbox_to_anchor=(0.5, -0.02))
    fig.tight_layout(rect=(0, 0.08, 1, 1))
    save(fig, out, 'ai-fetches')
    plt.close(fig)
    return table(['ISO week'] + [n for _, n in bots] + ['Total'],
                 [[w] + [by[w].get(k, 0) for k, _ in bots] + [sum(by[w].get(k, 0) for k, _ in bots)]
                  for w in weeks[-6:]])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--date', help='report date; default: newest SEO/audits/rolling-*.json')
    ap.add_argument('--png', metavar='DIR', help='also write PNG previews to DIR')
    a = ap.parse_args()
    global PNG_DIR
    PNG_DIR = a.png
    files = sorted((SEO / 'audits').glob('rolling-*.json'))
    src = SEO / 'audits' / f'rolling-{a.date}.json' if a.date else (files[-1] if files else None)
    if not src or not src.exists():
        sys.exit(f'no rolling data: run scripts/rolling_windows.py --out SEO/audits/rolling-{a.date}.json first')
    day = a.date or src.stem.removeprefix('rolling-')
    out = SEO / 'charts' / day
    out.mkdir(parents=True, exist_ok=True)
    t = traffic(json.load(open(src)), out)
    g = geo(out)
    f = fetches(out)
    md = f"""<!-- generated by scripts/seo_charts.py from {src.relative_to(ROOT)}, geo-results.csv, ai-crawler-history.csv -->
### Trends

![Search clicks, impressions, organic and AI-assistant sessions, weekly](charts/{day}/traffic.svg)

<details><summary>Numbers (last 8 weeks)</summary>

{t}

</details>

![Share of AI answers naming Kabat One, per engine](charts/{day}/geo.svg)

<details><summary>Numbers (last 6 run dates)</summary>

{g}

</details>

![User-triggered AI fetches per week](charts/{day}/ai-fetches.svg)

<details><summary>Numbers (last 6 weeks)</summary>

{f}

</details>
"""
    (out / 'charts.md').write_text(md)
    print(f'wrote {out.relative_to(ROOT)}/ traffic.svg geo.svg ai-fetches.svg charts.md')


if __name__ == '__main__':
    main()
