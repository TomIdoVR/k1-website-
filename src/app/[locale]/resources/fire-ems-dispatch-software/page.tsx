import type { Metadata } from 'next'
import { generatePageMetadata } from '@/lib/metadata'
import CadSegmentPage, { type SegmentCopy } from '@/components/CadSegmentPage'
import { CAD_VENDORS } from '@/content/cad-alternatives'

/* CAD plan item #26. GSC, Dec 2026: "ambulance dispatch software", "ems dispatch software" and
   "emergency medical dispatch software" show this page at p9-11 with 0 clicks. These are buyer
   searches, so the page now says which kind of product fits, how to evaluate vendors on fire and
   EMS needs and gives a demo test. The Spanish copy covers CRUM coordination, a gap in the GEO
   block E baseline. Vendor facts restate cad-alternatives.ts, which also supplies the source links;
   the product-by-product table lives on best-ng911-software, so do not repeat it here.
   Medical-protocol and station-alerting items are framed as vendor questions, not claims. */

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return generatePageMetadata('fireEmsDispatchSoftware', locale)
}

const EN: SegmentCopy = {
  slug: 'fire-ems-dispatch-software',
  source: 'fire-ems-cad',
  eyebrow: 'Fire and EMS dispatch',
  h1a: 'Fire, EMS and ambulance dispatch software:',
  h1b: 'how to choose the right CAD',
  intro: 'Fire and EMS dispatch software is the computer-aided dispatch (CAD) system that records an emergency call, sets its priority, recommends the right ambulance or engine and tracks it until the incident closes. A 911 center that serves several agencies should look for one CAD shared by fire, EMS and police. An ambulance company that mainly runs scheduled transfers needs a different product. This guide helps you tell them apart, compare seven vendors and test them on your own calls.',
  problemTitle: 'Which kind of dispatch software do you need?',
  problem: 'Three different products are sold under similar names. A public safety CAD dispatches ambulances, fire engines and often police from emergency calls; it suits 911 centers, C5 command centers and fire departments. An ambulance service CAD is built around the operator’s own fleet, including scheduled transfers and often billing. Emergency medical dispatch (EMD) software is the protocol itself: the questions and instructions a call taker follows, normally used alongside a CAD rather than in place of one. This guide covers the first kind, and where the other two need to connect to it.',
  reqTitle: 'What a fire and EMS CAD must do',
  reqs: [
    { title: 'Triage the call by protocol', body: 'Structured questions classify the emergency and set its priority, so a cardiac arrest is never queued behind a minor fall. The protocol may be part of the CAD or a separate licensed product.', ask: 'Which medical and fire protocols do you support, who licenses them, and does the result set the CAD priority without retyping?' },
    { title: 'Guide the caller before units arrive', body: 'Pre-arrival instructions help the caller act in the first minutes: CPR, bleeding control, evacuation. Sending the ambulance should not wait for the questions to end.', ask: 'Can we dispatch while the call taker is still giving instructions?' },
    { title: 'Recommend units by capability', body: 'The closest unit is not always the right one. The recommendation should weigh availability, travel time and capability, such as advanced versus basic life support, or engine versus ladder.', ask: 'Is distance measured by road or in a straight line, and can crew capability change during a shift?' },
    { title: 'Build the right response plan', body: 'A structure fire needs several units at once, and the assignment changes with incident type, address, time of day and alarm level.', ask: 'Can our own staff change a response plan, and what happens when a unit in the plan is busy?' },
    { title: 'Alert the station and the crew', body: 'The assignment has to reach the station, the vehicle and the crew’s phones, and the center has to know it was received.', ask: 'Which station alerting, radio and mobile systems do you already connect to at a customer site?' },
    { title: 'Keep coverage across the area', body: 'When several ambulances are busy, dispatchers need to see which zones are left uncovered, on the same live map as units, incidents and hydrants.', ask: 'How does the dispatcher see a coverage gap, and does the system suggest moving a unit?' },
    { title: 'Coordinate with hospitals and police', body: 'EMS shares the incident with the receiving hospital and with police at the same scene. Medical details should be visible only to those who need them.', ask: 'What does each agency see, and how is access to patient information limited and logged?' },
    { title: 'Measure every minute', body: 'Call reception, dispatch, en route, on scene, transport and hospital handover times should be recorded per incident and passed to the patient care record.', ask: 'Can we report each interval by unit and shift, and which patient care record systems receive the times?' },
  ],
  howTitle: 'How K-Dispatch approaches fire and EMS dispatch',
  how: [
    'Emergency call handling and dispatch in one platform, so the call moves from call taker to dispatcher without re-entry.',
    'Caller location generated automatically, with incidents, units, cameras and sensors on one live map.',
    'AI Co-Pilot for call takers and dispatchers: live call transcription, scenario guidance and unit recommendations based on status, capability and availability. The operator always decides.',
    'Fire, EMS, police and civil protection on the same incident record.',
    'Apps for first responders and for citizens.',
    'Cloud, on-premise or hybrid deployment. Multi-language, with full operation in Spanish.',
    'Trusted by C5 CDMX, Mexico City’s command, control and 911 center.',
    'Ask us the same questions as any other vendor, including medical protocols, station alerting and hospital links, and have us show the answers on your own scenarios.',
  ],
  faqTitle: 'Frequently asked questions',
  faqs: [
    { question: 'What is EMS dispatch software?', answer: 'EMS dispatch software is the computer-aided dispatch (CAD) system an emergency medical service uses to record calls, set their priority, recommend and assign ambulances, track them on a map and store each time interval for quality review.' },
    { question: 'Is emergency medical dispatch (EMD) software the same as a CAD?', answer: 'No. EMD software guides the call taker through medical questions and pre-arrival instructions. The CAD manages the incident and the units. Some centers use one vendor for both and others connect two products, so ask whether the medical priority reaches the CAD without being retyped.' },
    { question: 'What is the difference between fire CAD and police CAD?', answer: 'Both record calls and dispatch units, but fire and EMS dispatch relies more on protocol triage, pre-arrival instructions, unit capability and multi-unit response plans, while police dispatch leans on officer safety information and records integration.' },
    { question: 'Can fire, EMS and police share one CAD?', answer: 'Yes. In a multi-agency CAD, a traffic collision that needs all three is coordinated from one incident record instead of three systems. Check that each agency keeps its own response plans and that access to medical information is restricted.' },
    { question: 'Can you download emergency dispatch software?', answer: 'A CAD for a 911 center is not normally something you download and start using. It has to be configured with your map, units, response plans, phone system and radio, and operators need training. Ask vendors for a demonstration or a trial environment loaded with your own data.' },
    { question: 'How much does fire and EMS dispatch software cost?', answer: 'It depends on the number of dispatch positions and vehicles, the interfaces, the hosting and the support hours. Ask every vendor to price the same list separately: licenses or subscription, protocol licenses, each interface, data migration, training, support and yearly increases.' },
    { question: 'How does ambulance dispatch work with 911 in Mexico?', answer: 'The 911 center receives the call, and the state’s medical emergency regulation center (CRUM) coordinates pre-hospital care and patient transfer. The CAD therefore has to be able to share the incident with the CRUM.' },
  ],
  related: [
    { href: '/resources/police-cad-software', label: 'Police CAD software' },
    { href: '/resources/best-cad-dispatch-software', label: 'Best CAD dispatch software' },
    { href: '/resources/integrated-dispatch-systems', label: 'Integrated dispatch systems' },
    { href: '/resources/what-is-emergency-dispatch-software', label: 'What is emergency dispatch software?' },
    { href: '/k-dispatch', label: 'K-Dispatch' },
  ],
  breadcrumb: 'Fire and EMS dispatch software',
  articleHeadline: 'Fire, EMS and ambulance dispatch software: how to choose the right CAD',
  articleDescription: 'How to choose fire, EMS and ambulance dispatch software: which kind of product you need, what the CAD must do, seven vendors to evaluate and a test for the demonstration.',
}

const ES: SegmentCopy = {
  slug: 'fire-ems-dispatch-software',
  source: 'fire-ems-cad',
  eyebrow: 'Bomberos y urgencias médicas',
  h1a: 'Software de despacho para bomberos y ambulancias:',
  h1b: 'cómo elegir el CAD adecuado',
  intro: 'El software de despacho para bomberos y ambulancias es el sistema de despacho asistido por computadora (CAD) que registra la llamada de emergencia, asigna su prioridad, recomienda la ambulancia o el camión adecuado y le da seguimiento hasta cerrar el incidente. Un centro 911 que atiende a varias corporaciones debe buscar un solo CAD para bomberos, servicios médicos y policía. Una empresa de ambulancias que realiza sobre todo traslados programados necesita otro producto. Esta guía ayuda a distinguirlos, comparar siete proveedores y probarlos con sus propias llamadas.',
  problemTitle: '¿Qué tipo de software de despacho necesita?',
  problem: 'Con nombres parecidos se venden tres productos distintos. Un CAD de seguridad pública despacha ambulancias, bomberos y con frecuencia policía a partir de llamadas de emergencia; conviene a centros 911, C4, C5 y cuerpos de bomberos. Un CAD para empresas de ambulancias se organiza en torno a la flota propia, con traslados programados y a menudo facturación. El software de despacho médico de emergencia (EMD) es el protocolo mismo: las preguntas e instrucciones que sigue el operador, y normalmente se usa junto con un CAD, no en su lugar. Esta guía trata del primer tipo y de cómo deben conectarse con él los otros dos.',
  reqTitle: 'Lo que debe hacer un CAD para bomberos y ambulancias',
  reqs: [
    { title: 'Clasificar la llamada por protocolo', body: 'Preguntas estructuradas identifican la emergencia y asignan su prioridad, para que un paro cardiaco nunca espere detrás de una caída menor. El protocolo puede ser parte del CAD o un producto con licencia aparte.', ask: '¿Qué protocolos médicos y de bomberos soporta, quién otorga la licencia y el resultado fija la prioridad en el CAD sin recapturarla?' },
    { title: 'Orientar a quien llama antes de que llegue la unidad', body: 'Instrucciones para los primeros minutos: RCP, control de sangrado, evacuación. El envío de la ambulancia no debe esperar a que terminen las preguntas. En México, la Norma Técnica 9-1-1 pide al CAD apoyar al operador con primeros auxilios por teléfono basados en los protocolos del SESNSP.', ask: '¿Se puede despachar mientras el operador sigue dando instrucciones, y de qué protocolo provienen?' },
    { title: 'Recomendar unidades por capacidad', body: 'La unidad más cercana no siempre es la adecuada. La recomendación debe considerar disponibilidad, tiempo de recorrido y capacidad: soporte vital avanzado o básico, bomba o escalera.', ask: '¿La distancia se mide por calles o en línea recta, y la capacidad de la tripulación puede cambiar durante el turno?' },
    { title: 'Armar el plan de respuesta correcto', body: 'Un incendio estructural necesita varias unidades a la vez, y la asignación cambia según el tipo de incidente, el domicilio, la hora y el nivel de alarma.', ask: '¿Nuestro personal puede modificar un plan de respuesta, y qué ocurre si una unidad del plan está ocupada?' },
    { title: 'Avisar a la estación y a la tripulación', body: 'La asignación debe llegar a la estación, al vehículo y a los teléfonos de la tripulación, y el centro debe saber que se recibió.', ask: '¿Con qué sistemas de alerta en estación, radio y equipos móviles ya se conecta en operación con un cliente?' },
    { title: 'Mantener la cobertura del territorio', body: 'Cuando varias ambulancias están ocupadas, el despachador necesita ver qué zonas quedan descubiertas, en el mismo mapa en vivo que las unidades, los incidentes y los hidrantes.', ask: '¿Cómo ve el despachador una zona sin cobertura, y el sistema sugiere reubicar una unidad?' },
    { title: 'Coordinarse con el CRUM, los hospitales y la policía', body: 'Las urgencias médicas se comparten con el Centro Regulador de Urgencias Médicas (CRUM), con el hospital receptor y con la policía que atiende la misma escena. Los datos médicos deben verlos solo quienes los necesitan.', ask: '¿Qué ve cada institución, y cómo se limita y registra el acceso a la información del paciente?' },
    { title: 'Medir cada minuto', body: 'Recepción, despacho, en camino, arribo, traslado y entrega en el hospital deben quedar registrados por incidente y pasar al registro de atención del paciente. En México, la Norma Técnica 9-1-1 establece un máximo de 90 segundos en promedio para la recepción y otros 90 para el despacho.', ask: '¿Puede reportar cada intervalo por unidad y turno, y qué sistemas de registro de atención reciben los tiempos?' },
  ],
  howTitle: 'Cómo resuelve K-Dispatch el despacho de bomberos y ambulancias',
  how: [
    'Atención de llamadas de emergencia y despacho en una sola plataforma: la llamada pasa del operador al despachador sin recapturar datos.',
    'Ubicación de quien llama generada automáticamente, con incidentes, unidades, cámaras y sensores en un solo mapa en vivo.',
    'AI Co-Pilot para operadores y despachadores: transcripción de la llamada en vivo, guía por escenario y recomendación de unidades según estado, capacidad y disponibilidad. El operador siempre decide.',
    'Bomberos, servicios médicos, policía y protección civil sobre el mismo registro del incidente.',
    'Apps para primeros respondientes y para ciudadanos.',
    'Despliegue en la nube, en sitio o híbrido. Multi-idioma, con operación completa en español.',
    'Con la confianza del C5 CDMX, el centro de comando, control y 911 de la Ciudad de México.',
    'Háganos las mismas preguntas que a cualquier proveedor, incluidos los protocolos médicos, la alerta en estación y el enlace con hospitales, y pida que le mostremos las respuestas con sus propios escenarios.',
  ],
  faqTitle: 'Preguntas frecuentes',
  faqs: [
    { question: '¿Qué es un software de despacho de ambulancias?', answer: 'Es el sistema de despacho asistido por computadora (CAD) con el que un servicio de urgencias médicas registra las llamadas, asigna su prioridad, recomienda y envía ambulancias, las sigue en un mapa y guarda cada intervalo de tiempo para la revisión de calidad.' },
    { question: '¿El software de despacho médico de emergencia (EMD) es lo mismo que un CAD?', answer: 'No. El software EMD guía al operador con preguntas médicas e instrucciones previas a la llegada. El CAD administra el incidente y las unidades. Algunos centros usan un solo proveedor para ambos y otros conectan dos productos, por lo que conviene preguntar si la prioridad médica llega al CAD sin recapturarla.' },
    { question: '¿Qué diferencia hay entre un CAD para bomberos y uno para policía?', answer: 'Ambos registran llamadas y despachan unidades, pero el despacho de bomberos y ambulancias depende más de la clasificación por protocolo, las instrucciones previas a la llegada, la capacidad de cada unidad y los planes de respuesta con varias unidades. El de policía se apoya más en la información para la seguridad del oficial y en la integración con los registros.' },
    { question: '¿Bomberos, ambulancias y policía pueden usar un mismo CAD?', answer: 'Sí. En un CAD multiagencia, un choque que requiere a las tres corporaciones se coordina desde un solo registro y no desde tres sistemas. Verifique que cada corporación conserve sus propios planes de respuesta y que el acceso a la información médica esté restringido.' },
    { question: '¿Se puede descargar un software de despacho de emergencias?', answer: 'Un CAD para un centro 911 normalmente no se descarga y se empieza a usar. Debe configurarse con su mapa, unidades, planes de respuesta, telefonía y radio, y los operadores necesitan capacitación. Pida a los proveedores una demostración o un ambiente de prueba con sus propios datos.' },
    { question: '¿Cuánto cuesta un software de despacho para bomberos y ambulancias?', answer: 'Depende del número de posiciones de despacho y de vehículos, las interfaces, el alojamiento y el horario de soporte. Pida a cada proveedor que cotice por separado la misma lista: licencias o suscripción, licencias de protocolos, cada interfaz, migración de datos, capacitación, soporte e incrementos anuales.' },
    { question: '¿Qué es el CRUM y cómo se relaciona con el 911?', answer: 'En México, el Centro Regulador de Urgencias Médicas (CRUM) coordina la atención prehospitalaria y el traslado de pacientes en cada entidad. El 911 recibe la llamada; el CRUM regula la respuesta médica. Por eso el CAD debe poder compartir el incidente con el centro regulador.' },
  ],
  related: [
    { href: '/resources/norma-tecnica-911', label: 'Norma Técnica 9-1-1: requisitos del CAD' },
    { href: '/resources/police-cad-software', label: 'Software CAD para policía' },
    { href: '/resources/best-cad-dispatch-software', label: 'Mejores sistemas CAD de despacho' },
    { href: '/resources/integrated-dispatch-systems', label: 'Sistemas de despacho integrado' },
    { href: '/resources/what-is-emergency-dispatch-software', label: '¿Qué es el software de despacho de emergencias?' },
    { href: '/k-dispatch', label: 'K-Dispatch' },
  ],
  breadcrumb: 'Despacho para bomberos y ambulancias',
  articleHeadline: 'Software de despacho para bomberos y ambulancias: cómo elegir el CAD adecuado',
  articleDescription: 'Cómo elegir un software de despacho para bomberos y ambulancias: qué tipo de producto necesita, qué debe hacer el CAD, siete proveedores por evaluar, la coordinación con el CRUM y una prueba para la demostración.',
}

const CHOOSE = {
  en: {
    vendorsTitle: 'How to evaluate vendors for fire and EMS work',
    vendorsIntro: 'The seven candidates here are K-Dispatch, which we make, and the CAD products of Octave (a Hexagon spin-off), Tyler Technologies, Motorola Solutions, CentralSquare, Mark43 and Versaterm. They are not ranked. The table shows what we can state for each fire and EMS need, and what you still have to ask.',
    head: ['Need', 'What we can state', 'What to ask every vendor to show'],
    matrix: [
      {
        need: 'Apparatus assignment',
        known: 'Octave, Tyler, CentralSquare, Mark43 and Versaterm all present their CAD for fire and EMS as well as police. K-Dispatch recommends units by status, capability and availability.',
        ask: 'One crew that staffs either the engine or the ambulance. When it leaves with one, does the other stop being recommended?',
      },
      {
        need: 'Medical protocols',
        known: 'Mark43 describes an open API, which is a way to connect other products, not proof of a protocol link. K-Dispatch offers scenario guidance through AI Co-Pilot; ask us separately about the medical protocol you use.',
        ask: 'The caller’s answers change and the patient is now critical. Do the priority and the assigned units update in the CAD?',
      },
      {
        need: 'Station alerting',
        known: 'Motorola describes CAD-to-radio messaging and console integration. K-Dispatch has an app for first responders. Neither one confirms a link to your station alerting equipment.',
        ask: 'A station does not acknowledge the alert. What does the dispatcher see, after how long, and what is the backup channel?',
      },
      {
        need: 'Hospital coordination',
        known: 'Versaterm describes connections to field staff and records. K-Dispatch keeps fire, EMS, police and civil protection on one incident record. Ask about hospital links separately in both cases.',
        ask: 'The receiving hospital changes during transport. Who is notified, and are both the change and the handover time recorded?',
      },
    ],
    sourceNote: 'Information about other vendors comes from their own product pages, reviewed in December 2026:',
    narrowTitle: 'How to narrow the list',
    narrow: [
      'You must host the system yourselves: start with Octave, CentralSquare, Versaterm and K-Dispatch, which all offer an on-premise option.',
      'Your crews already use Motorola radios: include PremierOne, which connects dispatch to Motorola radio and consoles.',
      'You often send units across jurisdictions: ask CentralSquare about its CAD-to-CAD links, and ask every vendor which neighboring systems it already exchanges incidents with.',
      'You operate in Spanish, or want cameras and sensors on the incident map: include K-Dispatch.',
      'Most of your trips are scheduled transfers: look at ambulance service CAD products instead of this list.',
    ],
    testTitle: 'Five scenarios to run in the demonstration',
    testIntro: 'Give every vendor the same scenarios, with your own addresses and units, and note each time someone retypes data or changes systems.',
    test: [
      'Cardiac arrest: the ambulance is assigned while the call taker is still giving CPR instructions.',
      'Structure fire: the full response plan is recommended with one of its units already busy, then raised to a second alarm.',
      'Traffic collision: fire, EMS and police work one incident, and the caller corrects the location midway.',
      'Lost connection: the network, the map or the protocol software stops. See what the dispatcher can still do.',
      'Review: open the closed incident and produce its time intervals without help from the vendor.',
    ],
    trial: 'Then ask for a hands-on trial with your own operators, not only a demonstration by the vendor.',
  },
  es: {
    vendorsTitle: 'Cómo evaluar proveedores para bomberos y ambulancias',
    vendorsIntro: 'Los siete candidatos de esta guía son K-Dispatch, que es nuestro producto, y los CAD de Octave (escindida de Hexagon), Tyler Technologies, Motorola Solutions, CentralSquare, Mark43 y Versaterm. No es una clasificación. La tabla muestra lo que podemos afirmar sobre cada necesidad de bomberos y ambulancias, y lo que aún debe preguntar.',
    head: ['Necesidad', 'Lo que podemos afirmar', 'Qué pedir que demuestre cada proveedor'],
    matrix: [
      {
        need: 'Asignación de unidades',
        known: 'Octave, Tyler, CentralSquare, Mark43 y Versaterm presentan su CAD para bomberos y servicios médicos, además de policía. K-Dispatch recomienda unidades según estado, capacidad y disponibilidad.',
        ask: 'Una misma tripulación que opera el camión de bomberos o la ambulancia. Cuando sale con uno, ¿el sistema deja de recomendar el otro?',
      },
      {
        need: 'Protocolos médicos',
        known: 'Mark43 describe una API abierta, que es un medio para conectar otros productos, no la prueba de un enlace con protocolos. K-Dispatch ofrece guía por escenario mediante AI Co-Pilot; pregúntenos por separado sobre el protocolo médico que usted utiliza.',
        ask: 'Las respuestas de quien llama cambian y el paciente ahora está grave. ¿Se actualizan la prioridad y las unidades asignadas en el CAD?',
      },
      {
        need: 'Alerta en estación',
        known: 'Motorola describe mensajes del CAD a la radio e integración con la consola. K-Dispatch tiene una app para primeros respondientes. Ninguno de los dos datos confirma un enlace con el equipo de alerta de sus estaciones.',
        ask: 'Una estación no confirma la alerta. ¿Qué ve el despachador, después de cuánto tiempo y cuál es el canal de respaldo?',
      },
      {
        need: 'Coordinación con hospitales',
        known: 'Versaterm describe conexiones con el personal en campo y los registros. K-Dispatch mantiene a bomberos, servicios médicos, policía y protección civil en un solo registro del incidente. En ambos casos, pregunte por separado sobre el enlace con hospitales.',
        ask: 'El hospital receptor cambia durante el traslado. ¿A quién se avisa, y quedan registrados el cambio y la hora de entrega?',
      },
    ],
    sourceNote: 'La información de otros proveedores viene de sus propias páginas de producto, revisadas en diciembre de 2026:',
    narrowTitle: 'Cómo reducir la lista',
    narrow: [
      'Debe alojar el sistema en sus propias instalaciones: empiece por Octave, CentralSquare, Versaterm y K-Dispatch, que ofrecen una opción en sitio.',
      'Sus tripulaciones ya usan radios Motorola: incluya PremierOne, que conecta el despacho con la radio y las consolas de Motorola.',
      'Envía unidades a otras jurisdicciones con frecuencia: pregunte a CentralSquare por sus enlaces CAD a CAD, y a todos con qué sistemas vecinos ya intercambian incidentes.',
      'Opera en español o quiere cámaras y sensores en el mapa del incidente: incluya K-Dispatch.',
      'La mayoría de sus servicios son traslados programados: busque un CAD para empresas de ambulancias en lugar de esta lista.',
    ],
    testTitle: 'Cinco escenarios para la demostración',
    testIntro: 'Entregue a cada proveedor los mismos escenarios, con sus propios domicilios y unidades, y anote cada vez que alguien recaptura datos o cambia de sistema.',
    test: [
      'Paro cardiaco: la ambulancia se asigna mientras el operador sigue dando instrucciones de RCP.',
      'Incendio estructural: el sistema recomienda el plan de respuesta completo con una de sus unidades ya ocupada, y después sube a segunda alarma.',
      'Choque: bomberos, servicios médicos y policía trabajan un solo incidente, y quien llama corrige la ubicación a la mitad.',
      'Conexión perdida: se detiene la red, el mapa o el software de protocolos. Observe qué puede seguir haciendo el despachador.',
      'Revisión: abra el incidente cerrado y obtenga sus intervalos de tiempo sin ayuda del proveedor.',
    ],
    trial: 'Después, pida una prueba práctica con sus propios operadores, y no solo una demostración del proveedor.',
  },
}

const LINE = '1px solid rgba(255,255,255,0.1)'
const h2 = { fontFamily: 'var(--font-barlow-condensed)', fontSize: 30, fontWeight: 700 } as const
const h3 = { fontSize: 18, fontWeight: 700, marginTop: 10 } as const
const wrap = { padding: '0 24px 48px', maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 } as const
const text = { color: '#cbd5e1', lineHeight: 1.7 } as const
const list = { margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: '#cbd5e1', lineHeight: 1.65 } as const
const th = { textAlign: 'left', padding: '12px 14px', color: '#94a3b8' } as const
const td = { padding: '12px 14px', color: '#cbd5e1', verticalAlign: 'top', lineHeight: 1.55 } as const
const link = { color: '#06b6d4', textDecoration: 'none', borderBottom: '1px solid #06b6d440' } as const

/** Fire/EMS evaluation matrix, how to narrow the vendors and the demo test; rendered after the requirements. */
function ChooseVendor({ lang }: { lang: 'en' | 'es' }) {
  const t = CHOOSE[lang]
  return (
    <>
      <section style={wrap}>
        <h2 style={h2}>{t.vendorsTitle}</h2>
        <p style={text}>{t.vendorsIntro}</p>
        <div style={{ border: LINE, borderRadius: 10, overflow: 'hidden' }}>
          <table className="phone-cards" aria-label={t.vendorsTitle} style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.04)' }}>{t.head.map((h) => <th key={h} scope="col" style={th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {t.matrix.map((r) => (
                <tr key={r.need} style={{ borderTop: LINE }}>
                  <td style={{ ...td, color: 'var(--white)', fontWeight: 600 }}>{r.need}</td>
                  <td data-label={t.head[1]} style={td}>{r.known}</td>
                  <td data-label={t.head[2]} style={td}>{r.ask}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.7 }}>
          {t.sourceNote}{' '}
          {Object.values(CAD_VENDORS).map((v, i) => (
            <span key={v.name}>{i > 0 && ', '}<a href={v.source} target="_blank" rel="noopener nofollow" style={link}>{v.name}</a></span>
          ))}.
        </p>
        <h3 style={h3}>{t.narrowTitle}</h3>
        <ul style={list}>{t.narrow.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>

      <section style={wrap}>
        <h2 style={h2}>{t.testTitle}</h2>
        <p style={text}>{t.testIntro}</p>
        <ol style={list}>{t.test.map((s) => <li key={s}>{s}</li>)}</ol>
        <p style={text}>
          {t.trial}
        </p>
      </section>
    </>
  )
}

export default async function FireEmsDispatchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const es = locale === 'es'
  return <CadSegmentPage es={es} c={es ? ES : EN} modified="2026-12-31" download={<ChooseVendor lang={es ? 'es' : 'en'} />} />
}
