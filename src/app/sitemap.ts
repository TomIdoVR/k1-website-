import { MetadataRoute } from 'next'
import { pages, keepInSitemap } from '@/lib/site-pages'

const baseUrl = 'https://kabatone.com'

/* Next serves `/path`, not `/path/` — it 308s the slashed form away. Emitting
   slashed URLs here meant every entry in the sitemap was a redirect rather than
   a 200. Only the root keeps its slash, since `https://kabatone.com` and
   `https://kabatone.com/` are the same resource. Canonicals in
   src/content/{en,es}/metadata.ts are kept in the same unslashed form.
   See SEO/weekly-report-2026-08-10.md. */
function loc(path: string): string {
  return path === '' ? `${baseUrl}/` : `${baseUrl}${path}`
}

/* No lastModified. It used to be new Date() on every URL, so all 256 entries claimed to
   change on every build; Google ignores a date that is never reliable. Omitting it is
   correct until real per-page edit dates exist (SEO audit 2026-12-21). */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []

  for (const page of pages.filter(keepInSitemap)) {
    const en = loc(page.path)
    const es = loc(`/es${page.path}`)
    entries.push({
      url: en,
      changeFrequency: 'monthly',
      priority: page.priority,
      alternates: {
        languages: { en, es, 'x-default': en },
      },
    })
    entries.push({
      url: es,
      changeFrequency: 'monthly',
      priority: page.priority,
      alternates: {
        languages: { en, es, 'x-default': en },
      },
    })
  }

  return entries
}
