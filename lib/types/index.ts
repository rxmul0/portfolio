/**
 * Ponto unico de importacao dos tipos de dominio.
 *
 * A divisao por arquivo segue o dominio, nao o consumidor: conteudo, topologia,
 * cena, qualidade e paleta mudam por motivos diferentes e em momentos diferentes.
 * Este barril existe para que o resto do projeto importe de `@/lib/types` sem
 * precisar conhecer essa divisao interna.
 *
 * Somente tipos: nenhum valor de runtime atravessa este modulo.
 */

export type { Vec3, Vec3Bounds } from './geometry';

export type { Locale, LocalizedText } from './localized';

export type {
  ContributionMetric,
  MetricDirection,
  NoiseLayer,
  ProjectCover,
  ProjectEntry,
  ProjectMedia,
  ProjectPeriod,
  ShortMention,
  YearMonth,
} from './content';

export type {
  EdgeProtocol,
  NodeKind,
  ResolvedTopology,
  Topology,
  TopologyEdge,
  TopologyNode,
  TopologyPhases,
  TopologyRef,
} from './topology';

export type {
  ChoreographyConfig,
  ChoreographyEasing,
  ChoreographyKeyframe,
  SceneState,
  SectionId,
} from './scene';

export type {
  DeviceCapabilities,
  PerfSample,
  QualitySettings,
  QualityTier,
} from './quality';

export type { Palette } from './palette';
