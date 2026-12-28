/* CAD vendors listed on /vs/hexagon and /vs/tyler-technologies. Every line restates the vendor's
   own product page (`source`), read 2026-12-27. Re-read the source before changing a line, and do
   not add what a vendor lacks unless its own material says so. */

type Text = { en: string; es: string }
export type CadVendor = { name: string; about: Text; deployment: Text; source: string }

export const CAD_VENDORS = {
  octave: {
    name: 'Octave OnCall Dispatch (Hexagon)',
    about: {
      en: 'Call-taking and dispatch for police, fire and EMS, formerly HxGN OnCall Dispatch. Records, analytics and field mobility are sold in the same OnCall portfolio.',
      es: 'Atención de llamadas y despacho para policía, bomberos y servicios médicos, antes HxGN OnCall Dispatch. Registros, analítica y movilidad se venden en el mismo portafolio OnCall.',
    },
    deployment: { en: 'On-premise, customer-hosted or SaaS', es: 'En sitio, alojado por el cliente o SaaS' },
    source: 'https://www.octave.com/products/public-safety-physical-security/oncall/dispatch',
  },
  tyler: {
    name: 'Tyler Technologies Enterprise CAD',
    about: {
      en: 'Multi-agency dispatch for police, fire and EMS with Esri mapping, part of a wider public safety and government suite. Tyler also sells CAD Pro for mid-sized and smaller communities.',
      es: 'Despacho multiagencia para policía, bomberos y servicios médicos con mapas de Esri, dentro de una suite más amplia de seguridad pública y gobierno. Tyler también vende CAD Pro para comunidades medianas y pequeñas.',
    },
    deployment: { en: 'Cloud-hosted', es: 'Alojado en la nube' },
    source: 'https://www.tylertech.com/products/enterprise-public-safety/enterprise-cad',
  },
  motorola: {
    name: 'Motorola Solutions PremierOne CAD',
    about: {
      en: 'Dispatch that ties into Motorola radio: CAD-to-radio messaging, responder location and console integration.',
      es: 'Despacho que se conecta con la radio de Motorola: mensajes del CAD a la radio, ubicación de las unidades e integración con la consola.',
    },
    deployment: { en: 'Web-based client available; ask about hosting', es: 'Cliente web disponible; consulte las opciones de alojamiento' },
    source: 'https://www.motorolasolutions.com/en_us/products/command-center-software/public-safety-software/premierone/premierone-cad.html',
  },
  centralsquare: {
    name: 'CentralSquare CAD',
    about: {
      en: 'Dispatch across law enforcement, fire and EMS agencies, with CAD-to-CAD links between jurisdictions.',
      es: 'Despacho entre agencias de policía, bomberos y servicios médicos, con enlaces CAD a CAD entre jurisdicciones.',
    },
    deployment: { en: 'Cloud-hosted or on-premise', es: 'Alojado en la nube o en sitio' },
    source: 'https://www.centralsquare.com/solutions/public-safety-software/computer-aided-dispatch-software',
  },
  mark43: {
    name: 'Mark43 CAD',
    about: {
      en: 'Dispatch for police, fire, EMS and PSAPs, with an open API and at least 150 integrations, according to the vendor.',
      es: 'Despacho para policía, bomberos, servicios médicos y PSAP, con una API abierta y al menos 150 integraciones, según el proveedor.',
    },
    deployment: { en: 'Cloud-native', es: 'Nativo en la nube' },
    source: 'https://mark43.com/platform/cad/',
  },
  versaterm: {
    name: 'Versaterm CAD',
    about: {
      en: 'Dispatch for law enforcement, fire and EMS, connected to field staff, records and analytics.',
      es: 'Despacho para policía, bomberos y servicios médicos, conectado con el personal en campo, los registros y la analítica.',
    },
    deployment: { en: 'Cloud-based or on-premise', es: 'En la nube o en sitio' },
    source: 'https://www.versaterm.com/portfolio/computer-aided-dispatch/',
  },
} satisfies Record<string, CadVendor>

export const KABAT_ONE_CAD: Omit<CadVendor, 'source'> = {
  name: 'Kabat One K-Dispatch',
  about: {
    en: 'Call handling and dispatch in one platform, with cameras and sensors on the incident map and an AI Co-Pilot for call takers and dispatchers. Multi-language, with full operation in Spanish.',
    es: 'Atención de llamadas y despacho en una sola plataforma, con cámaras y sensores en el mapa del incidente y un AI Co-Pilot para operadores y despachadores. Multi-idioma, con operación completa en español.',
  },
  deployment: { en: 'Cloud, on-premise or hybrid', es: 'En la nube, en sitio o híbrido' },
}
