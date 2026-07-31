/**
 * Provas de tipo dos modelos de dominio (tarefa 2.1).
 *
 * Nao ha comportamento de runtime para verificar aqui: os modulos de `lib/types`
 * so exportam tipos. Este arquivo e verificado por `tsc --noEmit` e reprova o
 * typecheck se uma garantia estrutural do design se perder — campo obrigatorio
 * que virou opcional, uniao discriminada que aceita forma invalida, ou campo
 * proibido que reapareceu no modelo.
 *
 * Cada `@ts-expect-error` e uma assercao negativa: se o erro deixar de ocorrer,
 * o typecheck falha. Importa pelo barril `@/lib/types` de proposito, exercitando
 * tambem a superficie publica dos tipos.
 */

import type {
  ChoreographyConfig,
  ChoreographyKeyframe,
  ContributionMetric,
  DeviceCapabilities,
  LocalizedText,
  Palette,
  PerfSample,
  ProjectEntry,
  ProjectMedia,
  QualitySettings,
  QualityTier,
  ResolvedTopology,
  SceneState,
  SectionId,
  ShortMention,
  Topology,
  TopologyNode,
  Vec3,
  Vec3Bounds,
} from '@/lib/types';

const label = {
  'pt-BR': 'endpoints migrados',
  en: 'migrated endpoints',
} satisfies LocalizedText;

const origin = { x: 0, y: 0, z: 0 } satisfies Vec3;
const unitBounds = {
  min: { x: -1, y: -1, z: -1 },
  max: { x: 1, y: 1, z: 1 },
} satisfies Vec3Bounds;

// --- ContributionMetric: uniao discriminada por `kind` (DA-10) ---

export const resolvedMetric = {
  kind: 'resolved',
  value: '37',
  label,
  direction: 'up',
} satisfies ContributionMetric;

export const pendingMetric = { kind: 'pending', label } satisfies ContributionMetric;

/** `value` e alcancavel apenas no ramo `resolved`; os dois ramos sempre tem rotulo. */
export function metricText(metric: ContributionMetric): string {
  return metric.kind === 'resolved' ? `${metric.value} ${metric.label.en}` : metric.label.en;
}

// @ts-expect-error - metrica pendente nao pode declarar valor resolvido
export const pendingWithValue: ContributionMetric = { kind: 'pending', label, value: '37' };

// --- ProjectEntry: cadeia de atribuicao obrigatoria (DA-09) ---

const project = {
  id: 'gol-osb-eks',
  order: 1,
  client: 'GOL Linhas Aereas',
  deliveredBy: 'Alest Consultoria',
  role: label,
  myContribution: [label],
  sector: label,
  title: label,
  summary: label,
  period: { start: '2022-03', end: 'present' },
  stack: ['TypeScript', 'Kubernetes'],
  contributionMetric: pendingMetric,
  supportingMetrics: [pendingMetric],
  topology: 'gol-osb-eks',
  media: { noise: { intensity: 0.35 } },
} satisfies ProjectEntry;

const withoutClient: Omit<ProjectEntry, 'client'> = project;
// @ts-expect-error - `client` e obrigatorio: a cadeia de atribuicao nao admite omissao (DA-09)
export const missingClient: ProjectEntry = withoutClient;

const withoutContribution: Omit<ProjectEntry, 'myContribution'> = project;
// @ts-expect-error - `myContribution` e obrigatorio (requisito 3.7)
export const missingContribution: ProjectEntry = withoutContribution;

// @ts-expect-error - o campo `confidential` foi removido do modelo (DA-12)
export const withConfidentialFlag: ProjectEntry = { ...project, confidential: true };

// @ts-expect-error - mes fora do calendario nao e competencia valida
export const invalidPeriod: ProjectEntry['period'] = { start: '2022-13', end: 'present' };

// --- ProjectMedia: capa opcional exige texto alternativo (DA-13, requisito 18.10) ---

export const mediaWithoutCover = { noise: { intensity: 0.2 } } satisfies ProjectMedia;

export const coverWithoutAlt: ProjectMedia = {
  noise: { intensity: 0.2 },
  // @ts-expect-error - capa declarada exige `alt` localizado
  cover: { src: '/cover.avif', width: 1200, height: 630 },
};

// --- ShortMention: sem topologia e sem View (requisito 6.9) ---

const mention = {
  id: 'ccm-group-monday',
  client: 'CCM Group',
  deliveredBy: 'Alest Consultoria',
  role: label,
  contribution: label,
} satisfies ShortMention;

// @ts-expect-error - mencao curta nao declara referencia de topologia
export const mentionWithTopology: ShortMention = { ...mention, topology: 'gol-osb-eks' };

// --- Topologia ---

const node = {
  id: 'ingress',
  kind: 'gateway',
  label,
  description: label,
  group: 'cluster',
  weight: 1,
} satisfies TopologyNode;

const topology = {
  id: 'site',
  nodes: [node],
  edges: [],
  layoutSeed: 1337,
} satisfies Topology;

export const resolvedTopology = {
  ...topology,
  positions: { ingress: origin },
  bounds: unitBounds,
  revealOrder: ['ingress'],
} satisfies ResolvedTopology;

// @ts-expect-error - aresta exige protocolo declarado
export const edgeWithoutProtocol: Topology['edges'][number] = {
  from: 'a',
  to: 'b',
  intensity: 1,
  bidirectional: false,
};

// --- Seccoes, estado de cena e coreografia ---

export const heroSection = 'hero' satisfies SectionId;
export const projectSection = 'project:gol-osb-eks' satisfies SectionId;

// @ts-expect-error - o bloco de contato e 'cta'; 'contact' nao pertence ao conjunto de seccoes
export const unknownSection: SectionId = 'contact';

export const sceneState = {
  cameraPosition: { x: 0, y: 0.4, z: 3 },
  cameraTarget: origin,
  expansion: 0,
  flowSpeed: 0,
  emphasis: 0.2,
  focusedNodeIndex: null,
} satisfies SceneState;

const firstKeyframe = {
  at: 0,
  cameraPosition: { x: 0, y: 0.4, z: 3 },
  cameraTarget: origin,
  expansion: 0,
  emphasis: 0.2,
  flowSpeed: 0,
  focusedNodeIndex: null,
} satisfies ChoreographyKeyframe;

const lastKeyframe = {
  ...firstKeyframe,
  at: 1,
  expansion: 1,
  emphasis: 0.8,
  flowSpeed: 0.9,
} satisfies ChoreographyKeyframe;

export const choreography = {
  id: 'hero',
  keyframes: [firstKeyframe, lastKeyframe],
  cameraPositionBounds: unitBounds,
  cameraTargetBounds: unitBounds,
  maxFlowSpeed: 1.2,
  easing: 'easeInOut',
} satisfies ChoreographyConfig;

// @ts-expect-error - coreografia exige ao menos 2 quadros-chave (requisito 10.15)
export const singleKeyframe: ChoreographyConfig = { ...choreography, keyframes: [firstKeyframe] };

// --- Qualidade e performance ---

export const tiers = ['T0', 'T1', 'T2', 'T3'] satisfies readonly QualityTier[];

export const settings = {
  dpr: [1, 2],
  antialias: true,
  bloom: true,
  grain: 'animated',
  shadowMap: false,
  maxInstancedPulses: 64,
  maxDrawCalls: 40,
} satisfies QualitySettings;

export const capabilities = {
  webgl2: true,
  devicePixelRatio: 2,
  deviceMemoryGb: null,
  hardwareConcurrency: 8,
  coarsePointer: false,
  saveData: false,
  maxTextureSize: 4096,
} satisfies DeviceCapabilities;

export const sample = { timestampMs: 0, frameMs: 16.6 } satisfies PerfSample;

export const palette = {
  bg: '#07090c',
  surface: '#101419',
  textPrimary: '#f2f5f7',
  textSecondary: '#b9c2cc',
  accent: '#5ad1c8',
  nodeByKind: {
    client: '#9fb3c8',
    edge: '#7fb0d8',
    gateway: '#5ad1c8',
    compute: '#6fd2a0',
    container: '#8fd06f',
    queue: '#d8c46f',
    database: '#d89a6f',
    storage: '#c58fd0',
    identity: '#d06f9a',
    observability: '#6f9ad0',
    external: '#8a94a3',
  },
  edgeBase: '#3a4450',
  glow: '#8ff0e6',
} satisfies Palette;

// --- Ausencias exigidas pelos requisitos 5.9 e 8.10 ---

/**
 * Nomes de campo que o modelo nao pode declarar: resultado de negocio de cliente
 * (requisito 5.9) e dado interno de ambiente (requisito 8.10).
 */
type ForbiddenFieldName =
  | 'revenue'
  | 'receita'
  | 'faturamento'
  | 'profit'
  | 'lucro'
  | 'roi'
  | 'gmv'
  | 'mau'
  | 'dau'
  | 'churn'
  | 'conversion'
  | 'conversionRate'
  | 'taxaConversao'
  | 'userBase'
  | 'baseUsuarios'
  | 'ticketMedio'
  | 'averageTicket'
  | 'transactionVolume'
  | 'volumeTransacionado'
  | 'arn'
  | 'accountId'
  | 'awsAccountId'
  | 'hostname'
  | 'endpoint'
  | 'apiKey'
  | 'accessKey'
  | 'secret'
  | 'secretKey'
  | 'token'
  | 'credential'
  | 'contractNumber'
  | 'numeroContrato';

/** `true` somente quando o tipo nao declara nenhum campo proibido. */
type HasNoForbiddenField<T> = [Extract<keyof T, ForbiddenFieldName>] extends [never] ? true : false;

export const projectEntryIsClean: HasNoForbiddenField<ProjectEntry> = true;
export const shortMentionIsClean: HasNoForbiddenField<ShortMention> = true;
export const topologyNodeIsClean: HasNoForbiddenField<TopologyNode> = true;
export const resolvedTopologyIsClean: HasNoForbiddenField<ResolvedTopology> = true;
export const contributionMetricIsClean: HasNoForbiddenField<ContributionMetric> = true;
