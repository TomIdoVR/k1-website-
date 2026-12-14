# Google AI features baseline (Search Console) — 2026-12-09

Source: Search Console → Performance → **Generative AI on Search results** (AI Overviews + AI Mode),
property `https://kabatone.com/`, window **2026-11-10 → 2026-12-07 (28 days)**. Read from the UI on 2026-12-09.
The Search Console API does **not** expose this report (tested: `searchAppearance` returns only
`TRANSLATED_RESULT`), so this is a manual weekly read until Google adds it to the API.

This is Google's own first-party number. It is not the same instrument as `track_geo.py` (Claude with web
search as a proxy) — keep them in separate lines of the report.

## Totals

| Metric | AI features | All Google Search (same 28d, API) | AI share |
|---|---|---|---|
| Clicks | **138** | 580 | 24% |
| Impressions | **24.2K** | 168.9K | 14% |
| CTR | **0.6%** | 0.34% | AI CTR is ~1.7× the site average |

AI-feature data is a subset of Web search data, so the share columns are "part of", not "on top of".

## By country (top 10 of 161)

| Country | Clicks | Impressions |
|---|---|---|
| Mexico | 47 | 6,656 |
| United States | 19 | 4,966 |
| Chile | 10 | 846 |
| Argentina | 8 | 777 |
| Spain | 5 | 962 |
| Peru | 5 | 768 |
| India | 4 | 763 |
| Colombia | 3 | 640 |
| Canada | 3 | 381 |
| Venezuela | 3 | 171 |

## By device

| Device | Clicks | Impressions |
|---|---|---|
| Desktop | 86 | 17,526 |
| Mobile | 51 | 5,882 |
| Tablet | 1 | 796 |

## Pages (218 pages had AI impressions)

Full list (pages with ≥20 AI impressions, plus every page with a click): `gsc-ai-pages-2026-12-09.csv`.

Top by AI clicks: `/es/resources/que-es-un-c5` 18 / 4,660 · `/es/resources/what-is-a-command-center` 11 / 1,301 ·
`/es/resources/911-chile-sinaproc` 8 / 384 · `/es` 6 / 274.

CAD / K-Dispatch (the 2027 priority topic):

| Page | Clicks | Impressions |
|---|---|---|
| /es/k-dispatch | 3 | 39 |
| /k-dispatch | 2 | 59 |
| /es/resources/what-is-cad-dispatch-software | 2 | 98 |
| /es/resources/cad-dispatch-software-latin-america | 2 | 38 |
| /resources/what-is-cad-dispatch-software | 1 | 370 |
| /resources/what-is-emergency-dispatch-software | 1 | 216 |
| /resources/fire-ems-dispatch-software | 1 | 155 |
| /resources/police-cad-software | 1 | 99 |
| /es/resources/best-cad-dispatch-software | 1 | 69 |
| /vs/cad | 0 | 59 |
| /es/resources/cad-software-municipios-mexico | 0 | 24 |

Biggest AI impressions with zero or near-zero clicks (shown in AI answers, not clicked):
`/resources/cctv-video-analytics` 2 / 2,431 · `/vs/peregrine` 0 / 728 · `/resources/milestone-alternatives` 0 / 560 ·
`/resources/what-is-a-command-center` 0 / 414 (the ES version gets 11 clicks) · `/vs/motorola` 0 / 407.

## Not available yet

- **Query groups and AI impression share** (announced 2026-12-01, "rolling out over the coming weeks") —
  no tab on our property as of 2026-12-09. Check weekly; when it appears, record the CAD / C5 / 911 groups.

## How to repeat (Mondays)

Search Console → Performance → Generative AI on Search results → last 28 days. Record totals, the country
top 10, devices, and the CAD page rows above; append to this folder as `gsc-ai-baseline-YYYY-MM-DD.md`.
