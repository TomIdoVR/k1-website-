import type { Metadata } from 'next'
import { generatePageMetadata } from '@/lib/metadata'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import CTASection from '@/components/CTASection'
import { Link } from '@/i18n/navigation'
import { sitemapResourcePaths } from '@/lib/site-pages'
import { metadata as esMetadata } from '@/content/es/metadata'
import { metadata as enMetadata } from '@/content/en/metadata'

type Card = {
  href: string
  category: string
  title: string
  excerpt: string
  readTime?: string
  isNew?: boolean
}

/* A card for a sitemap article that has no hand-written card yet, built from the
   page's own title and description so the directory always covers the sitemap. */
function cardFromMetadata(path: string, es: boolean): Card | null {
  const canonical = `https://kabatone.com${es ? '/es' : ''}${path}`
  const entry = Object.values(es ? esMetadata : enMetadata).find(
    (m) => (m as { canonical?: string }).canonical === canonical,
  ) as { title: string; description: string } | undefined
  if (!entry) return null
  const slug = path.replace('/resources/', '')
  const category = path.startsWith('/vs/')
    ? es ? 'Comparativa' : 'Comparison'
    : slug.startsWith('public-safety-software-')
    ? es ? 'Guía de País' : 'Market Guide'
    : /^(best-|.*-alternatives$|.*-vs-)/.test(slug)
      ? es ? 'Comparativa' : 'Comparison'
      : es ? 'Guía' : 'Guide'
  return {
    href: path,
    category,
    title: entry.title.replace(/\s*[|—–-]\s*(Kabat One|KabatOne|K1)\s*$/, ''),
    excerpt: entry.description,
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return generatePageMetadata('resources', locale)
}

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const es = locale === 'es'
  const ACCENT = '#3b82f6'

  const articles = es
    ? [
        {
          href: '/resources/end-of-siloed-response',
          category: 'Informe del Sector',
          title: 'El Fin de la Respuesta en Silos',
          excerpt: 'Por qué las agencias de seguridad pública siguen operando con sistemas fragmentados — y cómo la coordinación unificada reduce el tiempo de respuesta en un 42%.',
          readTime: '15 min',
          isNew: true,
        },
        {
          href: '/resources/rtcc-setup-guide',
          category: 'Guía',
          title: 'Cómo Implementar un Centro de Crimen en Tiempo Real (RTCC)',
          excerpt: 'Guía paso a paso para planificar, construir y operar un RTCC: infraestructura, software, integración de cámaras, capacitación y métricas clave.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/ai-in-public-safety',
          category: 'Guía',
          title: 'Inteligencia Artificial en Seguridad Pública: Guía para Ciudades',
          excerpt: 'Cómo la IA está transformando la respuesta a emergencias, el despacho y la videovigilancia. Casos de uso reales, beneficios, limitaciones y qué buscar.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/ng911-software',
          category: 'Guía de Referencia',
          title: 'Software NG911: Cómo Funciona Next Generation 911',
          excerpt: 'NG911 moderniza el 9-1-1 heredado con red IP, texto al 911, video y datos en tiempo real al CAD. Arquitectura ESInet/i3, integración con despacho y estado del despliegue en EE.UU.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-cad-dispatch-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es el Software CAD de Despacho?',
          excerpt: 'El software CAD gestiona la recepción de llamadas de emergencia, la clasificación de incidentes y el despacho de unidades. Cómo funciona y qué buscar en un sistema moderno.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/video-management-public-safety-guide',
          category: 'Guía de Referencia',
          title: 'Gestión de Video para Seguridad Pública: Guía VMS',
          excerpt: 'Guía completa sobre plataformas VMS para centros de mando municipales — integración de cámaras multi-fabricante, conexión con CAD y GIS, analítica AI, y expansión con cámaras privadas.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-video-management-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es el Software de Gestión de Video (VMS)?',
          excerpt: 'El software VMS agrega cámaras de cualquier fabricante, añade analítica de IA y se integra con despacho y GIS. Guía completa para agencias de seguridad pública.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-situational-awareness-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Software de Conciencia Situacional?',
          excerpt: 'Un software de conciencia situacional agrega cámaras, sensores, despacho y GIS en un mapa operativo unificado. Cómo los centros de mando coordinan respuestas más rápido.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-gunshot-detection-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Software de Detección de Disparos?',
          excerpt: 'Los sistemas de detección de disparos usan sensores acústicos para detectar disparos, triangular su ubicación y alertar a los centros de mando en segundos. Cómo funciona y cómo se integra.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-command-center',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Centro de Mando? Guía C1–C5',
          excerpt: 'Un centro de mando (C2/C5) coordina videovigilancia, despacho, GIS y respuesta en campo. Clasificación C1 a C5, tecnologías y criterios de evaluación.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-real-time-crime-center',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Centro de Crimen en Tiempo Real (RTCC)?',
          excerpt: 'Un RTCC integra videovigilancia en vivo, analítica de IA, LPR y despacho en un solo entorno de comando. Aprende cómo funciona y qué tecnologías necesita.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/rtcc-software',
          category: 'Guía de Compra',
          title: 'Mejor Software RTCC: Proveedores Comparados',
          excerpt: 'Qué es un software RTCC y comparación de los principales proveedores (Axon/Fusus, Genetec, Octave (Hexagon), Mark43, Milestone, Motorola, Verkada) frente a la plataforma unificada de Kabat One.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/genetec-alternatives',
          category: 'Guía de Compra',
          title: 'Mejores Alternativas a Genetec para Seguridad Pública',
          excerpt: 'Las alternativas reales a Genetec Security Center — Kabat One, Milestone, Avigilon, Verkada, Axon/Fusus, Motorola — comparadas, y cuándo una plataforma unificada supera a un VMS.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/milestone-alternatives',
          category: 'Guía de Compra',
          title: 'Mejores Alternativas a Milestone XProtect',
          excerpt: 'Las mejores alternativas a Milestone XProtect para seguridad pública — Kabat One, Genetec, Avigilon, Verkada, Axon/Fusus y Motorola comparadas — y cuándo una plataforma unificada supera a un VMS puro.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/best-ai-video-analytics-software',
          category: 'Guía de Compra',
          title: 'Mejor Software de Analítica de Video con IA',
          excerpt: 'El mejor software de analítica de video con IA para seguridad pública — Kabat One, BriefCam, Avigilon, Genetec, Verkada y Axon/Fusus comparados — precisión, falsos positivos y cuándo la analítica debe convertirse en despacho.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/best-ng911-software',
          category: 'Guía de Compra',
          title: 'Mejor Software NG911',
          excerpt: 'El mejor software NG911 para centros de llamadas de emergencia — Kabat One, Carbyne, Motorola VESTA, Intrado/Comtech, RapidSOS y Prepared 911 comparados — i3/ESInet, recepción multimedia y cuándo la llamada debe convertirse en despacho.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-emergency-management-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Software de Gestión de Emergencias?',
          excerpt: 'Un software de gestión de emergencias coordina el ciclo completo del incidente: detección, despacho, coordinación en campo y resolución. Módulos, beneficios y criterios de evaluación.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-psap',
          category: 'Guía de Referencia',
          title: '¿Qué Es un PSAP?',
          excerpt: 'Un PSAP (Public Safety Answering Point) es la instalación donde se reciben las llamadas al 911 y se despachan las unidades de emergencia. Tecnología, NG911 y criterios de evaluación.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-emergency-dispatch-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Software de Despacho de Emergencias?',
          excerpt: 'El software de despacho de emergencias gestiona la recepción de llamadas al 911, la clasificación del incidente y el despacho de unidades. Diferencia con CAD, NG911 y criterios de evaluación.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-lpr-license-plate-recognition',
          category: 'Guía de Referencia',
          title: '¿Qué Es el LPR / ALPR?',
          excerpt: 'El LPR (License Plate Recognition) captura placas vehiculares y las coteja contra bases de datos de alertas en tiempo real. Cómo funciona, LPR fijo vs móvil, precisión y casos de uso.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/cctv-video-analytics',
          category: 'Guía de Referencia',
          title: '¿Qué Es la Analítica de Video con IA?',
          excerpt: 'La analítica de video usa IA para detectar intrusiones, LPR, aglomeraciones, disparos y anomalías en cámaras sin monitoreo humano continuo. Edge vs servidor, precisión e integración en centros de mando.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-sensor-fusion',
          category: 'Guía de Referencia',
          title: '¿Qué Es la Fusión de Sensores?',
          excerpt: 'La fusión de sensores combina video, acústica, LPR, IoT, GPS y señales ciudadanas en una sola capa de inteligencia en tiempo real. Cómo funciona y por qué supera a los sensores aislados.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-incident-management-software',
          category: 'Guía de Referencia',
          title: '¿Qué Es un Software de Gestión de Incidentes?',
          excerpt: 'El software de gestión de incidentes rastrea, coordina y resuelve emergencias en tiempo real — conectando despacho, unidades de campo, video y mando. Cómo funciona y qué considerar.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/c5-command-centers-mexico-2026',
          category: 'Guía México',
          title: 'Centros C5 en México: Guía de Tecnología 2026',
          excerpt: 'Qué es un C5, cómo está estructurado, el stack tecnológico completo y cómo las plataformas unificadas mejoran los tiempos de respuesta en municipios y estados de México.',
          readTime: '11 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-public-safety-platform',
          category: 'Guía de Referencia',
          title: '¿Qué Es una Plataforma de Seguridad Pública?',
          excerpt: 'Una plataforma de seguridad pública unifica despacho CAD, gestión de video, GIS y operaciones de campo en una sola interfaz operativa. Definición y componentes.',
          readTime: '8 min',
          isNew: false,
        },
        {
          href: '/resources/psim-vs-unified-platform',
          category: 'Comparación',
          title: 'PSIM vs Plataforma Unificada: ¿Cuál Es la Diferencia?',
          excerpt: 'PSIM integra alarmas de sistemas aislados. Las plataformas unificadas reemplazan los silos completamente. Comparativa de arquitecturas, costos y resultados.',
          readTime: '6 min',
          isNew: false,
        },
        {
          href: '/resources/psim-alternatives',
          category: 'Guía de Compra',
          title: 'Mejores Alternativas a PSIM para Ciudades Inteligentes',
          excerpt: 'Las alternativas reales a un PSIM tradicional — Kabat One, Genetec, CNL IPSecurityCenter, Octave (Hexagon), Advancis, Motorola — comparadas, y cuándo una plataforma unificada supera a una capa de correlación.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/how-c5-command-centers-work',
          category: 'Análisis Profundo',
          title: '¿Cómo Funcionan los Centros de Mando C5?',
          excerpt: 'Los centros C5 coordinan respuesta a emergencias, videovigilancia y tráfico en ciudades mexicanas. Arquitectura, tecnología y modelo operativo.',
          readTime: '7 min',
          isNew: false,
        },
        {
          href: '/resources/que-es-un-c5',
          category: 'Guía',
          title: '¿Qué es un C5? Centro de Comando, Control y Videovigilancia',
          excerpt: 'Un C5 es un Centro de Comando, Control, Cómputo, Comunicaciones y Contacto Ciudadano para seguridad pública. Significado, tecnología y operación en México y América Latina.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/smart-city-platform-guide',
          category: 'Guía',
          title: 'Guía de Plataformas de Ciudad Inteligente',
          excerpt: 'Una plataforma de ciudad inteligente conecta sensores IoT, video, tráfico y servicios de emergencia. Guía para seleccionar e implementar la solución correcta.',
          readTime: '9 min',
          isNew: false,
        },
        {
          href: '/resources/public-safety-software-municipalities-mexico',
          category: 'Guía',
          title: 'Software de Seguridad Pública para Municipios en México',
          excerpt: 'Los municipios mexicanos necesitan software que integre operaciones C5, videovigilancia, despacho CAD y tráfico. Guía de selección con criterios clave.',
          readTime: '7 min',
          isNew: false,
        },
        {
          href: '/resources/video-analytics-use-cases',
          category: 'Guía',
          title: 'Casos de Uso de Analítica de Video para Centros de Mando',
          excerpt: '8 casos de uso de analítica de video para centros de mando: detección de intrusión, LPR, conteo de multitudes, anomalías conductuales, búsqueda forense e integración con despacho CAD.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-united-states',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para EE.UU.: PSAP, RTCC y Centros de Mando',
          excerpt: 'Plataforma unificada para PSAPs, agencias de policía y centros de mando municipales en EE.UU. — atención de llamadas y despacho CAD, video analytics para RTCC y GIS bajo NIMS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-canada',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Canadá: PSAP, NG911 y Coordinación Multiagencia',
          excerpt: 'Plataforma para PSAPs canadienses, RCMP, policía provincial y municipal — despacho CAD con soporte NG911/CRTC, video analytics para RTCC e interfaz bilingüe EN/FR.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-middle-east',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Medio Oriente: Smart City y Safe City',
          excerpt: 'Plataforma unificada para proyectos Smart City y Safe City en EAU, Arabia Saudita y Qatar — integración masiva de CCTV, analítica de IA para eventos masivos como el Hajj.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-united-kingdom',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para el Reino Unido: Salas de Control 999 y Safe City',
          excerpt: 'Plataforma unificada para fuerzas policiales del Reino Unido, salas de control 999 y programas Safe City — despacho CAD con soporte NG999, CCTV con analítica de IA y cumplimiento UK GDPR.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-australia',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Australia: Triple Zero, Policía Estatal y Desastres',
          excerpt: 'Plataforma para fuerzas policiales estatales australianas, centros de comunicaciones Triple Zero y gestión de desastres naturales — despacho CAD con soporte NGEC, analítica de IA y cumplimiento ISM/ACSC.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-india',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para India: Smart Cities, ICCC y Emergencias 112',
          excerpt: 'Plataforma unificada para más de 100 ICCC de la Misión Smart Cities de India y proyectos Safe City — despacho 112, analítica de video con IA, conciencia situacional GIS y localización de datos on-premises.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-germany',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Alemania: Leitstellen, BOS Digital y DSGVO',
          excerpt: 'Plataforma unificada para Leitstellen integrados y fuerzas policiales alemanas — despacho CAD 110/112 con soporte BOS Digital TETRA, analítica de video con IA y cumplimiento BSI IT-Grundschutz.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-france',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Francia: Police Nationale, Gendarmerie y RGPD',
          excerpt: 'Plataforma unificada para la Police Nationale, Gendarmerie y CSU franceses — despacho CAD 15/17/18 con soporte NexSIS, analítica de Vidéoprotection con IA y cumplimiento RGPD/CNIL.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-italy',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Italia: Polizia, Carabinieri, NUE 112 y GDPR',
          excerpt: 'Plataforma unificada para Polizia di Stato, Carabinieri y Polizia Locale — despacho CAD con soporte NUE 112/SOREU, analítica de CCTV con IA conforme al Garante Privacy y requisitos ACN.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-spain',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para España: CNP, Guardia Civil, Mossos y ENS',
          excerpt: 'Plataforma unificada para CNP, Guardia Civil, Mossos d\'Esquadra y Policías Locales — despacho CAD 112/SUE, videovigilancia con analítica de IA conforme a la AEPD y cumplimiento ENS categoría ALTA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-netherlands',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para los Países Bajos: Politie, Meldkamer NL, C2000 y AVG',
          excerpt: 'Plataforma unificada para la Politie, Brandweer y Meldkamers — despacho CAD compatible con GMK/CAD 2.0, analítica de cameratoezicht con IA y cumplimiento AVG/WPG/BIO.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-saudi-arabia',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Arabia Saudita: MOI, 911 Unificado, NEOM, Hajj, PDPL y NCA',
          excerpt: 'Plataforma unificada para el MOI saudita, el sistema 911 y la Visión 2030 — despacho CAD 911 multiagencia, gestión de 2.5M peregrinos en el Hajj y cumplimiento PDPL/NCA ECC.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-poland',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Polonia: Policja, 112/CPR, PSP, RODO y KSC',
          excerpt: 'Plataforma unificada para Policja, 16 centros CPR de despacho 112, brigadas PSP y redes CCTV municipales — CAD multiagencia, cumplimiento RODO/UODO y ciberseguridad KSC/NIS2.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-turkey',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Türkiye: EGM/Jandarma, AFAD 112, MOBESE/KGYS, KVKK y BTK/USOM',
          excerpt: 'Plataforma unificada para la EGM y la Jandarma turcas, los 81 centros 112 del AFAD y las redes MOBESE — despacho CAD con coordinación sísmica/AFAD, gestión MOBESE/ANPR conforme a KVKK y cumplimiento BTK/USOM.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-zambia',
          title: 'Software de Seguridad Pública para Zambia',
          description: 'ZP/ZAF en 10 provincias, Lusaka Safe City, DMMU, ZESCO/Kariba Dam, Copperbelt cobre/cobalto, fronteras SADC y Data Protection Act 2021.',
          region: 'África Austral',
        },
        {
          href: '/resources/public-safety-software-zambia',
          title: 'Public Safety Software for Zambia',
          description: 'ZP/ZAF across 10 provinces, Lusaka Safe City, DMMU, ZESCO/Kariba Dam, Copperbelt copper/cobalt, SADC borders and Data Protection Act 2021.',
          region: 'Southern Africa',
        },
        {
          href: '/resources/public-safety-software-zimbabwe',
          title: 'Software de Seguridad Pública para Zimbabue',
          description: 'ZRP/ZNA en 10 provincias, Harare Safe City, Kariba Dam, minas Chiadzwa/Zimplats, Beitbridge y PDA 2021/POTRAZ.',
          region: 'África Austral',
        },
        {
          href: '/resources/public-safety-software-zimbabwe',
          title: 'Public Safety Software for Zimbabwe',
          description: 'ZRP/ZNA across 10 provinces, Harare Safe City, Kariba Dam, Chiadzwa/Zimplats mining, Beitbridge border and PDA 2021/POTRAZ.',
          region: 'Southern Africa',
        },
        {
          href: '/resources/public-safety-software-mozambique',
          title: 'Software de Seguridad Pública para Mozambique',
          description: 'PRM/FADM en 11 provincias, INGC ciclones/inundaciones, TotalEnergies LNG Cabo Delgado, CFM Maputo/Beira/Nacala y Lei 3/2022.',
          region: 'África Austral',
        },
        {
          href: '/resources/public-safety-software-mozambique',
          title: 'Public Safety Software for Mozambique',
          description: 'PRM/FADM across 11 provinces, INGC cyclone/flood management, TotalEnergies LNG Cabo Delgado, CFM Maputo/Beira/Nacala and Law 3/2022.',
          region: 'Southern Africa',
        },
        {
          href: '/resources/public-safety-software-angola',
          title: 'Software de Seguridad Pública para Angola',
          description: 'PNA/FAA en 18 provincias, Luanda Safe City, SINSE, Sonangol offshore Bloco 0/15/17/31, Puerto de Lobito y Lei 22/2011/ANPD.',
          region: 'África Austral',
        },
        {
          href: '/resources/public-safety-software-angola',
          title: 'Public Safety Software for Angola',
          description: 'PNA/FAA across 18 provinces, Luanda Safe City, SINSE, Sonangol offshore Bloco 0/15/17/31, Porto de Lobito and Law 22/2011/ANPD.',
          region: 'Southern Africa',
        },
        {
          href: '/resources/public-safety-software-senegal',
          title: 'Software de Seguridad Pública para Senegal',
          description: 'Police Nationale/Gendarmerie en 14 regiones, Dakar Safe City, DGPC, PAD Puerto de Dakar, PETROSEN Sangomar y CDP/Loi 2008-12.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-senegal',
          title: 'Public Safety Software for Senegal',
          description: 'Police Nationale/Gendarmerie across 14 regions, Dakar Safe City, DGPC, PAD Port of Dakar, PETROSEN Sangomar and CDP/Law 2008-12.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-ghana',
          title: 'Software de Seguridad Pública para Ghana',
          description: 'GPS/GNFS en 16 regiones, Accra Safe City, NADMO, Puerto de Tema, ECOWAS/ECOMOG y Data Protection Act 2012.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-ghana',
          title: 'Public Safety Software for Ghana',
          description: 'GPS/GNFS across 16 regions, Accra Safe City, NADMO, Port of Tema, ECOWAS/ECOMOG hub and Data Protection Act 2012.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-tanzania',
          title: 'Software de Seguridad Pública para Tanzania',
          description: 'TPF/ZPF en 31 regiones, Dar es Salaam Safe City, NFRS, Puerto TPA 20M+ TEU, EAC y PDPA 2022/TCRA.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-tanzania',
          title: 'Public Safety Software for Tanzania',
          description: 'TPF/ZPF across 31 regions, Dar es Salaam Safe City, NFRS, TPA Port 20M+ TEU, EAC borders and PDPA 2022/TCRA.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-tunisia',
          title: 'Software de Seguridad Pública para Túnez',
          description: 'DGPN/Garde Nationale en 24 gobernaciones, Túnez Safe City, ONPC, INPDP/Loi 63-2004 y adquisición HAICOP.',
          region: 'África del Norte',
        },
        {
          href: '/resources/public-safety-software-tunisia',
          title: 'Public Safety Software for Tunisia',
          description: 'DGPN/Garde Nationale across 24 governorates, Tunis Safe City, ONPC, INPDP/Law 63-2004 and HAICOP procurement.',
          region: 'North Africa',
        },
        {
          href: '/resources/public-safety-software-uganda',
          title: 'Software de Seguridad Pública para Uganda',
          description: 'UPF/UPDF en 10 subregiones, Kampala Safe City, UETCL Karuma/Bujagali, EACOP, Data Protection Act 2019 y adquisición PPDA.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-uganda',
          title: 'Public Safety Software for Uganda',
          description: 'UPF/UPDF across 10 subregions, Kampala Safe City, UETCL Karuma/Bujagali dams, EACOP, Data Protection Act 2019 and PPDA procurement.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-rwanda',
          title: 'Software de Seguridad Pública para Ruanda',
          description: 'RNP/RDF en 5 provincias, Kigali Safe City, REMA, fronteras Rusizi/Rusumo, Ley Cibernética 2021 y adquisición RPPA.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-rwanda',
          title: 'Public Safety Software for Rwanda',
          description: 'RNP/RDF across 5 provinces, Kigali Safe City, REMA, Rusizi/Rusumo border crossings, Cyber Law 2021 and RPPA procurement.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-democratic-republic-of-congo',
          title: 'Software de Seguridad Pública para República Democrática del Congo',
          description: 'PNC/FARDC en 26 provincias, Kinshasa, minería (Cinturón de Cobalto/Katanga), río Congo, ANPD 2023 y adquisición CPMP.',
          region: 'África Central',
        },
        {
          href: '/resources/public-safety-software-democratic-republic-of-congo',
          title: 'Public Safety Software for Democratic Republic of Congo',
          description: 'PNC/FARDC across 26 provinces, Kinshasa, mining (Cobalt Belt/Katanga), Congo River, ANPD 2023 and CPMP procurement.',
          region: 'Central Africa',
        },
        {
          href: '/resources/public-safety-software-cameroon',
          title: 'Software de Seguridad Pública para Camerún',
          description: 'DGSN/BIR/RAPID en 10 regiones, Douala/Yaundé, coordinación crisis anglófona, SNH petróleo, adquisición ARMP.',
          region: 'África Central',
        },
        {
          href: '/resources/public-safety-software-cameroon',
          title: 'Public Safety Software for Cameroon',
          description: 'DGSN/BIR/RAPID across 10 regions, Douala/Yaoundé, Anglophone crisis coordination, SNH oil, ARMP procurement.',
          region: 'Central Africa',
        },
        {
          href: '/resources/public-safety-software-ivory-coast',
          title: 'Software de Seguridad Pública para Costa de Marfil',
          description: 'DGPN/FRCI en 14 distritos, Abiyán Safe City, Puerto de Abiyán, seguridad sector cacao/petróleo, ARTCI y CNRST.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-ivory-coast',
          title: 'Public Safety Software for Ivory Coast',
          description: 'DGPN/FRCI across 14 districts, Abidjan Safe City, Port of Abidjan, cocoa/oil sector security, ARTCI and CNRST.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-sudan',
          title: 'Software de Seguridad Pública para Sudán',
          description: 'Coordinación SAF/RSF/CPS en Sudán post-conflicto, Puerto Sudán hub humanitario, cuenca del Nilo, UNOCHA y monitoreo AU.',
          region: 'África del Norte',
        },
        {
          href: '/resources/public-safety-software-sudan',
          title: 'Public Safety Software for Sudan',
          description: 'SAF/RSF/CPS coordination in post-conflict Sudan, Port Sudan humanitarian hub, Nile basin, UNOCHA and AU-led ceasefire monitoring.',
          region: 'North Africa',
        },
        {
          href: '/resources/public-safety-software-south-sudan',
          title: 'Software de Seguridad Pública para Sudán del Sur',
          description: 'SSPDF/NPS/SPLA-IO en 10 estados, Juba, campos petroleros Gran Nilo, UNMISS mantenimiento paz, WFP/OCHA respuesta humanitaria.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-south-sudan',
          title: 'Public Safety Software for South Sudan',
          description: 'SSPDF/NPS/SPLA-IO across 10 states, Juba, Greater Nile oil fields, UNMISS peacekeeping, WFP/OCHA humanitarian response.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-libya',
          title: 'Software de Seguridad Pública para Libia',
          description: 'Coordinación de seguridad GNU/LNA en 22 distritos, Trípoli/Bengasi, infraestructura NOC petróleo, INTERPOL/UNODC frontera, ICTAAC.',
          region: 'África del Norte',
        },
        {
          href: '/resources/public-safety-software-libya',
          title: 'Public Safety Software for Libya',
          description: 'GNU/LNA security coordination across 22 districts, Tripoli/Benghazi, NOC oil infrastructure, INTERPOL/UNODC border, ICTAAC.',
          region: 'North Africa',
        },
        {
          href: '/resources/public-safety-software-burkina-faso',
          title: 'Software de Seguridad Pública para Burkina Faso',
          description: 'ANS/FAN/VDP en 13 regiones, Ouagadougou, coordinación insurgencia Sahel, amenaza JNIM/GSIM, seguridad minería oro y ARCEP.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-burkina-faso',
          title: 'Public Safety Software for Burkina Faso',
          description: 'ANS/FAN/VDP across 13 regions, Ouagadougou, Sahel insurgency coordination, JNIM/GSIM threat, gold mining security and ARCEP.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-mali',
          title: 'Software de Seguridad Pública para Malí',
          description: 'FAMa/GFCN en 10 regiones, Bamako, coordinación JNIM/GSIM Sahel, transición MINUSMA ONU, minería oro, AMRTP.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-mali',
          title: 'Public Safety Software for Mali',
          description: 'FAMa/GFCN across 10 regions, Bamako, JNIM/GSIM Sahel coordination, UN MINUSMA transition, gold mining, AMRTP.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-niger',
          title: 'Software de Seguridad Pública para Níger',
          description: 'GNN/FAN/NAG en 8 regiones, Niamey, seguridad fronteriza Sahel JNIM/Boko Haram, sector uranio/petróleo, adquisición ARCEP.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-niger',
          title: 'Public Safety Software for Niger',
          description: 'GNN/FAN/NAG across 8 regions, Niamey, JNIM/Boko Haram Sahel border security, uranium/oil sector, ARCEP procurement.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-chad',
          title: 'Software de Seguridad Pública para Chad',
          description: "PNC/ANT/GNNT en 23 provincias, N'Djamena, insurgencia Cuenca del Lago Chad, coordinación MINUSCA, sector petrolero y ARCEP.",
          region: 'África Central',
        },
        {
          href: '/resources/public-safety-software-chad',
          title: 'Public Safety Software for Chad',
          description: "PNC/ANT/GNNT across 23 provinces, N'Djamena, Lac Chad Basin insurgency, MINUSCA coordination, oil sector and ARCEP.",
          region: 'Central Africa',
        },
        {
          href: '/resources/public-safety-software-somalia',
          title: 'Software de Seguridad Pública para Somalia',
          description: 'Operaciones SPF/SNA/ATMIS anti-Al-Shabaab, EUNAVFOR Atalanta, Puerto Mogadiscio, 3M+ desplazados, FEWS NET y adquisición Banco Mundial/USAID.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-somalia',
          title: 'Public Safety Software for Somalia',
          description: 'SPF/SNA/ATMIS anti-Al-Shabaab operations, EUNAVFOR Atalanta, Mogadishu Port, 3M+ IDPs, FEWS NET and World Bank/USAID procurement.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-republic-of-congo',
          title: 'Software de Seguridad Pública para República del Congo',
          description: 'FAC/PNR en 12 departamentos, Puerto de Pointe-Noire (+5M toneladas), petróleo offshore TotalEnergies/ENI/Perenco, ferrocarril CFCO y sede del BEAC.',
          region: 'África Central',
        },
        {
          href: '/resources/public-safety-software-central-african-republic',
          title: 'Software de Seguridad Pública para República Centroafricana',
          description: 'Coordinación FACA/DPSR con MINUSCA 14,000 cascos azules, seguridad de recursos diamantes/oro/uranio, gestión fronteriza 6 países y marco de paz APPR 2019.',
          region: 'África Central',
        },
        {
          href: '/resources/public-safety-software-mauritania',
          title: 'Software de Seguridad Pública para Mauritania',
          description: 'DGSN/GSN en 15 wilayas, puertos Nouakchott/Nouadhibou, coordinación G5 Sahel GSIM, ferrocarril mineral SNIM y seguridad GNL Greater Tortue Ahmeyim.',
          region: 'África Occidental',
        },
        {
          href: '/resources/public-safety-software-eritrea',
          title: 'Software de Seguridad Pública para Eritrea',
          description: 'EDF/EPS en 6 zonas, puertos Massawa/Assab, Guardia Costera Archipiélago Dahlak, seguridad marítima Mar Rojo y frontera de paz Etiopía-Jeddah 2018.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-djibouti',
          title: 'Software de Seguridad Pública para Yibuti',
          description: 'PNJ/FAD, Camp Lemonnier AFRICOM, FFDJ, Base Naval PLA, Puerto Doraleh +1M TEUs, QG EUNAVFOR Atalanta y seguridad Bab-el-Mandeb.',
          region: 'África Oriental',
        },
        {
          href: '/resources/public-safety-software-guinea-bissau',
          title: 'Public Safety Software for Guinea-Bissau',
          description: "Kabat One supports Guinea-Bissau's FARP, POP Police, Port of Bissau, Bijagos Archipelago maritime monitoring, and INTERPOL/UNODC anti-drug trafficking coordination.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-madagascar',
          title: 'Public Safety Software for Madagascar',
          description: "Kabat One supports Madagascar's FAM, Gendarmerie Nationale, Port of Toamasina, cyclone disaster management, QMM/Ambatovy mining security, and Indian Ocean maritime monitoring.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-burundi',
          title: 'Public Safety Software for Burundi',
          description: "Kabat One supports Burundi's FDN, National Police, Lake Tanganyika maritime security, DRC border management, Musongati nickel mining, and Great Lakes humanitarian crisis coordination.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-malawi',
          title: 'Public Safety Software for Malawi',
          description: "Kabat One supports Malawi's MDF, Police Service, Lake Malawi security, SADC border management, Kayelekera uranium mine protection, and tobacco/tea resource security.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-botswana',
          title: 'Public Safety Software for Botswana',
          description: "Kabat One supports Botswana's BDF, Police Service, Debswana diamond mine protection (Jwaneng/Orapa), Okavango Delta anti-poaching, and SADC border management.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-namibia',
          title: 'Public Safety Software for Namibia',
          description: "Kabat One supports Namibia's NDF, National Police, Rossing/Husab uranium mine protection, Port of Walvis Bay security, Orange Basin offshore gas, and SADC border management.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-eswatini',
          title: 'Public Safety Software for Eswatini',
          description: "Kabat One supports Eswatini's UMBUTFO Defence Force, Royal Police, RSSC/Ubombo sugar industrial protection, Sappi/SWADE timber, Maloma coal, and South Africa/Mozambique border management.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-lesotho',
          title: 'Public Safety Software for Lesotho',
          description: "Kabat One supports Lesotho's LDF, Mounted Police, LHWP dam infrastructure protection, Letseng diamond mine security, AGOA textile factories, and all South Africa border crossings.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-gambia',
          title: 'Public Safety Software for Gambia',
          description: "Kabat One supports Gambia's GAF, Police Service, Gambia River security, Port of Banjul, coastal tourist protection, and post-TRRC justice system reforms.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-cape-verde',
          title: 'Public Safety Software for Cape Verde',
          description: "Kabat One supports Cape Verde's GN, PN Police, Guardia Costeira, 10-island Atlantic archipelago maritime monitoring, TACV/Nelson Mandela Airport hub, and anti-drug trafficking coordination.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-comoros',
          title: 'Public Safety Software for Comoros',
          description: "Kabat One supports the Comoros FNDF, National Gendarmerie, and Coast Guard — inter-island coordination across Grande Comore, Anjouan, and Moheli, Mozambique Channel maritime surveillance, and Karthala volcanic risk management.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-sao-tome-and-principe',
          title: 'Public Safety Software for São Tomé and Príncipe',
          description: "Kabat One supports the FASTP, National Police, and Coast Guard of São Tomé and Príncipe — Gulf of Guinea anti-piracy, Nigeria Joint Development Zone oil security, and island maritime coordination.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-seychelles',
          title: 'Public Safety Software for Seychelles',
          description: "Kabat One supports the SPDF, National Police, and Coast Guard of Seychelles — Indian Ocean EEZ surveillance across 115 islands, EUNAVFOR Atalanta anti-piracy coordination, and luxury tourism protection.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-mauritius',
          title: 'Public Safety Software for Mauritius',
          description: "Kabat One supports the Mauritius Police Force, Paramilitary Force, and Coast Guard — 2.3M km² EEZ surveillance, Smart City integration, African financial hub protection, and cyclone disaster management.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-estonia',
          title: 'Public Safety Software for Estonia',
          description: "Kabat One supports Estonia Police and Border Guard Board (PPA), Rescue Board, and KAPO — X-Road e-Estonia interoperability, ISKE compliance, NATO CCDCOE coordination, and Eastern Flank border security.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-latvia',
          title: 'Public Safety Software for Latvia',
          description: "Kabat One supports Latvia State Police, Border Guard, and VUGD — Port of Riga protection, Belarus border management, Frontex coordination, and NATO Multinational Division North integration.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-lithuania',
          title: 'Public Safety Software for Lithuania',
          description: "Kabat One supports Lithuanian Police, VSAT Border Guard, and Fire Services — Suwalki Corridor management, Belarus smart border fence, Klaipeda Port/LNG protection, and NATO Northeast coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-ireland',
          title: 'Public Safety Software for Ireland',
          description: "Kabat One supports An Garda Síochána, Irish Coast Guard, and Fire Brigades — post-Brexit Northern Ireland border coordination, 70+ hyperscale data centre protection, and GDPR/DPC compliance.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-bulgaria',
          title: 'Public Safety Software for Bulgaria',
          description: "Kabat One supports Bulgaria National Police, Border Police, and GDBZN — Balkan migration route management, Kozloduy Nuclear Plant protection, and NATO Black Sea coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-slovakia',
          title: 'Public Safety Software for Slovakia',
          description: "Kabat One supports Slovakia Police, Border Guard, and HaZZ — Ukraine border refugee management, Mochovce Nuclear Plant protection, and Eustream gas corridor security.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-slovenia',
          title: 'Public Safety Software for Slovenia',
          description: "Kabat One supports Slovenian National Police, URSZR, and Border Guard — Port of Koper protection, Krško Nuclear Plant security, Alpine disaster response, and Balkan migration route management.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-croatia',
          title: 'Public Safety Software for Croatia',
          description: "Kabat One supports Croatian MUP, SOA, and Border Police — Adriatic coast and island security, Port of Rijeka protection, Krk LNG Terminal security, Schengen border management, and NATO Naval Base Split coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-serbia',
          title: 'Public Safety Software for Serbia',
          description: "Kabat One supports Serbian MUP, BIA, and Border Police — Corridor X/VII management, Danube river security, Port of Belgrade protection, EU candidacy compliance, and FRONTEX/SELEC coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-bosnia-herzegovina',
          title: 'Public Safety Software for Bosnia and Herzegovina',
          description: "Kabat One supports SIPA, MoI FBiH, MUP RS, and Brčko Police — Corridor Vc E73 management, multi-entity interoperability, EU candidacy 2022, EUFOR Althea coordination, and AZLP/GDPR compliance.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-albania',
          title: 'Public Safety Software for Albania',
          description: "Kabat One supports Albanian State Police, SHISH, and Border Guard — Corridor 8 E80 management, Port of Durrës security, TAP pipeline protection, EU candidacy 2014, and NATO/FRONTEX coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-north-macedonia',
          title: 'Public Safety Software for North Macedonia',
          description: "Kabat One supports North Macedonia MUP, UBK, and Border Police — Corridors 8/10 Veles node, EU candidacy 2005, NATO since 2020, Ohrid UNESCO heritage, and FRONTEX/SELEC coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-montenegro',
          title: 'Public Safety Software for Montenegro',
          description: "Kabat One supports Montenegrin Police, ANB, and Border Guard — Port of Bar deep-water hub, Bar-Boljare highway, Adriatic coast security, EU most advanced Balkans candidacy, and NATO/FRONTEX coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-cyprus',
          title: 'Public Safety Software for Cyprus',
          description: "Kabat One supports Cyprus Police, KYP, and National Guard — UN Green Line 180 km, Aphrodite/ENI gas EEZ, Port of Limassol, British Sovereign Bases, and Frontex/EUNAVFOR coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-malta',
          title: 'Public Safety Software for Malta',
          description: "Kabat One supports Malta Police, AFM, and Coast Guard — Grand Harbour Valletta, Marsaxlokk >3M TEU, Mediterranean SAR 250,000 km², Schengen 2007, and FRONTEX/EUNAVFOR coordination.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-luxembourg',
          title: 'Public Safety Software for Luxembourg',
          description: "Kabat One supports Grand-Ducal Police, SREL, and Army — EU/NATO institutions, €5T+ financial center security, Cargolux logistics hub, AWS/Google data centers, and GDPR/NIS2 compliance.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-iceland',
          title: 'Public Safety Software for Iceland',
          description: "Kabat One supports Iceland National Police, KÍB, and Coast Guard — 33 active volcanoes with IMO/Almannavarnir, 830,000 km² EEZ protection, NATO Keflavík GIUK, and GDPR-EEA compliance.",
          region: 'Europe',
        },
        {
          href: '/resources/public-safety-software-liberia',
          title: 'Public Safety Software for Liberia',
          description: "Kabat One supports Liberia's AFL, LNP Police, Port of Monrovia, ArcelorMittal/Nimba iron ore, Firestone rubber, and post-civil war security reconstruction.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-guinea',
          title: 'Public Safety Software for Guinea',
          description: "Kabat One supports Guinea's FAG/CNRD forces, PNF Police, Port of Conakry, world-largest bauxite (CBG/GAC/SMB-Winning), and Simandou iron ore security.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-sierra-leone',
          title: 'Public Safety Software for Sierra Leone',
          description: "Kabat One supports Sierra Leone's RSLAF, SLP Police, Freetown Port, diamond/rutile/iron ore mining security, and flood emergency response.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-benin',
          title: 'Public Safety Software for Benin',
          description: "Kabat One supports Benin's FAB forces, PNB, FSI northern operations, Port of Cotonou, and Gulf of Guinea maritime security.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-togo',
          title: 'Public Safety Software for Togo',
          description: "Kabat One supports Togo's FAT forces, PNT, Port of Lomé (Post-Panamax hub), Gulf of Guinea maritime security, and northern Savanes counter-terrorism.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-equatorial-guinea',
          title: 'Public Safety Software for Equatorial Guinea',
          description: "Kabat One supports Equatorial Guinea's FAR forces, National Police, coast guard, EGLNG offshore oil security, and Malabo/Bata port operations.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-gabon',
          title: 'Public Safety Software for Gabon',
          description: "Kabat One supports Gabon's FDG forces, PNR, CTRI post-coup transition, ECCAS/CEEAC HQ, Port of Owendo, Moanda manganese, and offshore oil security.",
          region: 'Africa',
        },
        {
          href: '/resources/public-safety-software-republic-of-congo',
          title: 'Public Safety Software for Republic of Congo',
          description: 'FAC/PNR across 12 departments, Port of Pointe-Noire (+5M tonnes), offshore oil TotalEnergies/ENI/Perenco, CFCO railway and BEAC headquarters.',
          region: 'Central Africa',
        },
        {
          href: '/resources/public-safety-software-central-african-republic',
          title: 'Public Safety Software for Central African Republic',
          description: 'FACA/DPSR coordination with MINUSCA 14,000 peacekeepers, diamond/gold/uranium resource security, 6-country border management and APPR 2019 peace framework.',
          region: 'Central Africa',
        },
        {
          href: '/resources/public-safety-software-mauritania',
          title: 'Public Safety Software for Mauritania',
          description: 'DGSN/GSN across 15 wilayas, Nouakchott/Nouadhibou ports, G5 Sahel GSIM coordination, SNIM iron ore railway and Greater Tortue Ahmeyim LNG security.',
          region: 'West Africa',
        },
        {
          href: '/resources/public-safety-software-eritrea',
          title: 'Public Safety Software for Eritrea',
          description: 'EDF/EPS across 6 zones, Massawa/Assab ports, Coast Guard Dahlak Archipelago, Red Sea maritime security and Jeddah 2018 Ethiopia peace border.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-djibouti',
          title: 'Public Safety Software for Djibouti',
          description: 'PNJ/FAD, Camp Lemonnier AFRICOM, FFDJ, PLA Navy Base, Doraleh Port +1M TEUs, EUNAVFOR Atalanta HQ and Bab-el-Mandeb security.',
          region: 'East Africa',
        },
        {
          href: '/resources/public-safety-software-mexico',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para México: SSPC/Guardia Nacional, SINAPROC/CENAPRED y Sistema 911',
          excerpt: 'Plataforma unificada para la SSPC y GN de México — CAD integrado con 31 estados y CDMX vía Sistema 911, centros C5/C4, SINAPROC multi-riesgo, SEMAR/SEDENA, PLATAFORMA MÉXICO, LFPDPPP/INAI y adquisición LAASSP/CompraNet.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-ethiopia',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Etiopía: EFPC/NDRMC, Addis Abeba Safe City e INSA/Proc. 1321/2024',
          excerpt: 'Plataforma unificada para la EFPC y NDRMC de Etiopía — CAD en 12 estados regionales, Addis Abeba Safe City/LRT, fronteras 6 países, IGAD/CEWARN, GERD/Ethiopian Airlines seguridad, INSA/Proc. 1321/2024 y adquisición PPAA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-algeria',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Argelia: DGSN/Gendarmería Nacional, DGPC, SONATRACH y Ley 18-07/ANPDP',
          excerpt: 'Plataforma unificada para la DGSN y DGPC de Argelia — despacho CAD en 58 wilayas, Argel Safe City, seguridad SONATRACH (Hassi Messaoud/In Amenas/Arzew), fronteras Sahel 6,343 km, Ley 18-07/ANPDP y Decreto 15-247.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-iraq',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Iraq: IFP/CTS, KRSC/Peshmerga, NOC e Infraestructura Petrolera',
          excerpt: 'Plataforma unificada para la IFP y el MOI de Iraq — despacho CAD en 18 gobernados, Baghdad Safe City/NOC, seguridad Kurdistan/KRSC, campos Rumaila/West Qurna/Kirkuk, Puerto Umm Qasr/ABOT, CMC/NITA-Iraq y reconstrucción Mosul/Nínive.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-jordan',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Jordania: PSD/CDD, NCSCM, Ley 24/2023/NITC y Visión 2033',
          excerpt: 'Plataforma unificada para la PSD y CDD de Jordania — despacho CAD en 12 gobernados, Amman Safe City/GAM, seguridad portuaria Aqaba/ASEZA, fronteras King Hussein/Sheikh Hussein/Jaber, Ley 24/2023/NITC/CERT.jo y adquisición Reglamento 32/1994.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-oman',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Omán: ROP/CDAA, NEMC, Decreto Real 6/2022/ITA y Visión 2040',
          excerpt: 'Plataforma unificada para la Policía Real de Omán (ROP) y CDAA — despacho CAD en 11 gobernados, ISOC de Mascate, seguridad portuaria Salalah/Duqm/Sohar, infraestructura PDO/OQ, DR 6/2022/ITA/OCERT y adquisición DR 36/2008.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-kuwait',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Kuwait: MOI/KNP, DGFD, Ley 22/2023/CITRA y Visión 2035',
          excerpt: 'Plataforma unificada para MOI de Kuwait, KNP y DGFD — despacho CAD para 6 distritos de seguridad, Kuwait Safe City/KSCP 70K+ cámaras, seguridad portuaria Mina Al-Ahmadi/JKIA, Ley 22/2023/CITRA y Visión 2035 Nueva Kuwait.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-qatar',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Qatar: MOI/Policía de Qatar, QFRS/QAWS, PDPL 2016/NCSA y Visión Nacional 2030',
          excerpt: 'Plataforma unificada para MOI de Qatar, Policía y QFRS — despacho CAD integrado con NCC y coordinación de emergencias QAWS/HMC, Doha Safe City/legado FIFA 2022 con 30K+ cámaras, PDPL 2016/NCSA, Q-CERT y adquisición Etimad/Ley 24/2015.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-morocco',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Marruecos: DGSN/Gendarmería Real, DGPC, Ley 09-08/CNDP y Ley de Ciberseguridad 05-20',
          excerpt: 'Plataforma unificada para DGSN, Gendarmería Real y DGPC de Marruecos — despacho CAD para 12 regiones, Casablanca Safe City 15K+ cámaras, Mundial FIFA 2030, Ley 09-08/CNDP y DGSSI/maCERT.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-egypt',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Egipto: MOI/Policía Egipcia, CPS, PDPL 2020/PDPC y Ley de Ciberseguridad 2018',
          excerpt: 'Plataforma unificada para MOI y Policía Egipcia — despacho CAD para 27 gobernaciones, Cairo Safe City 100K+ cámaras, NAC IOC, PDPL 2020/PDPC, NCSA/EG-CERT y Ley 182/2018.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-bangladesh',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Bangladesh: Policía/DMP, FSCD, DDM/BMD, Ley de Seguridad Digital 2018 y e-GP',
          excerpt: 'Plataforma unificada para Policía de Bangladesh y FSCD — despacho CAD para 64 distritos, CPP 55,000+ voluntarios/2,000+ refugios, Dhaka Safe City, Ley de Seguridad Digital 2018 y e-GP/APP 2006.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-pakistan',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Pakistán: Policía Provincial, Rescue 1122, NDMA, PDPA 2023 y PECA/PTA',
          excerpt: 'Plataforma unificada para policía provincial y Rescue 1122 de Pakistán — despacho CAD para 4 provincias, Lahore PSCA 8,000+ cámaras, Islamabad ISC 1,900+, PDPA 2023/NCPDP y PPRA 2004.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-south-africa',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Sudáfrica: SAPS, NDMC/SAWS, POPIA/Regulador de Información y Ley de Ciberdelitos 2020',
          excerpt: 'Plataforma unificada para SAPS, Metro Police y NDMC — despacho CAD para 9 provincias, Johannesburgo 5,000+ y Ciudad del Cabo 3,000+ cámaras, POPIA/Regulador de Información y CSD/PFMA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-kenya',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Kenia: NPS, KFRS/NDOC, DPA 2019/ODPC y Ley de Ciberdelitos 2018',
          excerpt: 'Plataforma unificada para NPS, KFRS y NYS de Kenia — despacho CAD para 47 mandos de condado, Nairobi Safe City 1,800+ cámaras, coordinación NDMA/KMD y cumplimiento DPA 2019/ODPC.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-nigeria',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Nigeria: NPF, NSCDC/NEMA, NDPA 2023 y Ley de Ciberseguridad 2024',
          excerpt: 'Plataforma unificada para NPF, NSCDC y FFS de Nigeria — despacho CAD para 36 mandos estatales, coordinación NEMA/NiMet, Lagos Eko Safe City 2,000+ cámaras y cumplimiento NDPA 2023/NDPC.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-malaysia',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Malasia: PDRM, JBPM, NADMA/DID, PDPA 2010 y Ciberseguridad/NACSA',
          excerpt: 'Plataforma unificada para PDRM, JBPM y SAMM de Malasia — despacho CAD para 14 contingentes y coordinación de inundaciones NADMA/DID, gestión Safe City conforme a PDPA 2010 y cumplimiento NACSA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-vietnam',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Vietnam: MPS/Bộ Công an, PCCC, Nghị định 13/2023 y Luật An ninh mạng',
          excerpt: 'Plataforma unificada para el MPS y Công an de Vietnam — despacho CAD para 63 Công an provinciales y coordinación VNMHA/NCHMF, gestión de cámaras conforme al Decreto 13/2023 y cumplimiento con Luật An ninh mạng.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-philippines',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Filipinas: PNP, BFP/PCG, NDRRMC/PAGASA, RA 10173 y DICT/Ciberseguridad',
          excerpt: 'Plataforma unificada para PNP, BFP y PCG de Filipinas — despacho CAD para 17 regiones y coordinación NDRRMC/PAGASA, gestión de cámaras conforme a RA 10173/NPC y cumplimiento DICT con PhilGEPS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-indonesia',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Indonesia: Polri, BNPB/InaTEWS, UU PDP y BSSN/Ciberseguridad',
          excerpt: 'Plataforma unificada para Polri, BNPB y PSC 119 de Indonesia — despacho CAD para 34 Polda y gestión de desastres del Anillo de Fuego, gestión de cámaras conforme a UU PDP y cumplimiento BSSN con LKPP/e-Katalog.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-thailand',
          title: 'Software de Seguridad Pública para Tailandia: Royal Thai Police, DDPM/ERAWAN, PDPA y NCSA/Ciberseguridad',
          excerpt: 'Plataforma unificada para la Royal Thai Police, DDPM y NIEMS/ERAWAN — despacho CAD para 77 provincias, gestión inundaciones Chao Phraya, 64K+ cámaras CCTV conforme a PDPA y cumplimiento NCSA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-romania',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Rumanía: Poliția Română, ISU/SMURD, TETRA/ROIIS, RGPD/ANSPDCP y DNSC/NIS2',
          excerpt: 'Plataforma unificada para la Poliția Română, ISU/SMURD y SAJ — despacho CAD con TETRA/ROIIS y DIU en 41 condados, gestión de cámaras conforme a RGPD/ANSPDCP y cumplimiento DNSC/NIS2 con fondos PNRR.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-hungary',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Hungría: Rendőrség, VIRTAL TETRA, BM OKF/Katasztrófavédelem, RGPD/NAIH y NIS2/SZTFH',
          excerpt: 'Plataforma unificada para la Rendőrség húngara y el BM OKF — despacho CAD con VIRTAL TETRA y 19 condados, gestión de cámaras y ANPR conforme a RGPD/NAIH, y cumplimiento NIS2/SZTFH con procurement EKR/Kbt.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-israel',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Israel: Policía de Israel, MDA, TETRA, Ley de Privacidad/תיקון 13 y INCD',
          excerpt: 'Plataforma unificada para la Policía de Israel, MDA y bomberos — despacho CAD con TETRA digital y gestión MCEI, conforme a Ley de Privacidad/תיקון 13/PPA y estándares INCD/ISA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-greece',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Grecia: ΕΛΑΣ, Πυροσβεστικό Σώμα, ΕΚΑΒ, ΕΣΑΚΤ TETRA, RGPD/ΑΠΔΠΧ y NIS2/ΕΨΑΠΑ',
          excerpt: 'Plataforma unificada para la Policía Helénica, bomberos, ΕΚΑΒ y Guardia Costera — despacho CAD con ΕΣΑΚΤ TETRA, gestión de incendios forestales con Copernicus, conforme a RGPD/ΑΠΔΠΧ y NIS2/ΕΨΑΠΑ.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-czech-republic',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para la República Checa: Policie ČR, PEGAS TETRA, IZS, RGPD/ÚOOÚ y NÚKIB/NIS2',
          excerpt: 'Plataforma unificada para la Policie ČR y el IZS checo — despacho CAD integrado con PEGAS TETRA y 14 Krajská operační střediska, gestión de cámaras conforme a RGPD/ÚOOÚ, y cumplimiento NÚKIB/NIS2 con procurement NEN.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-switzerland',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Suiza: Kantonspolizei, POLYCOM TETRA, 26 Cantones, nLPD/PFPDT y IKT-Minimalstandard',
          excerpt: 'Plataforma unificada para la Kantonspolizei suiza y los 26 cantones — despacho CAD integrado con POLYCOM TETRA, gestión de cámaras y ANPR conforme a nLPD/revDSG, y cumplimiento IKT-Minimalstandard/ISG con procurement SIMAP/LCPub.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-austria',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Austria: Bundespolizei, BOS-Funk/Tetron TETRA, 9 Landespolizeidirektionen, DSGVO/DSB y NIS2/NISG',
          excerpt: 'Plataforma unificada para la Bundespolizei austriaca y las 9 Landespolizeidirektionen — despacho CAD integrado con BOS-Funk TETRA/Tetron, gestión de cámaras y ANPR conforme a DSGVO/DSB, y cumplimiento NIS2/NISG con procurement BBG/BVergG.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-portugal',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Portugal: PSP/GNR Modelo Dual, INEM/CODU 112, SIRESP TETRA y ANEPC/SIOPS',
          excerpt: 'Plataforma unificada para la PSP y la GNR de Portugal, los CODU del INEM y la ANEPC/SIOPS — despacho CAD dual con SIRESP TETRA, videovigilância/ANPR conforme a RGPD/CNPD y cumplimiento NIS2/CNCS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-finland',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Finlandia: Poliisi 11 Distritos, Hätäkeskuslaitos 112, VIRVE TETRA, Pelastustoimi y Tietosuojalaki',
          excerpt: 'Plataforma unificada para la Poliisi, los 6 centros hätäkeskus del Hätäkeskuslaitos y el Pelastustoimi — despacho CAD 112 con VIRVE TETRA/2.0, cámaras/ANPR conforme a Tietosuojalaki y cumplimiento NIS2/Kyberturvallisuuskeskus.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-denmark',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Dinamarca: Politiet 12 Distritos, SINE TETRA, Alarmcentralen, Beredskabsstyrelsen y Datatilsynet',
          excerpt: 'Plataforma unificada para los 12 distritos de la Politiet danesa, las Alarmcentraler y el Beredskabsstyrelsen — despacho CAD con red SINE TETRA, cámaras/ANPR conforme a Databeskyttelsesloven y cumplimiento NIS2/CFCS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-norway',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Noruega: Politiet 12 Distritos, Nødnett TETRA, AMK/110, DSB/NSM y Datatilsynet',
          excerpt: 'Plataforma unificada para los 12 distritos de la Politiet, centros AMK/110/112 y el DSB — despacho CAD integrado con Nødnett TETRA, cámaras/ANPR conforme a personopplysningsloven y cumplimiento NIS2/NSM.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-belgium',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Bélgica: Policía Federal, 188 Zones de Police, ASTRID 112, Camerawet y CCB/NIS2',
          excerpt: 'Plataforma unificada para la Policía Federal belga, 188 zonas de policía local y centros COS/OHC — despacho CAD 112/101, ANPR y videovigilancia conforme a la Camerawet, y cumplimiento RGPD/GBA y NIS2/CCB.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-uae',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para los EAU: Dubai Police IPOC, Safe City 50K+ Cámaras, PDPL y NESA',
          excerpt: 'Plataforma unificada para la Policía de Dubai, la Policía de Abu Dhabi y los proyectos Safe City de los EAU — despacho CAD IPOC-integrado, 50,000+ cámaras con IA y cumplimiento PDPL/NESA.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-sweden',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Suecia: Polisen, SOS Alarm 112, MSB, RAKEL, RGPD y NIS2',
          excerpt: 'Plataforma unificada para Polisen, SOS Alarm y los räddningstjänst suecos — despacho CAD 112 compatible con ZENIT, analítica de cámaras RGPD/IMY y cumplimiento NIS2.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-south-korea',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Corea del Sur: KNP, 112 Unificado, Smart Safety City, PIPA y CSAP',
          excerpt: 'Plataforma unificada para la KNP, el NFS y los Centros de Control Integrado de Corea del Sur — despacho CAD 112 unificado, 60,000+ CCTV con analítica IA y cumplimiento PIPA/CSAP.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-japan',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Japón: NPA, MPD, J-Alert, APPI y Society 5.0',
          excerpt: 'Plataforma unificada para la NPA, el MPD y las 47 policías prefecturales de Japón — despacho CAD 110/119, integración J-Alert, gestión de cámaras con IA y cumplimiento APPI/ISMAP.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-singapore',
          category: 'Guía de Mercado',
          title: 'Software de Seguridad Pública para Singapur: SPF, SCDF, Smart Nation y PDPA',
          excerpt: 'Plataforma unificada para la Singapore Police Force, SCDF y el ecosistema Smart Nation — despacho CAD 999/995, gestión de 90,000+ cámaras con IA y cumplimiento PDPA/CSA.',
          readTime: '7 min',
          isNew: true,
        },
      ]
    : [
        {
          href: '/resources/end-of-siloed-response',
          category: 'Industry Brief',
          title: 'The End of Siloed Response',
          excerpt: 'Why public safety agencies are still operating fragmented systems — and how unified coordination cuts response time by 42%. Download the Q2 2026 industry brief.',
          readTime: '15 min',
          isNew: true,
        },
        {
          href: '/resources/rtcc-setup-guide',
          category: 'Guide',
          title: 'Real-Time Crime Center (RTCC) Setup Guide',
          excerpt: 'Step-by-step guide to planning, building, and operating an RTCC: infrastructure, software, camera integration, training, and key metrics.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/ai-in-public-safety',
          category: 'Guide',
          title: 'AI in Public Safety: A Guide for Cities',
          excerpt: 'How AI is transforming emergency response, dispatch, and video surveillance. Real use cases, benefits, limitations, and what to look for in a platform.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/ng911-software',
          category: 'Reference Guide',
          title: 'NG911 Software: How Next Generation 911 Systems Work',
          excerpt: 'NG911 upgrades legacy 9-1-1 with IP network, text-to-911, video, and real-time data to CAD. ESInet/i3 architecture, CAD integration, and US deployment status explained.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-cad-dispatch-software',
          category: 'Reference Guide',
          title: 'What Is CAD Dispatch Software?',
          excerpt: 'CAD dispatch software manages emergency call intake, incident classification, and unit dispatch. How it works step by step and what to look for in a modern system.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/video-management-public-safety-guide',
          category: 'Reference Guide',
          title: 'Video Management for Public Safety: VMS Guide',
          excerpt: 'Complete guide to VMS platforms for municipal command centers — multi-vendor camera integration, CAD and GIS connection, AI analytics, and expansion with private cameras.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-video-management-software',
          category: 'Reference Guide',
          title: 'What Is Video Management Software (VMS)?',
          excerpt: 'VMS software aggregates cameras from any manufacturer, adds AI analytics, and integrates with CAD dispatch and GIS. Complete guide for public safety agencies.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-situational-awareness-software',
          category: 'Reference Guide',
          title: 'What Is Situational Awareness Software?',
          excerpt: 'Situational awareness software aggregates cameras, sensors, dispatch, and GIS into a unified operational map. How command centers use it to coordinate response faster.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-gunshot-detection-software',
          category: 'Reference Guide',
          title: 'What Is Gunshot Detection Software?',
          excerpt: 'Gunshot detection systems use acoustic sensors to detect gunfire, triangulate its location, and alert command centers in seconds. How it works and how it integrates.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-command-center',
          category: 'Reference Guide',
          title: 'What Is a Command Center? C1–C5 Guide',
          excerpt: 'A command center (C2/C5) coordinates video surveillance, dispatch, GIS, and field response. C1 through C5 classification, technologies, and evaluation criteria.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-real-time-crime-center',
          category: 'Reference Guide',
          title: 'What Is a Real-Time Crime Center (RTCC)?',
          excerpt: 'An RTCC integrates live video surveillance, AI analytics, LPR, and dispatch into a single command environment. How it works and what technologies it requires.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/rtcc-software',
          category: 'Buyer\'s Guide',
          title: 'Best RTCC Software: Vendors Compared',
          excerpt: 'What RTCC software is and how the main vendors (Axon/Fusus, Genetec, Octave (Hexagon), Mark43, Milestone, Motorola, Verkada) compare against Kabat One\'s unified real-time crime center platform.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/genetec-alternatives',
          category: 'Buyer\'s Guide',
          title: 'Best Genetec Alternatives for Public Safety',
          excerpt: 'The real Genetec Security Center alternatives — Kabat One, Milestone, Avigilon, Verkada, Axon/Fusus, Motorola — compared, and when a unified platform beats a VMS.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/milestone-alternatives',
          category: 'Buyer\'s Guide',
          title: 'Best Milestone XProtect Alternatives',
          excerpt: 'The best Milestone XProtect alternatives for public safety — Kabat One, Genetec, Avigilon, Verkada, Axon/Fusus and Motorola compared — and when a unified platform beats a pure VMS.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/best-ai-video-analytics-software',
          category: 'Buyer\'s Guide',
          title: 'Best AI Video Analytics Software',
          excerpt: 'The best AI video analytics software for public safety — Kabat One, BriefCam, Avigilon, Genetec, Verkada and Axon/Fusus compared — accuracy, false positives, and when analytics must become dispatch.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/best-ng911-software',
          category: 'Buyer\'s Guide',
          title: 'Best NG911 Software',
          excerpt: 'The best NG911 software for emergency call centers — Kabat One, Carbyne, Motorola VESTA, Intrado/Comtech, RapidSOS and Prepared 911 compared — i3/ESInet, multimedia intake, and when the call must become dispatch.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-emergency-management-software',
          category: 'Reference Guide',
          title: 'What Is Emergency Management Software?',
          excerpt: 'Emergency management software coordinates the full incident lifecycle: detection, dispatch, field coordination, and resolution. Modules, benefits, and evaluation criteria.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-psap',
          category: 'Reference Guide',
          title: 'What Is a PSAP?',
          excerpt: 'A PSAP (Public Safety Answering Point) is where 911 calls are received and emergency units dispatched. Technology stack, NG911 evolution, and evaluation criteria.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-emergency-dispatch-software',
          category: 'Reference Guide',
          title: 'What Is Emergency Dispatch Software?',
          excerpt: 'Emergency dispatch software manages 911 call intake, incident classification, and response unit assignment. How it works, difference from CAD, NG911, and evaluation criteria.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-lpr-license-plate-recognition',
          category: 'Reference Guide',
          title: 'What Is LPR / ALPR?',
          excerpt: 'License Plate Recognition (LPR/ALPR) captures vehicle plates and cross-references them against alert databases in real time. How it works, fixed vs mobile, accuracy, and public safety use cases.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/cctv-video-analytics',
          category: 'Reference Guide',
          title: 'What Is Video Analytics?',
          excerpt: 'Video analytics uses AI to detect intrusions, LPR events, crowds, gunshots, and anomalies in surveillance cameras without continuous human monitoring. Edge vs server, accuracy, and command center integration.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-sensor-fusion',
          category: 'Reference Guide',
          title: 'What Is Sensor Fusion?',
          excerpt: 'Sensor fusion combines video, acoustic, LPR, IoT, GPS, and citizen signals into a single real-time intelligence layer for command centers. How it works and why it outperforms isolated sensors.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-incident-management-software',
          category: 'Reference Guide',
          title: 'What Is Incident Management Software?',
          excerpt: 'Incident management software tracks, coordinates, and resolves emergencies in real time — connecting dispatch, field units, video, and command. How it works and what to look for.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/c5-command-centers-mexico-2026',
          category: 'Mexico Guide',
          title: 'C5 Command Centers in Mexico: 2026 Technology Guide',
          excerpt: 'What a C5 is, how it is structured, the complete technology stack, and how unified platforms improve response times in Mexican municipalities and states.',
          readTime: '11 min',
          isNew: true,
        },
        {
          href: '/resources/what-is-a-public-safety-platform',
          category: 'Reference Guide',
          title: 'What Is a Public Safety Platform?',
          excerpt: 'A public safety platform unifies CAD dispatch, video management, GIS, and field operations into a single operational interface. Definition and core components.',
          readTime: '8 min',
          isNew: false,
        },
        {
          href: '/resources/psim-vs-unified-platform',
          category: 'Comparison',
          title: 'PSIM vs Unified Platform — What\'s the Difference?',
          excerpt: 'PSIM integrates alarms from siloed systems. Unified platforms replace silos entirely. Compare architectures, costs, and real-world outcomes.',
          readTime: '6 min',
          isNew: false,
        },
        {
          href: '/resources/psim-alternatives',
          category: 'Buyer\'s Guide',
          title: 'Best PSIM Alternatives for Smart Cities',
          excerpt: 'The real alternatives to a traditional PSIM — Kabat One, Genetec, CNL IPSecurityCenter, Octave (Hexagon), Advancis, Motorola — compared, and when a unified platform beats a correlation layer.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/how-c5-command-centers-work',
          category: 'Deep Dive',
          title: 'How C5 Command Centers Work',
          excerpt: 'C5 command centers coordinate emergency response, video surveillance, and traffic across Mexican cities. Architecture, technology stack, and operational model.',
          readTime: '7 min',
          isNew: false,
        },
        {
          href: '/resources/que-es-un-c5',
          category: 'Guide',
          title: 'What Is a C5 Command Center? Command, Control & Surveillance',
          excerpt: 'A C5 is a Command, Control, Computing, Communications, and Citizen Contact center for public safety. How C5 centers work in Mexico and Latin America.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/smart-city-platform-guide',
          category: 'Guide',
          title: 'Smart City Platform Guide',
          excerpt: 'A smart city platform connects IoT sensors, video, traffic systems, and emergency services into one operational view. How to select and deploy the right platform.',
          readTime: '9 min',
          isNew: false,
        },
        {
          href: '/resources/public-safety-software-municipalities-mexico',
          category: 'Guide',
          title: 'Public Safety Software for Municipalities in Mexico',
          excerpt: 'Mexican municipalities need software that integrates C5 operations, video surveillance, CAD dispatch, and traffic management. Selection guide with key criteria.',
          readTime: '7 min',
          isNew: false,
        },
        {
          href: '/resources/911-call-center-software-guide',
          category: 'Guide',
          title: '911 Call Center Software Guide',
          excerpt: 'Complete guide to 911 call center software — call intake, CAD integration, NG911 compliance, and AI-assisted dispatch. How modern PSAPs select and deploy emergency technology.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/best-public-safety-software',
          category: 'Comparison',
          title: 'Best Public Safety Software Platforms in 2026',
          excerpt: 'Comprehensive comparison of the best public safety software platforms for municipalities and government agencies — CAD dispatch, video management, GIS, and unified command center solutions.',
          readTime: '9 min',
          isNew: true,
        },
        {
          href: '/resources/build-rtcc-implementation-guide',
          category: 'Guide',
          title: 'How to Build a Real-Time Crime Center',
          excerpt: 'Step-by-step implementation guide for building an RTCC — technology requirements, camera network design, data integration, staffing, and operational best practices.',
          readTime: '10 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-honduras',
          category: 'Guide',
          title: 'Public Safety Software for Honduras',
          excerpt: "Public safety technology for Honduran municipalities — HNP/PMOP/FUSINA coordination, SNE 911 integration, COPECO disaster response, Puerto Cortes port security, and Decree 148.5 procurement.",
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-nicaragua',
          category: 'Guide',
          title: 'Public Safety Software for Nicaragua',
          excerpt: "Public safety technology for Nicaraguan municipalities — National Police/Army coordination, 118/115/128 dispatch integration, SINAPRED/INETER disaster response (19 active volcanoes), Puerto Corinto port security, and Law 323 procurement.",
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-el-salvador',
          category: 'Guide',
          title: 'Public Safety Software for El Salvador',
          excerpt: "Public safety technology for Salvadoran municipalities — PNC/FAES coordination under the State of Exception, 911/COEN integration, DGPC/SNET volcanic and seismic alerts, Puerto Acajutla/SAL airport security, and LACAP procurement.",
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-costa-rica',
          category: 'Guide',
          title: 'Public Safety Software for Costa Rica',
          excerpt: "Public safety technology for Costa Rican municipalities — Fuerza Publica/OIJ coordination, 9-1-1/CNE integration, OVSICORI/RSN volcanic and seismic alerts, SJO airport and Puerto Limon port security, and Law 9986 SICOP procurement.",
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-ecuador',
          category: 'Guide',
          title: 'Public Safety Software for Ecuador',
          excerpt: 'Public safety technology for Ecuadorian municipalities — ECU-911 integration, Quito/Guayaquil metro coordination, anti-narcotics port and airport LPR, police-military joint operations, and SERCOP-compliant procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-panama',
          category: 'Guide',
          title: 'Public Safety Software for Panama',
          excerpt: 'Public safety technology for Panamanian institutions — Canal Zone ACP security, SENAFRONT Darien border operations, Tocumen Airport, National Police coordination, and PanamaCompra-compliant procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-dominican-republic',
          category: 'Guide',
          title: 'Public Safety Software for the Dominican Republic',
          excerpt: 'Public safety technology for Dominican institutions — National Police ~37K officers, 911 System integration, CESFRONT Haiti border operations, CESTUR tourism security, and Ley 340-06 procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-trinidad-and-tobago',
          category: 'Guide',
          title: 'Public Safety Software for Trinidad and Tobago',
          excerpt: 'Public safety technology for Trinidad and Tobago municipalities and corporations — TTPS ~7K officers, TTDF Coast Guard maritime operations, Atlantic LNG energy security, and cross-island coordination.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-jamaica',
          category: 'Guide',
          title: 'Public Safety Software for Jamaica',
          excerpt: 'Public safety technology for Jamaican parishes and municipalities — JCF ~12K officers, JDF ZOSO joint operations, ODPEM hurricane response, Port of Kingston 3.2M TEU hub, and Caribbean tourism security.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-puerto-rico',
          category: 'Guide',
          title: 'Public Safety Software for Puerto Rico',
          excerpt: 'Public safety technology for Puerto Rico’s 78 municipalities — approximately 12,000 NPPR officers, 10 911 PSAPs, hurricane-resilient operations, and FEMA/CDBG-DR funding.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-barbados',
          category: 'Guide',
          title: 'Public Safety Software for Barbados',
          excerpt: 'Public safety technology for Barbados 11 parishes — RBPF ~1,500 officers, BDF Coast Guard, tourism security for 1.5M+ visitors, RSS regional hub, and island-wide VMS coverage.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-guyana',
          category: 'Guide',
          title: 'Public Safety Software for Guyana',
          excerpt: "Public safety technology for Guyana 10 regions — GPF ~4,500 officers, GDF border security, ExxonMobil Stabroek oil boom protection, Safe City Georgetown, and Venezuela Essequibo dispute.",
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-bahamas',
          category: 'Guide',
          title: 'Public Safety Software for The Bahamas',
          excerpt: 'Public safety technology for The Bahamas 700+ island archipelago — RBPF ~3,500 officers, RBDF maritime fleet, OPBAT joint operations, 3.5M+ cruise passengers, and inter-island dispatch.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-guatemala',
          category: 'Guide',
          title: 'Public Safety Software for Guatemala',
          excerpt: 'Public safety technology for Guatemalan municipalities and departments — PNC/Ejército coordination, CCS Guatemala City integration, CONRED disaster response, and GUATECOMPRAS-compliant procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-argentina',
          category: 'Guide',
          title: 'Public Safety Software for Argentina',
          excerpt: 'Public safety technology for Argentine provinces and municipalities — Buenos Aires CMU integration, unified 911/101/107 dispatch, PFA/provincial coordination, and GIS on one platform.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-brazil',
          category: 'Guide',
          title: 'Public Safety Software for Brazil',
          excerpt: 'Unified public safety platform for Brazilian states and CIOPS centers — video, 190/192/193 dispatch, GIS, and incident management across 214 million citizens.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-chile',
          category: 'Guide',
          title: 'Public Safety Software for Chile',
          excerpt: 'Public safety technology for Chilean municipalities — unified dispatch (133/131/132), FNDR CCTV integration, Carabineros coordination, and GIS on one platform.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-colombia',
          category: 'Guide',
          title: 'Public Safety Software for Colombia',
          excerpt: 'Public safety technology for Colombian cities and municipalities — C5 command centers, unified dispatch, video surveillance, and GIS for modern security operations.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-peru',
          category: 'Guide',
          title: 'Public Safety Software for Peru',
          excerpt: 'Public safety technology for Peruvian cities and municipalities — C5 command centers, unified dispatch, video surveillance, and GIS for modern security operations.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-venezuela',
          category: 'Guide',
          title: 'Public Safety Software for Venezuela',
          excerpt: 'Public safety technology for Venezuelan institutions — PNB ~100K officers, CICPC/GNB/FANB interagency coordination, PDVSA Lake Maracaibo infrastructure protection, and Puerto Cabello port security.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-bolivia',
          category: 'Guide',
          title: 'Public Safety Software for Bolivia',
          excerpt: 'Public safety technology for Bolivia 9 departments — Policia Boliviana ~40K officers, FELCN drug control in Chapare/Yungas, YLB lithium security at Salar de Uyuni, and NB-SABS/SICOES procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-uruguay',
          category: 'Guide',
          title: 'Public Safety Software for Uruguay',
          excerpt: 'Public safety technology for Uruguay 19 departments — Policia Nacional ~17K officers, unified 911 system, smart city Montevideo, Port of Montevideo, Carrasco Airport, and AGESIC/TOCAF procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-paraguay',
          category: 'Guide',
          title: 'Public Safety Software for Paraguay',
          excerpt: 'Public safety technology for Paraguay 17 departments — Policia Nacional ~25K officers, SENAD narco-trafficking control, Ciudad del Este free trade zone, river border control, and DNCP procurement.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-suriname',
          category: 'Guide',
          title: 'Public Safety Software for Suriname',
          excerpt: 'Public safety technology for Suriname 10 districts — KPS ~2,500 officers, Port Paramaribo cocaine corridor control, Staatsolie oil infrastructure, river border control with Brazil and Guyana.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-small-cities',
          category: 'Guide',
          title: 'Public Safety Software for Small Cities & Municipalities',
          excerpt: 'Affordable, scalable public safety platforms designed for small cities — unified video, dispatch, and GIS without enterprise price tags.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/video-analytics-use-cases',
          category: 'Guide',
          title: 'Video Analytics Use Cases for Public Safety Command Centers',
          excerpt: '8 video analytics use cases for command centers: perimeter intrusion, LPR, crowd counting, behavioral anomalies, forensic search, and CAD dispatch integration.',
          readTime: '8 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-united-states',
          category: 'Market Guide',
          title: 'Public Safety Software for US Cities and Agencies',
          excerpt: 'Unified platform for US PSAPs, law enforcement, and command centers — 911 call handling and CAD dispatch, RTCC video analytics, and multi-agency GIS coordination under NIMS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-canada',
          category: 'Market Guide',
          title: 'Public Safety Software for Canada',
          excerpt: 'Platform for Canadian PSAPs, RCMP, provincial, and municipal police — NG911/CRTC-compatible CAD dispatch, video analytics for RTCCs, and bilingual EN/FR interface.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-middle-east',
          category: 'Market Guide',
          title: 'Public Safety Software for the Middle East',
          excerpt: 'Unified platform for Smart City and Safe City projects in UAE, Saudi Arabia, and Qatar — large-scale CCTV integration, AI analytics for mass events including Hajj.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-united-kingdom',
          category: 'Market Guide',
          title: 'Public Safety Software for the United Kingdom',
          excerpt: 'Unified platform for UK police forces, 999 control rooms, and Safe City programmes — CAD dispatch with NG999 support, CCTV with AI analytics, and UK GDPR compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-australia',
          category: 'Market Guide',
          title: 'Public Safety Software for Australia',
          excerpt: 'Platform for Australian state police forces, Triple Zero ECCs, and natural disaster management — CAD dispatch with NGEC support, AI video analytics, and ACSC ISM compliance.',
          readTime: '6 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-india',
          category: 'Market Guide',
          title: 'Public Safety Software for India: Smart Cities, ICCC & 112 Emergency',
          excerpt: 'Unified platform for India\'s 100+ Smart City ICCCs and Safe City projects — 112 dispatch, AI video analytics, GIS situational awareness, and on-premises data localisation.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-germany',
          category: 'Market Guide',
          title: 'Public Safety Software for Germany: Leitstellen, BOS Digital & DSGVO',
          excerpt: 'Unified platform for German Integrated Leitstellen and police forces — 110/112 CAD dispatch with BOS Digital TETRA support, AI video analytics, and BSI IT-Grundschutz compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-france',
          category: 'Market Guide',
          title: 'Public Safety Software for France: Police Nationale, Gendarmerie & RGPD',
          excerpt: 'Unified platform for Police Nationale, Gendarmerie, and French CSU centres — 15/17/18 CAD dispatch with NexSIS support, AI Vidéoprotection analytics, and RGPD/CNIL compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-italy',
          category: 'Market Guide',
          title: 'Public Safety Software for Italy: Polizia, Carabinieri, NUE 112 & GDPR',
          excerpt: 'Unified platform for Polizia di Stato, Carabinieri, and Polizia Locale — CAD dispatch with NUE 112/SOREU support, AI CCTV analytics compliant with Garante Privacy, and ACN cybersecurity requirements.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-spain',
          category: 'Market Guide',
          title: 'Public Safety Software for Spain: CNP, Guardia Civil, Mossos & ENS',
          excerpt: "Unified platform for CNP, Guardia Civil, Mossos d\'Esquadra, and Policías Locales — 112/SUE CAD dispatch, AI video surveillance with AEPD compliance, and HIGH-category ENS/CCN-STIC certification.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-netherlands',
          category: 'Market Guide',
          title: 'Public Safety Software for the Netherlands: Politie, Meldkamer NL, C2000 & AVG',
          excerpt: 'Unified platform for Dutch Politie, Brandweer, and Meldkamers — CAD dispatch compatible with GMK/CAD 2.0, AI cameratoezicht analytics, and AVG/WPG/BIO compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-saudi-arabia',
          category: 'Market Guide',
          title: 'Public Safety Software for Saudi Arabia: MOI, Unified 911, NEOM, Hajj, PDPL & NCA',
          excerpt: "Unified platform for Saudi MOI, 911 system, and Vision 2030 megaprojects — multi-agency 911 CAD dispatch, 2.5M Hajj crowd management, and PDPL/NCA ECC compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-poland',
          category: 'Market Guide',
          title: 'Public Safety Software for Poland: Policja, 112/CPR, PSP, RODO & KSC',
          excerpt: "Unified platform for Policja, 16 CPR dispatch centres, PSP fire brigades, and municipal CCTV networks — multi-agency CAD, RODO/UODO compliance, and KSC/NIS2 cybersecurity.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-turkey',
          category: 'Market Guide',
          title: 'Public Safety Software for Türkiye: EGM/Jandarma, AFAD 112, MOBESE/KGYS, KVKK & BTK/USOM',
          excerpt: "Unified platform for Turkish EGM and Jandarma, 81 AFAD 112 centres, and municipal MOBESE networks — integrated CAD dispatch with seismic/AFAD coordination, KVKK-compliant MOBESE and ANPR management, and BTK/USOM cybersecurity compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-mexico',
          category: 'Market Guide',
          title: 'Public Safety Software for Mexico: SSPC/Guardia Nacional, SINAPROC/CENAPRED & 911 System',
          excerpt: 'Unified platform for Mexico SSPC and GN — CAD across 31 states and CDMX via 911 System, C5/C4 command centres, SINAPROC multi-hazard, SEMAR/SEDENA, PLATAFORMA MEXICO, LFPDPPP/INAI, and LAASSP/CompraNet procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-ethiopia',
          category: 'Market Guide',
          title: 'Public Safety Software for Ethiopia: EFPC/NDRMC, Addis Ababa Safe City & INSA/Proc. 1321/2024',
          excerpt: 'Unified platform for Ethiopia EFPC and NDRMC — CAD across 12 regional states, Addis Ababa Safe City/LRT, 6-country borders, IGAD/CEWARN, GERD/Ethiopian Airlines security, INSA/Proc. 1321/2024, and PPAA procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-algeria',
          category: 'Market Guide',
          title: 'Public Safety Software for Algeria: DGSN/Gendarmerie Nationale, DGPC, SONATRACH & Law 18-07/ANPDP',
          excerpt: 'Unified platform for Algeria DGSN and DGPC — CAD dispatch across 58 wilayas, Algiers Safe City, SONATRACH security (Hassi Messaoud/In Amenas/Arzew LNG), Sahel borders 6,343 km, Law 18-07/ANPDP/CERT-DZ, and Decree 15-247 procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-iraq',
          category: 'Market Guide',
          title: 'Public Safety Software for Iraq: IFP/CTS, KRSC/Peshmerga, NOC & Oil Infrastructure Security',
          excerpt: 'Unified platform for Iraq IFP and MOI — CAD dispatch across 18 governorates, Baghdad Safe City/NOC, KRSC/Asayish Kurdistan, Rumaila/West Qurna/Kirkuk oilfield security, Umm Qasr Port/ABOT, CMC/NITA-Iraq compliance, and Mosul/Nineveh reconstruction.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-jordan',
          category: 'Market Guide',
          title: 'Public Safety Software for Jordan: PSD/CDD, NCSCM, Law 24/2023/NITC & Economic Modernisation Vision 2033',
          excerpt: 'Unified platform for Jordan PSD and CDD — integrated CAD dispatch across 12 governorates, Amman Safe City/GAM, Aqaba Port/ASEZA security, King Hussein/Sheikh Hussein/Jaber border crossings, Law 24/2023/NITC/CERT.jo compliance, and Regulation 32/1994 procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-oman',
          category: 'Market Guide',
          title: 'Public Safety Software for Oman: ROP/CDAA, NEMC, Royal Decree 6/2022/ITA & Vision 2040',
          excerpt: 'Unified platform for Royal Oman Police (ROP) and CDAA — integrated CAD dispatch across 11 governorates, Muscat ISOC, Port of Salalah/Duqm/Sohar security, PDO/OQ infrastructure, Royal Decree 6/2022/ITA/OCERT compliance, and Royal Decree 36/2008 procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-kuwait',
          category: 'Market Guide',
          title: 'Public Safety Software for Kuwait: MOI/KNP, DGFD, Law 22/2023/CITRA & Vision 2035',
          excerpt: 'Unified platform for Kuwait MOI, KNP, and DGFD — CAD dispatch for 6 security districts, Kuwait Safe City/KSCP 70K+ cameras, Mina Al-Ahmadi/JKIA port security, Law 22/2023/CITRA compliance, and Vision 2035 New Kuwait.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-qatar',
          category: 'Market Guide',
          title: 'Public Safety Software for Qatar: MOI/Qatar Police, QFRS/QAWS, PDPL 2016/NCSA & National Vision 2030',
          excerpt: 'Unified platform for Qatar MOI, Police, and QFRS — integrated CAD dispatch with NCC and QAWS/HMC emergency coordination, Doha Safe City/FIFA 2022 legacy 30K+ cameras, PDPL 2016/NCSA, Q-CERT compliance, and Etimad/Law 24/2015 procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-morocco',
          category: 'Market Guide',
          title: 'Public Safety Software for Morocco: DGSN/Royal Gendarmerie, DGPC, Law 09-08/CNDP & Cybersecurity Law 05-20',
          excerpt: 'Unified platform for Moroccan DGSN, Royal Gendarmerie and DGPC — CAD dispatch for 12 regions, Casablanca Safe City 15K+ cameras, FIFA 2030 World Cup security, Law 09-08/CNDP, and DGSSI/maCERT.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-egypt',
          category: 'Market Guide',
          title: 'Public Safety Software for Egypt: MOI/Egyptian Police, CPS, PDPL 2020/PDPC & Cybersecurity Law 2018',
          excerpt: 'Unified platform for Egyptian MOI and Police — CAD dispatch for 27 governorates, Cairo Safe City 100K+ cameras, NAC IOC, PDPL 2020/PDPC compliance, NCSA/EG-CERT, and Law 182/2018 procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-bangladesh',
          category: 'Market Guide',
          title: 'Public Safety Software for Bangladesh: Bangladesh Police/DMP, FSCD, DDM/BMD, Digital Security Act 2018 & e-GP',
          excerpt: 'Unified platform for Bangladesh Police and FSCD — CAD dispatch for 64 districts, CPP 55,000+ volunteers/2,000+ cyclone shelters, Dhaka Safe City, Digital Security Act 2018 compliance, and e-GP/PPA 2006.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-pakistan',
          category: 'Market Guide',
          title: 'Public Safety Software for Pakistan: Provincial Police, Rescue 1122, NDMA, PDPA 2023 & PECA/PTA',
          excerpt: 'Unified platform for Pakistan provincial police and Rescue 1122 — CAD dispatch for 4 provinces, Lahore PSCA 8,000+ cameras, Islamabad ISC 1,900+, PDPA 2023/NCPDP compliance, and PPRA 2004.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-south-africa',
          category: 'Market Guide',
          title: 'Public Safety Software for South Africa: SAPS, NDMC/SAWS, POPIA/Information Regulator & Cybercrimes Act 2020',
          excerpt: 'Unified platform for South African SAPS, Metro Police and NDMC — CAD dispatch for 9 provinces, Johannesburg 5,000+ and Cape Town 3,000+ cameras, POPIA/Information Regulator compliance, and CSD/PFMA procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-kenya',
          category: 'Market Guide',
          title: 'Public Safety Software for Kenya: NPS, KFRS/NDOC, DPA 2019/ODPC & Cybercrimes Act 2018',
          excerpt: 'Unified platform for Kenyan NPS, KFRS and NYS — integrated CAD dispatch for 47 county commands, Nairobi Safe City 1,800+ cameras, NDMA/KMD coordination, and DPA 2019/ODPC compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-nigeria',
          category: 'Market Guide',
          title: "Public Safety Software for Nigeria: NPF, NSCDC/NEMA, NDPA 2023 & Cybersecurity Act 2024",
          excerpt: 'Unified platform for Nigerian NPF, NSCDC and FFS — integrated CAD dispatch for 36 state commands, NEMA/NiMet coordination, Lagos Eko Safe City 2,000+ cameras, and NDPA 2023/NDPC compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-malaysia',
          category: 'Market Guide',
          title: 'Public Safety Software for Malaysia: PDRM, JBPM, NADMA/DID, PDPA 2010 & NACSA Cybersecurity',
          excerpt: 'Unified platform for Malaysian PDRM, JBPM and SAMM — integrated CAD dispatch for 14 state contingents and NADMA/DID flood coordination, PDPA 2010/JPDP-compliant camera management, and NACSA compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-vietnam',
          category: 'Market Guide',
          title: 'Public Safety Software for Vietnam: MPS/Bộ Công an, PCCC/Fire, Decree 13/2023 & Cybersecurity Law',
          excerpt: 'Unified platform for Vietnam MPS and Công an — integrated CAD dispatch for 63 provincial police and VNMHA/NCHMF disaster coordination, Decree 13/2023-compliant camera management, and Cybersecurity Law compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-philippines',
          category: 'Market Guide',
          title: 'Public Safety Software for the Philippines: PNP, BFP/PCG, NDRRMC/PAGASA, RA 10173 & DICT Cybersecurity',
          excerpt: 'Unified platform for Philippine PNP, BFP and PCG — integrated CAD dispatch for 17 regions and NDRRMC/PAGASA disaster coordination, RA 10173/NPC-compliant camera management, and DICT compliance with PhilGEPS.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-indonesia',
          category: 'Market Guide',
          title: 'Public Safety Software for Indonesia: Polri, BNPB/InaTEWS, UU PDP & BSSN Cybersecurity',
          excerpt: 'Unified platform for Indonesian Polri, BNPB and PSC 119 — integrated CAD dispatch for 34 Polda and Ring of Fire disaster management, UU PDP-compliant camera management, and BSSN compliance with LKPP/e-Katalog procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-thailand',
          category: 'Market Guide',
          title: 'Public Safety Software for Thailand: Royal Thai Police, DDPM/ERAWAN, PDPA & NCSA Cybersecurity',
          excerpt: 'Unified platform for Royal Thai Police, DDPM and NIEMS/ERAWAN — CAD dispatch for 77 provinces, Chao Phraya flood management, 64K+ CCTV cameras PDPA-compliant, and NCSA compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-romania',
          category: 'Market Guide',
          title: 'Public Safety Software for Romania: Poliția Română, ISU/SMURD, TETRA/ROIIS, GDPR/ANSPDCP & DNSC/NIS2',
          excerpt: 'Unified platform for Romanian Poliția Română, ISU/SMURD and SAJ — CAD dispatch with TETRA/ROIIS and DIU in 41 counties, camera management compliant with GDPR/ANSPDCP and DNSC/NIS2 compliance with PNRR funding.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-hungary',
          category: 'Market Guide',
          title: 'Public Safety Software for Hungary: Rendőrség, VIRTAL TETRA, BM OKF/Katasztrófavédelem, GDPR/NAIH & NIS2/SZTFH',
          excerpt: 'Unified platform for Hungarian Rendőrség and BM OKF — CAD dispatch with VIRTAL TETRA and 19 counties, camera and ANPR management compliant with GDPR/NAIH, and NIS2/SZTFH compliance with EKR/Kbt procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-israel',
          category: 'Market Guide',
          title: 'Public Safety Software for Israel: Israel Police, MDA, TETRA, Privacy Law/Amendment 13 & INCD Cybersecurity',
          excerpt: 'Unified platform for Israel Police, MDA, and fire services — CAD dispatch with digital TETRA and MCEI management, compliant with Privacy Law/Amendment 13/PPA and INCD/ISA standards.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-greece',
          category: 'Market Guide',
          title: 'Public Safety Software for Greece: ΕΛΑΣ, Hellenic Fire Service, EKAB, ΕΣΑΚΤ TETRA, GDPR/ΑΠΔΠΧ & NIS2/ΕΨΑΠΑ',
          excerpt: 'Unified platform for Hellenic Police, fire service, EKAB, and Coast Guard — CAD dispatch with ΕΣΑΚΤ TETRA, Copernicus wildfire management, compliant with GDPR/ΑΠΔΠΧ and NIS2/ΕΨΑΠΑ.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-czech-republic',
          category: 'Market Guide',
          title: 'Public Safety Software for Czech Republic: Policie ČR, PEGAS TETRA, IZS, GDPR/ÚOOÚ & NÚKIB/NIS2',
          excerpt: 'Unified platform for Czech Policie ČR and IZS — integrated CAD dispatch with PEGAS TETRA and 14 Krajská operační střediska, camera management compliant with GDPR/ÚOOÚ, and NÚKIB/NIS2 compliance with NEN procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-switzerland',
          category: 'Market Guide',
          title: 'Public Safety Software for Switzerland: Kantonspolizei, POLYCOM TETRA, 26 Cantons, nFADP/FDPIC & IKT-Minimalstandard',
          excerpt: 'Unified platform for Swiss Kantonspolizei and 26 cantons — integrated CAD dispatch with POLYCOM TETRA, camera and ANPR management compliant with nFADP/revDSG, and IKT-Minimalstandard/ISA compliance with SIMAP/FAPP procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-austria',
          category: 'Market Guide',
          title: 'Public Safety Software for Austria: Bundespolizei, BOS-Funk/Tetron TETRA, 9 Landespolizeidirektionen, DSGVO/DSB & NIS2/NISG',
          excerpt: 'Unified platform for Austrian Bundespolizei and 9 Landespolizeidirektionen — integrated CAD dispatch with BOS-Funk TETRA/Tetron, camera and ANPR management compliant with DSGVO/DSB, and NIS2/NISG compliance with BBG/BVergG procurement.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-portugal',
          category: 'Market Guide',
          title: 'Public Safety Software for Portugal: PSP/GNR Dual Model, INEM/CODU 112, SIRESP TETRA & ANEPC/SIOPS',
          excerpt: "Unified platform for Portugal's PSP and GNR, INEM CODU centres, and ANEPC/SIOPS — dual-force CAD dispatch with SIRESP TETRA, GDPR/CNPD-compliant urban surveillance and ANPR, and NIS2/CNCS compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-finland',
          category: 'Market Guide',
          title: "Public Safety Software for Finland: Poliisi 11 Districts, Hätäkeskuslaitos 112, VIRVE TETRA, Pelastustoimi & Tietosuojalaki",
          excerpt: "Unified platform for Finnish Poliisi, 6 Hätäkeskuslaitos hätäkeskus centres, and Pelastustoimi — integrated 112 CAD dispatch with VIRVE TETRA/VIRVE 2.0, Tietosuojalaki/Tietosuojavaltuutettu-compliant camera management, and NIS2/Kyberturvallisuuskeskus compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-denmark',
          category: 'Market Guide',
          title: 'Public Safety Software for Denmark: Politiet 12 Districts, SINE TETRA, Alarmcentralen, Beredskabsstyrelsen & Datatilsynet',
          excerpt: "Unified platform for Denmark's 12 Politiet districts, Alarmcentraler, and Beredskabsstyrelsen — integrated CAD dispatch with SINE TETRA, Databeskyttelsesloven/Datatilsynet-compliant camera/ANPR management, and NIS2/CFCS compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-norway',
          category: 'Market Guide',
          title: 'Public Safety Software for Norway: Politiet 12 Districts, Nødnett TETRA, AMK/110, DSB/NSM & Datatilsynet',
          excerpt: "Unified platform for Norway's 12 Politiet districts, AMK/110/112 centres, and DSB — integrated CAD dispatch with Nødnett TETRA, Datatilsynet-compliant camera/ANPR management, and NIS2/NSM compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-belgium',
          category: 'Market Guide',
          title: 'Public Safety Software for Belgium: Federal Police, 188 Zones de Police, ASTRID 112, Camerawet & CCB/NIS2',
          excerpt: "Unified platform for Belgian Federal Police, 188 local police zones, and COS/OHC centres — integrated 112/101 CAD dispatch, Camerawet-compliant ANPR and urban surveillance, and GDPR/GBA and NIS2/CCB compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-uae',
          category: 'Market Guide',
          title: 'Public Safety Software for the UAE: Dubai Police IPOC, Safe City 50K+ Cameras, PDPL & NESA',
          excerpt: "Unified platform for Dubai Police, Abu Dhabi Police, and UAE Safe City projects — IPOC-integrated CAD dispatch, 50,000+ AI cameras, and PDPL/NESA compliance with UAE data residency.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-sweden',
          category: 'Market Guide',
          title: 'Public Safety Software for Sweden: Polisen, SOS Alarm 112, MSB, RAKEL, GDPR & NIS2',
          excerpt: "Unified platform for Polisen, SOS Alarm, and Swedish räddningstjänst — ZENIT-compatible 112 CAD dispatch, GDPR/IMY camera analytics, and NIS2 compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-south-korea',
          category: 'Market Guide',
          title: "Public Safety Software for South Korea: KNP, Unified 112, Smart Safety City, PIPA & CSAP",
          excerpt: "Unified platform for South Korea's KNP, NFS, and Integrated Control Centres — 112 CAD dispatch, 60,000+ CCTV AI analytics, and PIPA/CSAP compliance.",
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-japan',
          category: 'Market Guide',
          title: 'Public Safety Software for Japan: NPA, MPD, J-Alert, APPI & Society 5.0',
          excerpt: 'Unified platform for Japan\'s NPA, MPD, and 47 prefectural police forces — 110/119 CAD dispatch, J-Alert integration, AI camera management, and APPI/ISMAP compliance.',
          readTime: '7 min',
          isNew: true,
        },
        {
          href: '/resources/public-safety-software-singapore',
          category: 'Market Guide',
          title: 'Public Safety Software for Singapore: SPF, SCDF, Smart Nation & PDPA',
          excerpt: 'Unified platform for Singapore Police Force, SCDF, and the Smart Nation ecosystem — 999/995 CAD dispatch, 90,000+ AI camera management, and PDPA/CSA compliance.',
          readTime: '7 min',
          isNew: true,
        },
      ]


  /* The grid lists exactly the resource articles in the sitemap: hand-written cards
     first, in their editorial order, then any sitemap article still without one.
     Noindexed market guides move to a compact list below the grid (SEO audit
     2026-12-21). Duplicate hrefs are dropped. */
  const listed = new Set(sitemapResourcePaths())
  const seen = new Set<string>()
  const curated = (articles as Card[]).filter((a) => {
    if (seen.has(a.href)) return false
    seen.add(a.href)
    return true
  })
  const grid: Card[] = [
    ...curated.filter((a) => listed.has(a.href)),
    ...[...listed]
      .filter((path) => !seen.has(path))
      .map((path) => cardFromMetadata(path, es))
      .filter((c): c is Card => c !== null),
  ]
  const moreGuides = curated.filter((a) => !listed.has(a.href))

  return (
    <>
      <Nav />

      <div style={{ paddingTop: '70px', background: 'var(--bg)', color: 'var(--white)', minHeight: '100vh' }}>

        {/* ── HERO ── */}
        <section style={{ padding: '64px 32px 56px' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.28em', color: 'var(--cyan)', marginBottom: '14px' }}>
              {es ? 'Biblioteca de Recursos' : 'Resource Library'}
            </p>
            <h1 style={{
              fontSize: 'clamp(36px, 5vw, 64px)',
              fontWeight: 800,
              fontFamily: 'Barlow Condensed, sans-serif',
              textTransform: 'uppercase',
              lineHeight: 1.05,
              marginBottom: '20px',
            }}>
              {es ? 'Recursos y Guías' : 'Resources & Guides'}
            </h1>
            <p style={{ fontSize: '17px', fontWeight: 300, color: 'var(--dim)', lineHeight: 1.7, maxWidth: '600px' }}>
              {es
                ? 'Guías técnicas, comparativas y análisis profundos para ayudar a directores de seguridad pública y funcionarios municipales a tomar decisiones informadas sobre tecnología de seguridad.'
                : 'Technical guides, comparisons, and deep dives to help public safety directors and municipal officials make informed decisions about safety technology.'}
            </p>
          </div>
        </section>

        {/* ── ARTICLE GRID ── */}
        <section style={{ borderTop: '1px solid var(--border)', padding: '56px 32px 80px' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
            }} className="resources-grid">
              {grid.map((article, i) => (
                <Link
                  key={i}
                  href={article.href}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#0b1628',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    padding: '28px 24px',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 0.2s, transform 0.2s',
                    position: 'relative',
                  }}
                >
                  {article.isNew && (
                    <span style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      fontSize: '9px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.15em',
                      background: ACCENT,
                      color: '#fff',
                      padding: '3px 8px',
                      borderRadius: '4px',
                    }}>
                      {es ? 'Nuevo' : 'New'}
                    </span>
                  )}
                  <p style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.2em',
                    color: 'var(--cyan)',
                    marginBottom: '12px',
                  }}>
                    {article.category}
                  </p>
                  <h2 style={{
                    fontFamily: 'Barlow Condensed, sans-serif',
                    fontWeight: 700,
                    fontSize: '20px',
                    textTransform: 'uppercase',
                    lineHeight: 1.2,
                    marginBottom: '12px',
                    color: 'var(--white)',
                    flex: 1,
                  }}>
                    {article.title}
                  </h2>
                  <p style={{
                    fontSize: '13px',
                    fontWeight: 300,
                    color: 'var(--dim)',
                    lineHeight: 1.7,
                    marginBottom: '20px',
                  }}>
                    {article.excerpt}
                  </p>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'auto',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.05em' }}>
                      {article.readTime ? `${article.readTime} ${es ? 'de lectura' : 'read'}` : ''}
                    </span>
                    <span style={{ color: ACCENT, fontSize: '14px' }}>→</span>
                  </div>
                </Link>
              ))}
            </div>

            {moreGuides.length > 0 && (
              <nav aria-label={es ? 'Más guías por país' : 'More market guides'} style={{ marginTop: '56px', paddingTop: '32px', borderTop: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--dim)', marginBottom: '16px' }}>
                  {es ? 'Más guías por país' : 'More market guides'}
                </h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
                  {moreGuides.map((g) => (
                    <li key={g.href}>
                      <Link href={g.href} style={{ fontSize: '13px', color: 'var(--muted)', textDecoration: 'none' }}>
                        {g.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </section>

        {/* ── CTA ── */}
        <CTASection
          es={es}
          h2={
            es
              ? 'Descubre Cómo Kabat One Protege tu Ciudad'
              : 'See How Kabat One Protects Your City'
          }
          subtitle={
            es
              ? 'Kabat One protege a más de 73 millones de ciudadanos en más de 40 ciudades. Solicita una demostración con datos reales de ciudad.'
              : 'Kabat One protects over 73 million citizens across 40+ cities. Request a live demo with real city data.'
          }
        />

        <Footer es={es} />

        <style>{`
          @media (max-width: 900px) {
            .resources-grid {
              grid-template-columns: repeat(2, 1fr) !important;
            }
          }
          @media (max-width: 580px) {
            .resources-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>
    </>
  )
}
