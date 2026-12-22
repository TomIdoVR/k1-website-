import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { demoMetadata } from '@/lib/demo-metadata'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return demoMetadata({
    path: '/demo',
    locale,
    ogImage: '/og-default.png',
    en: {
      title: 'Scenario Explorer | Kabat One Platform',
      description:
        "Walk through real public safety scenarios and see how Kabat One's unified platform handles incidents end-to-end.",
    },
    es: {
      title: 'Explorador de Escenarios | Plataforma Kabat One',
      description:
        'Recorre escenarios reales de seguridad pública y descubre cómo la plataforma unificada de Kabat One gestiona incidentes de principio a fin.',
    },
  })
}

/* ── data ── */

const MODULES = [
  { icon: 'videocam', label: 'Video & Analytics', labelEs: 'Video y Analítica' },
  { icon: 'emergency', label: '911 & Dispatch', labelEs: '911 y Despacho' },
  { icon: 'event', label: 'Event Management', labelEs: 'Gestión de Eventos' },
  { icon: 'map', label: 'GIS', labelEs: 'GIS' },
  { icon: 'hub', label: 'Integrations', labelEs: 'Integraciones' },
  { icon: 'smartphone', label: 'Responder Apps', labelEs: 'Apps para Respondientes' },
  { icon: 'shield', label: 'Citizen Safety', labelEs: 'Seguridad Ciudadana' },
  { icon: 'psychology', label: 'AI Engine', labelEs: 'Motor de IA' },
  { icon: 'bar_chart', label: 'BI', labelEs: 'BI' },
]

const LIFECYCLE = ['DETECT', 'UNDERSTAND', 'DECIDE', 'ACT', 'LEARN'] as const
const LIFECYCLE_ES = ['DETECTAR', 'COMPRENDER', 'DECIDIR', 'ACTUAR', 'APRENDER'] as const

const SCENARIOS = [
  {
    num: '01',
    title: 'STOLEN VEHICLE',
    desc: 'LPR detection · AI verification · unit dispatch',
    titleEs: 'VEHÍCULO ROBADO',
    descEs: 'Detección LPR · verificación con IA · despacho de unidades',
    image: '/demo/hub/scenario-01.jpg',
    href: '/demo/lpr',
    live: true,
  },
  {
    num: '02',
    title: 'VIOLENCE DETECTION',
    desc: 'AI video analytics · threat assessment · response',
    titleEs: 'DETECCIÓN DE VIOLENCIA',
    descEs: 'Analítica de video con IA · evaluación de amenaza · respuesta',
    image: '/demo/hub/scenario-02.jpg',
    href: '/demo/violence',
    live: true,
  },
  {
    num: '03',
    title: '911 MEDICAL EMERGENCY',
    desc: 'Call intake · geo-location · priority dispatch',
    titleEs: 'EMERGENCIA MÉDICA 911',
    descEs: 'Recepción de llamada · geolocalización · despacho prioritario',
    image: '/demo/hub/scenario-03.jpg',
    href: '/demo/medical',
    live: true,
  },
  {
    num: '04',
    title: 'SCHOOL PANIC BUTTON',
    desc: 'Instant lockdown · camera sweep · responder brief',
    titleEs: 'BOTÓN DE PÁNICO ESCOLAR',
    descEs: 'Cierre inmediato · barrido de cámaras · informe para respondientes',
    image: '/demo/hub/scenario-04.jpg',
    href: '/demo/school',
    live: true,
  },
  {
    num: '05',
    title: 'ACCESS CONTROL',
    desc: 'Face recognition · watchlist match · gate denial',
    titleEs: 'CONTROL DE ACCESO',
    descEs: 'Reconocimiento facial · coincidencia en lista de vigilancia · acceso denegado',
    image: '/demo/hub/scenario-05.jpg',
    href: '/demo/access-control',
    live: true,
  },
]

/* ── page ── */

export default async function DemoHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const es = locale === 'es'
  return (
    <div
      style={{
        fontFamily: 'var(--font-manrope), Manrope, sans-serif',
        background: '#10131b',
        color: '#e0e2ed',
      }}
    >
      {/* ─── TopNav ─── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(16,19,27,0.92)',
          borderBottom: '1px solid rgba(49,53,61,0.25)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            maxWidth: 1920,
            margin: '0 auto',
            padding: '16px 20px',
          }}
        >
          {/* Logo */}
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              color: '#adc6ff',
              textShadow: '0 0 12px rgba(75,142,255,0.45)',
            }}
          >
            KABATONE
          </div>

          {/* Nav links */}
          <nav
            className="demo-hub-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 32,
              fontSize: '0.875rem',
              fontWeight: 500,
            }}
          >
            <span
              style={{
                color: '#4b8eff',
                fontWeight: 700,
                borderBottom: '2px solid #4b8eff',
                paddingBottom: 4,
              }}
            >
              {es ? 'Escenarios' : 'Scenarios'}
            </span>
          </nav>
        </div>
      </header>

      {/* ─── Main ─── */}
      <main
        className="demo-hub-main"
        style={{
          maxWidth: 1920,
          margin: '0 auto',
          padding: '32px 40px 48px',
        }}
      >
        {/* Hero */}
        <section style={{ marginBottom: 28 }}>
          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.75rem)',
              fontWeight: 900,
              fontStyle: 'italic',
              lineHeight: 0.95,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {es ? 'EL SISTEMA OPERATIVO UNIFICADO' : 'THE UNIFIED OPERATING SYSTEM'}{' '}
            <span
              style={{
                color: '#adc6ff',
                textShadow: '0 0 30px rgba(173,198,255,0.25)',
              }}
            >
              {es ? 'PARA LA SEGURIDAD PÚBLICA' : 'FOR PUBLIC SAFETY'}
            </span>
          </h1>
          <p
            style={{
              fontSize: 'clamp(0.9rem, 1.4vw, 1.1rem)',
              fontWeight: 400,
              color: '#c1c6d7',
              letterSpacing: '0.01em',
              maxWidth: 640,
              lineHeight: 1.6,
            }}
          >
            {es
              ? 'Detecta, comprende, decide, actúa y aprende desde un solo centro de mando. Sin fragmentación de proveedores. Sin retrasos en la respuesta.'
              : 'Detect, understand, decide, act, and learn — all from a single command centre. No vendor fragmentation. No delayed response.'}
          </p>
        </section>

        {/* Incident Lifecycle */}
        <section style={{ marginBottom: 20 }}>
          <p
            style={{
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: '#b0b8c9',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {es
              ? 'Ciclo de vida del incidente: cada escenario sigue estas cinco etapas'
              : 'Incident Lifecycle — every scenario follows these five stages'}
          </p>
          <div
            className="scrollbar-hide"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 0,
              overflowX: 'auto',
              maxWidth: '100%',
              paddingBottom: 4,
            }}
          >
            {LIFECYCLE.map((stage, i) => (
              <div key={stage} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                {/* Stage node */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 20px',
                    borderRadius: 10,
                    border: '1px solid #2a2f3a',
                    background: 'rgba(28,32,39,0.6)',
                  }}
                >
                  {/* Step number */}
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6875rem',
                      fontWeight: 800,
                      background: '#2a2f3a',
                      color: '#8a93a8',
                    }}
                  >
                    {i + 1}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      color: '#c1c6d7',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {es ? LIFECYCLE_ES[i] : stage}
                  </span>
                </div>
                {/* Connector arrow */}
                {i < LIFECYCLE.length - 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', padding: '0 6px' }}>
                    <div style={{ width: 24, height: 1.5, background: '#2a2f3a' }} />
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 16, color: '#3a4050', marginLeft: -4 }}
                    >
                      chevron_right
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Scenario Cards */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 20,
            marginBottom: 24,
          }}
          className="demo-card-grid"
        >
          {SCENARIOS.map((s) => {
            const cardStyle: React.CSSProperties = {
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              overflow: 'hidden',
              borderRadius: 16,
              border: '1px solid rgba(65,71,85,0.12)',
              background: '#1c2027',
              aspectRatio: '3 / 4',
              cursor: s.live ? 'pointer' : 'default',
              opacity: s.live ? 1 : 0.75,
              transition: 'border-color 0.4s, opacity 0.4s',
              textDecoration: 'none',
              color: 'inherit',
            }

            const cardInner = (
              <>
                {/* BG image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt=""
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 1,
                    transition: 'transform 0.7s cubic-bezier(.25,.46,.45,.94)',
                  }}
                  className="group-hover:scale-110"
                />

                {/* Gradient */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    background:
                      'linear-gradient(to top, rgba(16,19,27,0.85) 0%, rgba(16,19,27,0.3) 35%, transparent 70%)',
                  }}
                />

                {/* Content */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    padding: '28px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.625rem',
                      fontWeight: 900,
                      letterSpacing: '0.3em',
                      textTransform: 'uppercase',
                      color: '#adc6ff',
                    }}
                  >
                    {es ? 'Escenario' : 'Scenario'} {s.num}
                  </span>
                  <h3
                    style={{
                      fontSize: 'clamp(1.15rem, 1.4vw, 1.5rem)',
                      fontWeight: 800,
                      letterSpacing: '-0.01em',
                      lineHeight: 1.15,
                      marginTop: 2,
                      color: '#ffffff',
                      textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                    }}
                  >
                    {es ? s.titleEs : s.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.8125rem',
                      color: '#e0e6f0',
                      textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                      lineHeight: 1.5,
                      marginTop: 2,
                    }}
                  >
                    {es ? s.descEs : s.desc}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 12,
                      fontSize: '0.6875rem',
                      fontWeight: 900,
                      letterSpacing: '0.15em',
                      color: s.live ? '#adc6ff' : '#7a8ea0',
                    }}
                  >
                    {s.live ? (es ? 'INICIAR' : 'START') : es ? 'PRÓXIMAMENTE' : 'COMING SOON'}
                    {s.live && (
                      <span
                        className="material-symbols-outlined group-hover:translate-x-1"
                        style={{
                          fontSize: 16,
                          transition: 'transform 0.3s',
                          color: '#adc6ff',
                        }}
                      >
                        arrow_forward
                      </span>
                    )}
                  </div>
                </div>
              </>
            )

            const localizedHref = s.href === '#' ? '#' : `/${locale}${s.href}`
            return s.live ? (
              <Link key={s.num} href={localizedHref} className="group" style={cardStyle}>
                {cardInner}
              </Link>
            ) : (
              <div key={s.num} className="group" style={cardStyle}>
                {cardInner}
              </div>
            )
          })}
        </section>

        {/* Platform Modules */}
        <section className="scrollbar-hide" style={{ marginBottom: 40, overflowX: 'auto', paddingBottom: 8, marginTop: 24 }}>
          <p
            style={{
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: '#b0b8c9',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            {es
              ? 'Módulos de la plataforma: los componentes detrás de cada escenario'
              : 'Platform Modules — the building blocks powering every scenario'}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 'max-content' }}>
            {MODULES.map((m) => (
              <div
                key={m.icon}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 18px',
                  borderRadius: 9999,
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  background: '#262a32',
                  border: '1px solid rgba(65,71,85,0.15)',
                  whiteSpace: 'nowrap',
                  cursor: 'default',
                  transition: 'background 0.2s',
                }}
              >
                <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: 20 }}>
                  {m.icon}
                </span>
                {es ? m.labelEs : m.label}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ─── Footer ─── */}
      <footer
        style={{
          background: '#0a0e16',
          borderTop: '1px solid rgba(49,53,61,0.12)',
          marginTop: 64,
          padding: '20px 40px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            maxWidth: 1920,
            margin: '0 auto',
            fontSize: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            fontWeight: 300,
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <span style={{ color: '#475569' }}>
            {es
              ? '© 2025 Kabat One Command & Control. Todos los sistemas en operación.'
              : '© 2025 Kabat One Command & Control. All Systems Operational.'}
          </span>
          <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            <Link
              href={es ? '/es/privacy' : '/privacy'}
              style={{ color: '#475569', textDecoration: 'none', transition: 'color 0.2s' }}
            >
              {es ? 'Protocolo de privacidad' : 'Privacy Protocol'}
            </Link>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#adc6ff' }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#adc6ff',
                  animation: 'pulse 2s infinite',
                }}
              />
              {es ? 'Estado del sistema' : 'System Status'}
            </span>
          </div>
        </div>
      </footer>

      {/* Responsive grid override */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media (max-width: 1200px) {
              .demo-card-grid { grid-template-columns: repeat(3, 1fr) !important; }
            }
            @media (max-width: 768px) {
              .demo-card-grid { grid-template-columns: repeat(2, 1fr) !important; }
              .demo-hub-nav { display: none !important; }
              .demo-hub-main { padding: 32px 20px 32px !important; }
            }
            @media (max-width: 480px) {
              .demo-card-grid { grid-template-columns: 1fr !important; }
            }
            .group:hover {
              border-color: rgba(75,142,255,0.35) !important;
            }
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.4; }
            }
          `,
        }}
      />
    </div>
  )
}
