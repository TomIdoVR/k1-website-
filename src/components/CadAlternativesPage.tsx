import { faqPageSchema, breadcrumbSchema } from '@/lib/schema'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import CadLeadForm from '@/components/CadLeadForm'
import { CAD_VENDORS, KABAT_ONE_CAD } from '@/content/cad-alternatives'
import { Link } from '@/i18n/navigation'

/* Body of /vs/hexagon and /vs/tyler-technologies. AI engines answer "<vendor> CAD alternatives"
   from pages that list the options, so the page opens with that list, then compares the vendor
   with Kabat One and says when the vendor is the better choice. */

export type CadAlternatives = {
  vendor: string
  crumb: string
  h1: string
  answer: string
  note: string
  options: (keyof typeof CAD_VENDORS)[]
  rows: { c: string; v: string; k: string }[]
  fitVendor: string
  fitKabat: string
  faqs: { question: string; answer: string }[]
  sources: { label: string; href: string }[]
  related: { href: string; label: string }[]
}

const LINE = '1px solid rgba(255,255,255,0.1)'
const h2 = { fontFamily: 'var(--font-barlow-condensed)', fontSize: 30, fontWeight: 700, lineHeight: 1.15 } as const
const wrap = { padding: '0 24px 48px', maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 } as const
const card = { background: 'rgba(255,255,255,0.03)', border: LINE, borderRadius: 10, padding: '18px 20px' } as const
const th = { textAlign: 'left', padding: '12px 14px', color: '#94a3b8' } as const
const td = { padding: '12px 14px', color: '#cbd5e1', verticalAlign: 'top', lineHeight: 1.55 } as const
const link = { color: '#60a5fa', textDecoration: 'none', borderBottom: '1px solid #60a5fa40' } as const

/* On phones each row becomes a card, so no column is hidden off screen. The roles keep the table
   readable for screen readers once CSS changes its display. */
const STACK = `@media (max-width: 720px) {
  .cad-table, .cad-table tbody, .cad-table tr, .cad-table th, .cad-table td { display: block; width: auto !important; }
  .cad-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .cad-table tr { padding: 14px 16px; }
  .cad-table tbody th, .cad-table td { padding: 0 !important; }
  .cad-table tbody th { font-size: 16px; }
  .cad-table td { margin-top: 10px; }
  .cad-table td::before { content: attr(data-label); display: block; font-size: 12px; font-weight: 600; color: #94a3b8; }
}`

function Table({ label, head, rows }: { label: string; head: string[]; rows: string[][] }) {
  return (
    <div style={{ border: LINE, borderRadius: 10, overflow: 'hidden' }}>
      <table role="table" aria-label={label} className="cad-table" style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
        <thead role="rowgroup">
          <tr role="row" style={{ background: 'rgba(255,255,255,0.04)' }}>{head.map((h) => <th key={h} role="columnheader" scope="col" style={th}>{h}</th>)}</tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(([first, ...rest]) => (
            <tr key={first} role="row" style={{ borderTop: LINE }}>
              <th role="rowheader" scope="row" style={{ ...td, textAlign: 'left', color: 'var(--white)', fontWeight: 600, width: '24%' }}>{first}</th>
              {rest.map((cell, i) => <td key={i} role="cell" data-label={head[i + 1]} style={td}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function CadAlternativesPage({ es, slug, page }: { es: boolean; slug: string; page: CadAlternatives }) {
  const lang = es ? 'es' : 'en'
  const base = es ? 'https://kabatone.com/es' : 'https://kabatone.com'
  const breadcrumbs = [
    { name: es ? 'Inicio' : 'Home', url: es ? base : `${base}/` },
    { name: page.crumb, url: `${base}/vs/${slug}` },
  ]
  // The Kabat One questions repeat on both pages; Google wants repeated FAQs marked up only once.
  const vendorFaqs = page.faqs.filter((f) => !/Kabat One|C4/.test(f.question))
  const options = [KABAT_ONE_CAD, ...page.options.map((o) => CAD_VENDORS[o])]
  const optionsTitle = es ? `Alternativas a ${page.vendor}` : `${page.vendor} alternatives at a glance`
  const compareTitle = es ? `${page.vendor} y Kabat One, lado a lado` : `${page.vendor} and Kabat One side by side`

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(vendorFaqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      <Nav />
      <style>{STACK}</style>
      <div style={{ background: 'var(--bg)', color: 'var(--white)', fontFamily: 'var(--font-space-grotesk)' }}>
        <section style={{ padding: '120px 24px 40px', maxWidth: 960, margin: '0 auto' }}>
          <h1 style={{ fontFamily: 'var(--font-barlow-condensed)', fontSize: 'clamp(36px, 6vw, 58px)', fontWeight: 700, lineHeight: 1.08, marginBottom: 20 }}>{page.h1}</h1>
          <p style={{ fontSize: 'clamp(16px, 2vw, 19px)', color: '#cbd5e1', lineHeight: 1.7, maxWidth: 780, marginBottom: 16 }}>{page.answer}</p>
          <p style={{ fontSize: 16, color: '#94a3b8', lineHeight: 1.7, maxWidth: 780 }}>{page.note}</p>
        </section>

        <section style={wrap}>
          <h2 style={h2}>{optionsTitle}</h2>
          <Table
            label={optionsTitle}
            head={es ? ['Opción', 'Qué ofrece', 'Despliegue'] : ['Option', 'What it offers', 'Deployment']}
            rows={options.map((o) => [o.name, o.about[lang], o.deployment[lang]])}
          />
        </section>

        <section style={wrap}>
          <h2 style={h2}>{compareTitle}</h2>
          <Table label={compareTitle} head={[es ? 'Aspecto' : 'Area', page.vendor, 'Kabat One']} rows={page.rows.map((r) => [r.c, r.v, r.k])} />
        </section>

        <section style={wrap}>
          <h2 style={h2}>{es ? 'Cuándo conviene cada uno' : 'When each one fits'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
            {[[page.vendor, page.fitVendor], ['Kabat One', page.fitKabat]].map(([name, fit]) => (
              <div key={name} style={card}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{name}</h3>
                <p style={{ color: '#cbd5e1', lineHeight: 1.65 }}>{fit}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={wrap}>
          <h2 style={h2}>{es ? 'Preguntas frecuentes' : 'Frequently asked questions'}</h2>
          {page.faqs.map((f) => (
            <div key={f.question} style={card}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{f.question}</h3>
              <p style={{ color: '#cbd5e1', lineHeight: 1.7 }}>{f.answer}</p>
            </div>
          ))}
        </section>

        <section style={wrap}>
          <h2 style={h2}>{es ? 'Fuentes' : 'Sources'}</h2>
          <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.7 }}>
            {es
              ? 'La información de otros proveedores viene de sus propias páginas y comunicados, revisados en diciembre de 2026. Si algo cambió, escríbanos y lo corregimos.'
              : 'Information about other vendors comes from their own pages and releases, reviewed in December 2026. If something has changed, tell us and we will correct it.'}
          </p>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 18px', listStyle: 'none', padding: 0, margin: 0, fontSize: 14 }}>
            {[...page.sources, ...page.options.map((o) => ({ label: CAD_VENDORS[o].name, href: CAD_VENDORS[o].source }))].map((s) => (
              <li key={s.href}><a href={s.href} target="_blank" rel="noopener nofollow" style={link}>{s.label}</a></li>
            ))}
          </ul>
        </section>

        <CadLeadForm es={es} source={`vs-${slug}`} />

        <section style={{ padding: '0 24px 64px', maxWidth: 960, margin: '0 auto', display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 14 }}>
          {page.related.map((l) => <Link key={l.href} href={l.href} style={link}>{l.label}</Link>)}
        </section>
      </div>
      <Footer es={es} />
    </>
  )
}
