/**
 * Analytics runs only on the production site.
 *
 * Until 2026-12-21 GA4 and GTM loaded on every host, so Vercel previews and localhost
 * reported page views and lead events into the production property. In the four weeks to
 * 19 Dec that was 90 of 150 key events (SEO audit 2026-12-21). Preview URLs change on
 * every deploy, so an allow-list of production hosts is the only rule that holds.
 *
 * The nightly e2e run against production is handled separately: the suite blocks the
 * analytics hosts itself (e2e/fixtures.ts), because it runs on this exact hostname.
 */
const PRODUCTION_HOSTS = new Set(['kabatone.com', 'www.kabatone.com'])

export function isProductionHost(): boolean {
  return typeof window !== 'undefined' && PRODUCTION_HOSTS.has(window.location.hostname)
}
