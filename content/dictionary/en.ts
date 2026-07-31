/**
 * Dicionario de interface em en (tarefa 2.3).
 *
 * A anotacao `: UIDictionary` e a garantia de paridade em tempo de compilacao:
 * o tipo vem da forma do dicionario pt-BR, entao chave faltante e chave
 * desconhecida reprovam `tsc` (requisito 7.3). O texto e livre — apenas a forma
 * e amarrada.
 *
 * Nome de cliente nao aparece aqui: nome proprio e renderizado identico nas duas
 * rotas e mora nos dados de projeto (requisito 4.7, tarefa 2.4).
 */

import type { EdgeProtocol, NodeKind } from '@/lib/types';

import type { UIDictionary } from './pt-BR';

const nodeKindLabels: Record<NodeKind, string> = {
  client: 'Client',
  edge: 'Network edge',
  gateway: 'API gateway',
  compute: 'Compute',
  container: 'Container',
  queue: 'Queue',
  database: 'Database',
  storage: 'Storage',
  identity: 'Identity',
  observability: 'Observability',
  external: 'External service',
};

const edgeProtocolLabels: Record<EdgeProtocol, string> = {
  https: 'HTTPS',
  soap: 'SOAP',
  rest: 'REST',
  grpc: 'gRPC',
  sqs: 'Message queue (SQS)',
  sns: 'Event topic (SNS)',
  jdbc: 'JDBC',
  internal: 'Internal call',
};

export const enDictionary: UIDictionary = {
  skipToContent: 'Skip to content',

  /** Mesma ordem de seccoes do pt-BR, exigida pelo criterio 6.7 nos dois idiomas. */
  sections: {
    hero: { nav: 'Home', title: 'Introduction' },
    manifesto: { nav: 'Manifesto', title: 'How I work' },
    projects: { nav: 'Projects', title: 'Commented projects' },
    mentions: { nav: 'Other engagements', title: 'Other engagements' },
    about: { nav: 'About', title: 'About me' },
    stack: { nav: 'Stack', title: 'Stack and certifications' },
    a11y: { nav: 'Accessibility', title: 'Accessibility' },
    site: { nav: 'This site', title: 'Architecture of this site' },
    cta: { nav: 'Contact', title: 'Contact' },
  },

  navigation: {
    label: 'Main navigation',
    sectionsLabel: 'Sections on this page',
    backToTop: 'Back to top',
  },

  attribution: {
    clientLabel: 'Client',
    deliveredVia: 'delivered via Alest Consultoria',
    deliveredViaLabel: 'Delivery',
    roleLabel: 'Role',
    contributionLabel: 'My contribution',
    contributionListLabel: 'What I did on this project',
    consultancyNote: 'Client project delivered by the consultancy team.',
  },

  metric: {
    headlineLabel: 'My contribution in numbers',
    supportingLabel: 'Other numbers from my contribution',
    pendingMarker: 'to be reported',
    pendingNote: 'number not reported yet',
    pendingAccessibleLabel: 'Number not reported yet for this metric',
  },

  meta: {
    counterLabel: 'Project',
    counterSeparator: 'of',
    periodLabel: 'Period',
    periodPresent: 'present',
    periodSeparator: 'to',
    sectorLabel: 'Sector',
    stackLabel: 'Stack',
    summaryLabel: 'Summary',
  },

  topology: {
    mirrorLabel: 'Architecture as a list',
    mirrorTitle: 'Architecture nodes',
    mirrorHint: 'Use Tab to move through the nodes and Shift + Tab to go back.',
    diagramNote: 'The diagram is decorative: the list below carries the same content.',
    nodeLabel: 'Node',
    nodeKindLabel: 'Type',
    nodeDescriptionLabel: 'Description',
    nodeGroupLabel: 'Grouping',
    connectionsLabel: 'Outgoing connections',
    connectsTo: 'connects to',
    connectsBothWays: 'connects both ways with',
    protocolLabel: 'Protocol',
    noConnections: 'No outgoing connections',
    phaseBefore: 'Before',
    phaseAfter: 'After',
    conceptualNote: 'Conceptual representation of an architectural pattern.',
    nodeKinds: nodeKindLabels,
    protocols: edgeProtocolLabels,
  },

  actions: {
    languageSwitch: 'Português (Brasil)',
    languageSwitchLabel: 'Language',
    languageSwitchAccessibleLabel: 'View this site in Brazilian Portuguese',
    resume: 'Résumé as PDF',
    resumeAccessibleLabel: 'Open the résumé as PDF',
    email: 'Send an email',
    emailLabel: 'Email',
    copyEmail: 'Copy email address',
  },

  a11y: {
    reducedMotionNote: 'This site honours the reduced motion preference of your system.',
    keyboardNote: 'Every piece of content is reachable by keyboard.',
    domFirstNote: 'Every piece of diagram content exists as text on this page.',
    noScriptNote: 'This page works without JavaScript and without WebGL.',
  },
};
