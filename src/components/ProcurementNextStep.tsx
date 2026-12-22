import { Link } from '@/i18n/navigation'

/* A buyer's next step for C5 explainer pages. Both pages bring organic visits and no
   leads (SEO audit 2026-12-21): most readers only need a definition, so this offers
   two concrete paths instead of a bare demo request. data-cta lets GA4/GTM count
   each path separately. */
export default function ProcurementNextStep({ es, source }: { es: boolean; source: string }) {
  const accent = '#06b6d4'
  const paths = [
    {
      href: '/resources/anexo-tecnico-cad-911',
      cta: 'evaluate',
      label: es ? 'Evaluar mi centro de mando' : 'Evaluate my command center',
      hint: es
        ? 'Anexo técnico CAD 911: los requisitos para revisar antes de licitar.'
        : 'CAD 911 technical annex: the requirements to check before a tender.',
    },
    {
      href: '/k-dispatch',
      cta: 'product',
      label: es ? 'Ver cómo K-Dispatch coordina una llamada al 911' : 'See how K-Dispatch coordinates a 911 call',
      hint: es
        ? 'Del registro de la llamada al despacho de unidades, en una sola plataforma.'
        : 'From call intake to unit dispatch, on one platform.',
    },
  ]
  return (
    <section style={{ padding: '40px 24px' }} aria-label={es ? 'Siguiente paso' : 'Next step'}>
      <div style={{ maxWidth: 900, margin: '0 auto', border: '1px solid #1e3a5f', borderRadius: 12, background: '#0c1526', padding: 24 }}>
        <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 16px' }}>
          {es ? '¿Está evaluando una plataforma para su centro?' : 'Evaluating a platform for your center?'}
        </p>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {paths.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              data-cta={`${source}:${p.cta}`}
              style={{ display: 'block', border: `1px solid ${accent}55`, borderRadius: 8, padding: '14px 16px', textDecoration: 'none', background: '#131f33' }}
            >
              <span style={{ display: 'block', color: accent, fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{p.label} →</span>
              <span style={{ display: 'block', color: '#cbd5e1', fontSize: 13, lineHeight: 1.5 }}>{p.hint}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
