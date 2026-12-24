import type { Metadata } from 'next'
import { generatePageMetadata } from '@/lib/metadata'
import CadSegmentPage, { type SegmentCopy } from '@/components/CadSegmentPage'

/* GSC, Dec 2026: "integrated dispatch" (96 impressions, p26.4) and "integrated dispatch
   systems" (65, p24.6) land on the generic emergency-dispatch definition page, and AI
   assistants never read us for "unified platform for 911 dispatch, live video and sensors".
   A dedicated page for the intent: what integrated means, and how to test the claim.
   Requirements are written as what to look for; product claims stay within the approved
   K-Dispatch facts. */

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return generatePageMetadata('integratedDispatchSystems', locale)
}

const EN: SegmentCopy = {
  slug: 'integrated-dispatch-systems',
  source: 'integrated-dispatch',
  eyebrow: 'Integrated dispatch',
  h1a: 'Integrated dispatch systems:',
  h1b: 'what should be connected, and how to check it',
  intro: 'An integrated dispatch system connects 911 call handling, computer-aided dispatch (CAD), the map, unit locations, video and sensors around one incident record, so nobody retypes information or switches systems to find it. This guide covers the kinds of integration vendors offer, what to require, and how to test it in a demonstration.',
  problemTitle: 'What “integrated” can mean',
  problem: 'Vendors use the word for three different things. In a single platform, call handling and dispatch share one incident record. With interfaces, separate products exchange data, and the result depends on which fields cross, in which direction and how quickly. With a shared screen, products sit side by side but the dispatcher still carries the information between them. A single platform means fewer hand-offs to maintain; interfaces let a center keep systems that work well. Many centers need both, so ask which kind applies to each connection.',
  reqTitle: 'What an integrated dispatch system should connect',
  reqs: [
    { title: 'Call handling and dispatch', body: 'What the call taker enters should be visible to the dispatcher as it is entered, on the same incident, without a second form or a verbal relay.', ask: 'Are call handling and CAD one product or two, and what is re-entered between them?' },
    { title: 'Caller location and the map', body: 'The location should arrive with the call and place the incident on the map. If the caller corrects it, the correction should reach the dispatcher and the unit.', ask: 'When a location is corrected during the call, who sees the change and when?' },
    { title: 'Unit positions and status', body: 'Vehicle location (AVL) and unit status should appear on the incident map, so the recommendation is based on where units are and whether they are free.', ask: 'Does the unit recommendation use live position and status, or the assigned station or sector?' },
    { title: 'Live video', body: 'A dispatcher should be able to open the cameras near an incident from the incident itself, using the video system the city already has.', ask: 'Which video management systems do you connect to, and can you show a camera opening from an incident?' },
    { title: 'Sensors and alerts', body: 'License plate reads, gunshot detection and other alerts should create or enrich an incident, with an operator reviewing them, not arrive in a separate console.', ask: 'Can an alert become an incident without being retyped, and who confirms it?' },
    { title: 'Police, fire and EMS', body: 'Agencies working the same event should share the incident record, while access rules limit what each one can see and change.', ask: 'Do agencies share one record or exchange copies, and how is access controlled?' },
    { title: 'Neighboring centers and records', body: 'Incidents often cross a boundary or end in a report. Define what must pass to other CAD systems and to records management, and in which standard.', ask: 'Which exchanges already operate at a customer site, and which would be built for us?' },
    { title: 'What happens when a connection fails', body: 'Each integration is also a possible point of failure. Dispatch should continue if video, a sensor feed or an outside system stops, and the operator should be told.', ask: 'If this interface goes down, what does the dispatcher see and what keeps working?' },
  ],
  howTitle: 'How K-Dispatch approaches integrated dispatch',
  how: [
    'Emergency call handling and dispatch in one platform: the call moves from call taker to dispatcher without re-entry.',
    'Caller location generated automatically and shown on the incident map.',
    'Incidents, units, cameras and sensors on one live map.',
    'Integrations with VMS, AVL, sensors (such as LPR and gunshot detection) and location services.',
    'Police, fire, EMS and civil protection on the same incident record.',
    'AI Co-Pilot for call takers and dispatchers: live transcription, scenario guidance and unit recommendations. The operator decides.',
    'Cloud, on-premise or hybrid deployment. Trusted by C5 CDMX, Mexico City’s command, control and 911 center.',
  ],
  faqTitle: 'Frequently asked questions',
  faqs: [
    { question: 'What is an integrated dispatch system?', answer: 'It is a dispatch system in which call handling, CAD, mapping, unit locations, video and sensors work around one incident record. The practical test is whether information entered once reaches everyone who needs it without being retyped.' },
    { question: 'What is the difference between integrated dispatch and CAD?', answer: 'CAD is the core that records incidents and assigns units. Integrated dispatch describes how that core connects to call handling, maps, video, sensors and other agencies. A CAD can be part of an integrated system or run on its own.' },
    { question: 'Can we integrate dispatch without replacing every system?', answer: 'Often, yes. List the systems you want to keep, such as cameras, vehicle location or records, and ask each vendor to state how it connects to each one, what data crosses and whether that connection already operates elsewhere.' },
    { question: 'How do you test integration in a vendor demonstration?', answer: 'Follow one incident from the call to its closure. Correct the location mid-call, assign a unit, open a nearby camera, add a second agency and then disconnect one interface. Note every time someone retypes data or changes systems.' },
    { question: 'Is there one platform for 911 dispatch, live video and sensors?', answer: 'Yes, some vendors offer this. K-Dispatch, from Kabat One, brings call handling and dispatch into one platform and shows incidents, units, cameras and sensors on one live map. Compare any option using your own scenarios and existing systems.' },
  ],
  related: [
    { href: '/resources/what-is-emergency-dispatch-software', label: 'What is emergency dispatch software?' },
    { href: '/resources/psim-vs-unified-platform', label: 'PSIM vs unified platform' },
    { href: '/resources/911-call-center-software-guide', label: '911 call center software guide' },
  ],
  breadcrumb: 'Integrated dispatch systems',
  articleHeadline: 'Integrated dispatch systems: what should be connected, and how to check it',
  articleDescription: 'What an integrated dispatch system should connect, from 911 calls and CAD to video and sensors, the questions to ask each vendor and how to test integration in a demonstration.',
}

const ES: SegmentCopy = {
  slug: 'integrated-dispatch-systems',
  source: 'integrated-dispatch',
  eyebrow: 'Despacho integrado',
  h1a: 'Sistemas de despacho integrado:',
  h1b: 'qué deben conectar y cómo comprobarlo',
  intro: 'Un sistema de despacho integrado conecta la atención de llamadas al 911, el despacho asistido por computadora (CAD), el mapa, la ubicación de las unidades, el video y los sensores en torno a un solo registro del incidente, para que nadie recapture información ni cambie de sistema para encontrarla. Esta guía explica los tipos de integración que ofrecen los proveedores, qué exigir y cómo probarlo en una demostración.',
  problemTitle: 'Qué puede significar “integrado”',
  problem: 'Los proveedores usan la palabra para tres cosas distintas. En una plataforma única, la atención de llamadas y el despacho comparten un registro del incidente. Con interfaces, productos separados intercambian datos, y el resultado depende de qué campos pasan, en qué dirección y con qué rapidez. Con una pantalla compartida, los productos se ven lado a lado, pero el despachador sigue llevando la información de uno a otro. Una plataforma única implica menos traspasos que mantener; las interfaces permiten conservar los sistemas que funcionan bien. Muchos centros necesitan ambas, por lo que conviene preguntar qué tipo corresponde a cada conexión.',
  reqTitle: 'Lo que debe conectar un sistema de despacho integrado',
  reqs: [
    { title: 'Atención de llamadas y despacho', body: 'Lo que captura el operador debe ser visible para el despachador mientras se registra, en el mismo incidente, sin un segundo formulario ni un aviso verbal.', ask: '¿La atención de llamadas y el CAD son un producto o dos, y qué se vuelve a capturar entre ellos?' },
    { title: 'Ubicación de quien llama y mapa', body: 'La ubicación debe llegar con la llamada y situar el incidente en el mapa. Si la persona la corrige, el cambio debe llegar al despachador y a la unidad.', ask: 'Cuando se corrige una ubicación durante la llamada, ¿quién ve el cambio y en qué momento?' },
    { title: 'Posición y estado de las unidades', body: 'La localización de vehículos (AVL) y el estado de cada unidad deben aparecer en el mapa del incidente, para que la recomendación considere dónde están las unidades y si están disponibles.', ask: '¿La recomendación usa la posición y el estado en vivo, o la base o el sector asignado?' },
    { title: 'Video en vivo', body: 'El despachador debe poder abrir las cámaras cercanas desde el propio incidente, con el sistema de video que la ciudad ya tiene.', ask: '¿Con qué sistemas de gestión de video se conecta y puede mostrar cómo se abre una cámara desde un incidente?' },
    { title: 'Sensores y alertas', body: 'Las lecturas de placas, la detección de disparos y otras alertas deben crear o enriquecer un incidente, con revisión de un operador, y no llegar a una consola aparte.', ask: '¿Una alerta puede convertirse en incidente sin recapturarla, y quién la confirma?' },
    { title: 'Policía, bomberos y servicios médicos', body: 'Las instituciones que atienden el mismo evento deben compartir el registro del incidente, con reglas de acceso que limiten lo que cada una puede ver y modificar.', ask: '¿Las instituciones comparten un registro o intercambian copias, y cómo se controla el acceso?' },
    { title: 'Centros vecinos y sistemas de registros', body: 'Muchos incidentes cruzan un límite territorial o terminan en un informe. Defina qué debe pasar a otros CAD y al sistema de registros, y con qué estándar.', ask: '¿Qué intercambios ya operan con un cliente y cuáles se desarrollarían para nosotros?' },
    { title: 'Qué ocurre cuando falla una conexión', body: 'Cada integración es también un posible punto de falla. El despacho debe continuar si se detiene el video, un sensor o un sistema externo, y el operador debe recibir un aviso.', ask: 'Si esta interfaz deja de funcionar, ¿qué ve el despachador y qué sigue operando?' },
  ],
  howTitle: 'Cómo resuelve K-Dispatch el despacho integrado',
  how: [
    'Atención de llamadas de emergencia y despacho en una sola plataforma: la llamada pasa del operador al despachador sin recapturar datos.',
    'Ubicación de quien llama generada automáticamente y mostrada en el mapa del incidente.',
    'Incidentes, unidades, cámaras y sensores en un solo mapa en vivo.',
    'Integraciones con VMS, AVL, sensores (como LPR y detección de disparos) y servicios de ubicación.',
    'Policía, bomberos, servicios médicos y protección civil sobre el mismo registro del incidente.',
    'AI Co-Pilot para operadores y despachadores: transcripción en vivo, guía por escenario y recomendación de unidades. El operador decide.',
    'Despliegue en la nube, en sitio o híbrido. Con la confianza del C5 CDMX, el centro de comando, control y 911 de la Ciudad de México.',
  ],
  faqTitle: 'Preguntas frecuentes',
  faqs: [
    { question: '¿Qué es un sistema de despacho integrado?', answer: 'Es un sistema de despacho en el que la atención de llamadas, el CAD, el mapa, la ubicación de las unidades, el video y los sensores trabajan en torno a un solo registro del incidente. La prueba práctica es si la información capturada una vez llega a todos los que la necesitan sin volver a escribirla.' },
    { question: '¿Cuál es la diferencia entre el despacho integrado y el CAD?', answer: 'El CAD es el núcleo que registra los incidentes y asigna las unidades. El despacho integrado describe cómo se conecta ese núcleo con la atención de llamadas, los mapas, el video, los sensores y otras instituciones. Un CAD puede formar parte de un sistema integrado u operar por separado.' },
    { question: '¿Se puede integrar el despacho sin reemplazar todos los sistemas?', answer: 'Con frecuencia, sí. Enumere los sistemas que desea conservar, como cámaras, localización de vehículos o registros, y pida a cada proveedor que indique cómo se conecta con cada uno, qué datos se intercambian y si esa conexión ya opera en otro lugar.' },
    { question: '¿Cómo se prueba la integración en una demostración?', answer: 'Siga un incidente desde la llamada hasta el cierre. Corrija la ubicación durante la llamada, asigne una unidad, abra una cámara cercana, sume una segunda institución y después desconecte una interfaz. Anote cada vez que alguien recaptura datos o cambia de sistema.' },
    { question: '¿Existe una sola plataforma para despacho 911, video en vivo y sensores?', answer: 'Sí, algunos proveedores la ofrecen. K-Dispatch, de Kabat One, reúne la atención de llamadas y el despacho en una sola plataforma y muestra incidentes, unidades, cámaras y sensores en un solo mapa en vivo. Compare cualquier opción con sus propios escenarios y los sistemas que ya tiene.' },
  ],
  related: [
    { href: '/resources/what-is-emergency-dispatch-software', label: '¿Qué es el software de despacho de emergencias?' },
    { href: '/resources/psim-vs-unified-platform', label: 'PSIM y plataforma unificada: diferencias' },
    { href: '/resources/911-call-center-software-guide', label: 'Guía de software para centros de llamadas 911' },
  ],
  breadcrumb: 'Sistemas de despacho integrado',
  articleHeadline: 'Sistemas de despacho integrado: qué deben conectar y cómo comprobarlo',
  articleDescription: 'Qué debe conectar un sistema de despacho integrado, desde las llamadas al 911 y el CAD hasta el video y los sensores, qué preguntar a cada proveedor y cómo probar la integración en una demostración.',
}

export default async function IntegratedDispatchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const es = locale === 'es'
  return <CadSegmentPage es={es} c={es ? ES : EN} published="2026-12-23" />
}
