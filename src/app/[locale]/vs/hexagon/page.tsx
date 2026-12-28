import type { Metadata } from 'next'
import { generatePageMetadata } from '@/lib/metadata'
import CadAlternativesPage, { type CadAlternatives } from '@/components/CadAlternativesPage'

/* Target question: "Hexagon CAD alternatives for public safety agencies". Named in 0 of 22 AI
   answers from 7 to 21 Dec 2026. Facts read on 27 Dec 2026 from octave.com and Hexagon's investor
   page: Octave left Hexagon in May 2026, sells OnCall as SaaS too, and has its own VMS (Coda
   Video), so do not bring back "no native video" or "on-premise only". */

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return generatePageMetadata('vsHexagon', locale)
}

const sources = [
  { label: 'Hexagon: separation of Octave', href: 'https://investors.hexagon.com/en/share-information/octave-separation' },
  { label: 'Octave OnCall Dispatch', href: 'https://www.octave.com/products/public-safety-physical-security/oncall/dispatch' },
  { label: 'Octave OnCall portfolio', href: 'https://www.octave.com/products/public-safety-physical-security/oncall' },
  { label: 'Tyler computer aided dispatch', href: 'https://www.tylertech.com/solutions/courts-public-safety/public-safety/computer-aided-dispatch' },
  { label: 'Octave I/CAD', href: 'https://www.octave.com/products/public-safety-physical-security/oncall/i-cad' },
  { label: 'Octave Coda Video', href: 'https://www.octave.com/products/public-safety-physical-security/coda/coda-video' },
  { label: 'Octave OnCall Dispatch Advisor', href: 'https://www.octave.com/products/public-safety-physical-security/oncall/oncall-dispatch-advisor' },
]

const ES_LABELS: Record<string, string> = {
  'Hexagon: separation of Octave': 'Hexagon: separación de Octave',
  'Tyler computer aided dispatch': 'Tyler: despacho asistido por computadora',
  'Octave OnCall portfolio': 'Portafolio Octave OnCall',
}

const en: CadAlternatives = {
  vendor: 'Hexagon (Octave) CAD',
  crumb: 'Hexagon CAD alternatives',
  h1: 'Hexagon CAD alternatives for public safety agencies',
  answer: 'The main alternatives to Hexagon CAD are Kabat One K-Dispatch, Motorola Solutions PremierOne, Tyler Technologies Enterprise CAD, CentralSquare, Mark43 and Versaterm. Kabat One fits 911 and command centers that want call handling, dispatch, cameras and sensors on one map, especially those that work in Spanish.',
  note: 'Hexagon’s public safety software now belongs to Octave, a separate company since May 2026. HxGN OnCall Dispatch is now called Octave OnCall Dispatch.',
  options: ['motorola', 'tyler', 'centralsquare', 'mark43', 'versaterm'],
  rows: [
    { c: 'Company', v: 'Octave, spun off from Hexagon AB in May 2026.', k: 'Public safety software company operating in Mexico and Latin America, with a US office.' },
    { c: 'Dispatch', v: 'OnCall Dispatch for police, fire and EMS, with call-taking and automated dispatch options. The earlier Intergraph I/CAD is still offered.', k: 'K-Dispatch: emergency call handling and dispatch in one platform, without re-entering data.' },
    { c: 'Video', v: 'Sold in a separate portfolio: Coda Video, Octave’s video management software.', k: 'Cameras appear on the same incident map as calls and units.' },
    { c: 'AI', v: 'OnCall Dispatch Advisor flags patterns and links between events.', k: 'AI Co-Pilot: live transcription, scenario guidance and unit recommendations. The operator decides.' },
    { c: 'Records (RMS)', v: 'OnCall Records, in the same portfolio.', k: 'Connects to the records system the center already runs.' },
    { c: 'Deployment', v: 'On-premise, customer-hosted or SaaS.', k: 'Cloud, on-premise or hybrid.' },
    { c: 'Language', v: 'Ask the vendor about the languages you need.', k: 'Multi-language, with full operation in Spanish.' },
  ],
  fitVendor: 'When you want dispatch, records, analytics and field mobility from one established vendor, or already run I/CAD or OnCall and want an upgrade path.',
  fitKabat: 'When the call, the dispatch, the cameras and the sensors must be on one map, the center works in Spanish or several agencies share one incident record, and you want to choose between cloud, on-premise and hybrid.',
  faqs: [
    { question: 'What are the best alternatives to Hexagon CAD?', answer: 'It depends on what you need. Kabat One K-Dispatch suits centers that want calls, dispatch, cameras and sensors on one map. Motorola Solutions PremierOne suits agencies built around Motorola radio. Tyler Technologies suits those that want CAD inside a wider government suite. Mark43 offers a cloud-native CAD, while CentralSquare and Versaterm offer cloud and on-premise options.' },
    { question: 'Is Hexagon CAD now called Octave?', answer: 'Yes. Hexagon separated its Safety, Infrastructure & Geospatial business into Octave, which became an independent company in May 2026. Octave says OnCall Dispatch is the rebranded version of HxGN OnCall Dispatch, with the same core functionality.' },
    { question: 'Does Hexagon (Octave) offer video management?', answer: 'Yes. Octave sells Coda Video, formerly HxGN dC3 Video, as part of its physical security portfolio. If you need video during dispatch, ask to see how the camera reaches the dispatcher’s screen in an active incident. In Kabat One, cameras are on the same map as the incident.' },
    { question: 'What should we ask before replacing Hexagon CAD?', answer: 'Ask each vendor to show your own workflow live: a call, a unit recommendation, a multi-agency incident and a camera on the map. Then ask how incident history is migrated, which radio, records and neighboring CAD systems connect, how the center keeps working if the network fails, and which national or state standards the product is certified for.' },
    { question: 'Can Kabat One work with the systems we already have?', answer: 'Yes. K-Dispatch connects to the radio and records systems a center already runs, with P25, TETRA and DMR interoperability, and to existing video systems, vehicle location and sensors, without replacing everything at once.' },
    { question: 'Is Kabat One available in the United States?', answer: 'Kabat One has a US office, and its deployments are mainly in Mexico and Latin America. It is trusted by C5 CDMX, Mexico City’s command, control and 911 center. A US agency should confirm its state and federal requirements with us, as with any vendor on this list, before shortlisting.' },
  ],
  sources,
  related: [
    { href: '/k-dispatch', label: 'K-Dispatch' },
    { href: '/k-safety', label: 'K-Safety' },
    { href: '/k-video', label: 'K-Video' },
    { href: '/resources/best-cad-dispatch-software', label: 'Best CAD dispatch software' },
    { href: '/vs/tyler-technologies', label: 'Tyler Technologies CAD alternatives' },
    { href: '/vs/motorola', label: 'Kabat One vs Motorola Solutions' },
    { href: '/vs/zetron', label: 'Kabat One vs Zetron' },
    { href: '/vs/cad', label: 'Kabat One vs traditional CAD' },
  ],
}

const es: CadAlternatives = {
  vendor: 'Hexagon (Octave)',
  crumb: 'Alternativas a Hexagon',
  h1: 'Alternativas a Hexagon para seguridad pública y centros 911',
  answer: 'Las principales alternativas a Hexagon para despacho y gestión de incidentes son Kabat One K-Dispatch, Motorola Solutions PremierOne, Tyler Technologies Enterprise CAD, CentralSquare, Mark43 y Versaterm. Kabat One conviene a centros 911, C4 y C5 que quieren llamadas, despacho, cámaras y sensores en un solo mapa y en español.',
  note: 'El software de seguridad pública de Hexagon ahora pertenece a Octave, empresa independiente desde mayo de 2026. HxGN OnCall Dispatch ahora se llama Octave OnCall Dispatch.',
  options: ['motorola', 'tyler', 'centralsquare', 'mark43', 'versaterm'],
  rows: [
    { c: 'Empresa', v: 'Octave, separada de Hexagon AB en mayo de 2026.', k: 'Empresa de software de seguridad pública con operación en México y América Latina, y oficina en Estados Unidos.' },
    { c: 'Despacho', v: 'OnCall Dispatch para policía, bomberos y servicios médicos, con atención de llamadas y opciones de despacho automático. Aún ofrece I/CAD, el sistema anterior de Intergraph.', k: 'K-Dispatch: atención de llamadas de emergencia y despacho en una sola plataforma, sin recapturar datos.' },
    { c: 'Video', v: 'Se vende en otro portafolio: Coda Video, el software de gestión de video de Octave.', k: 'Las cámaras aparecen en el mismo mapa del incidente que las llamadas y las unidades.' },
    { c: 'IA', v: 'OnCall Dispatch Advisor señala patrones y vínculos entre eventos.', k: 'AI Co-Pilot: transcripción en vivo, guía por escenario y recomendación de unidades. El operador decide.' },
    { c: 'Registros (RMS)', v: 'OnCall Records, en el mismo portafolio.', k: 'Se conecta con el sistema de registros que el centro ya opera.' },
    { c: 'Despliegue', v: 'En sitio, alojado por el cliente o SaaS.', k: 'En la nube, en sitio o híbrido.' },
    { c: 'Idioma', v: 'Pregunte al proveedor qué idiomas admite.', k: 'Multi-idioma, con operación completa en español.' },
  ],
  fitVendor: 'Cuando busca despacho, registros, analítica y movilidad de un mismo proveedor consolidado, o ya opera I/CAD u OnCall y busca actualizar su sistema.',
  fitKabat: 'Cuando la llamada, el despacho, las cámaras y los sensores deben estar en un solo mapa, el centro trabaja en español o varias agencias comparten el mismo registro del incidente, y quiere elegir entre un despliegue en la nube, en sitio o híbrido.',
  faqs: [
    { question: '¿Cuáles son las mejores alternativas a Hexagon para seguridad pública?', answer: 'Depende de lo que necesite. Kabat One K-Dispatch conviene a centros que quieren llamadas, despacho, cámaras y sensores en un solo mapa. Motorola Solutions PremierOne, a quienes ya trabajan con radio Motorola. Tyler Technologies, a quienes quieren el CAD dentro de una suite de gobierno. Mark43 ofrece un CAD nativo en la nube, y CentralSquare y Versaterm ofrecen opciones en la nube y en sitio.' },
    { question: '¿Hexagon ahora se llama Octave?', answer: 'Su negocio de seguridad pública, sí. Hexagon separó su división Safety, Infrastructure & Geospatial en Octave, empresa independiente desde mayo de 2026. Octave indica que OnCall Dispatch es la nueva marca de HxGN OnCall Dispatch, con la misma funcionalidad central.' },
    { question: '¿Hexagon (Octave) ofrece gestión de video?', answer: 'Sí. Octave vende Coda Video, antes HxGN dC3 Video, dentro de su portafolio de seguridad física. Si necesita video durante el despacho, pida ver cómo llega la cámara a la pantalla del despachador en un incidente activo. En Kabat One, las cámaras están en el mismo mapa que el incidente.' },
    { question: '¿Qué conviene preguntar antes de reemplazar el CAD de Hexagon?', answer: 'Pida a cada proveedor que muestre en vivo su propio flujo: una llamada, una recomendación de unidad, un incidente multiagencia y una cámara en el mapa. Después pregunte cómo se migra el historial de incidentes, qué sistemas de radio, registros y otros CAD se conectan, cómo sigue operando el centro si falla la red y cómo cumple las normas del país, como la Norma Técnica 9-1-1 en México.' },
    { question: '¿Kabat One funciona con los sistemas que ya tenemos?', answer: 'Sí. K-Dispatch se conecta con los sistemas de radio y registros que el centro ya opera, con interoperabilidad P25, TETRA y DMR, y con los sistemas de video, la ubicación de vehículos y los sensores existentes, sin reemplazar todo de una vez.' },
    { question: '¿Cómo se ve un incidente en un C4 o C5?', answer: 'La llamada llega al operador con la ubicación en el mapa. El AI Co-Pilot transcribe en vivo y guía las preguntas, y el despachador ve las cámaras y las unidades cercanas en ese mismo mapa. Policía, bomberos, servicios médicos y protección civil trabajan sobre un solo registro del incidente.' },
    { question: '¿Qué referencia tiene Kabat One en México?', answer: 'K-Dispatch cuenta con la confianza del C5 CDMX, el centro de comando, control y 911 de la Ciudad de México.' },
  ],
  sources: sources.map((s) => ({ ...s, label: ES_LABELS[s.label] ?? s.label })),
  related: [
    { href: '/k-dispatch', label: 'K-Dispatch' },
    { href: '/k-safety', label: 'K-Safety' },
    { href: '/k-video', label: 'K-Video' },
    { href: '/resources/best-cad-dispatch-software', label: 'Mejor software CAD de despacho' },
    { href: '/resources/norma-tecnica-911', label: 'Norma Técnica 9-1-1: requisitos del CAD' },
    { href: '/vs/tyler-technologies', label: 'Alternativas a Tyler Technologies' },
    { href: '/vs/motorola', label: 'Kabat One vs Motorola Solutions' },
    { href: '/vs/zetron', label: 'Kabat One vs Zetron' },
  ],
}

export default async function VsHexagonPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <CadAlternativesPage es={locale === 'es'} slug="hexagon" page={locale === 'es' ? es : en} />
}
