import { test as base, expect } from '@playwright/test'

/**
 * Every spec imports `test` from here, not from @playwright/test.
 *
 * The suite runs nightly against production (and on every preview deploy). It submits
 * the contact forms, so with analytics live each run recorded generate_lead in GA4:
 * 49 of the 54 Direct lead events on kabatone.com in the four weeks to 19 Dec matched a
 * nightly run (SEO audit 2026-12-21). Blocking the analytics hosts keeps tests out of
 * the numbers the business reads. The site itself also refuses to load analytics off
 * the production hostname (src/lib/analytics-host.ts); this covers production runs.
 */
const ANALYTICS = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net)$/

export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(
      (url) => ANALYTICS.test(url.hostname),
      (route) => route.abort(),
    )
    await provide(context)
  },
})

export { expect }
export type { Page } from '@playwright/test'
