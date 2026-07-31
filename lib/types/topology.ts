/**
 * Tipos da Topologia: o grafo conceitual de arquitetura que e a unica camada
 * visual obrigatoria de projeto (DA-13).
 *
 * Nenhum campo aqui descreve recurso de ambiente real. Nao existe campo de ARN,
 * identificador de conta, hostname, endpoint ou nome de fila/tabela: o grafo
 * comunica o padrao arquitetural, nao reproduz o ambiente do cliente (DA-12,
 * requisitos 4.3 e 8.10).
 */

import type { Vec3, Vec3Bounds } from './geometry';
import type { LocalizedText } from './localized';

/**
 * Categoria de servico do no. Uniao fechada porque cada categoria tem cor na
 * `Palette` e geometria base na cena — o limite de 8 geometrias base (requisito
 * 14.9) so e verificavel se o conjunto de tipos for finito e conhecido.
 */
export type NodeKind =
  | 'client'
  | 'edge'
  | 'gateway'
  | 'compute'
  | 'container'
  | 'queue'
  | 'database'
  | 'storage'
  | 'identity'
  | 'observability'
  | 'external';

/** No do grafo. */
export interface TopologyNode {
  readonly id: string;
  readonly kind: NodeKind;
  /** Rotulo curto exibido no grafo: no maximo 40 caracteres por idioma (4.3). */
  readonly label: LocalizedText;
  /**
   * Texto que o Espelho_DOM entrega ao leitor de tela. Obrigatorio porque o
   * canvas nunca pode ser a unica fonte da informacao (requisito 15).
   */
  readonly description: LocalizedText;
  /**
   * Agrupamento visual conceitual (ex.: "VPC", "cluster", "camada de dados").
   * Nunca o nome real de uma conta, VPC ou cluster de cliente (DA-12).
   */
  readonly group?: string;
  /** Escala visual do no, 0.5 a 2. */
  readonly weight: number;
}

/** Protocolo da aresta. Fechado: define o estilo de traco e o rotulo do espelho. */
export type EdgeProtocol =
  | 'https'
  | 'soap'
  | 'rest'
  | 'grpc'
  | 'sqs'
  | 'sns'
  | 'jdbc'
  | 'internal';

/** Aresta dirigida do grafo; `from` e `to` precisam existir em `nodes` (9.10). */
export interface TopologyEdge {
  readonly from: string;
  readonly to: string;
  readonly protocol: EdgeProtocol;
  /** Volume relativo em [0,1]; controla densidade de pulsos, nao volume real de trafego. */
  readonly intensity: number;
  readonly bidirectional: boolean;
}

/**
 * Par de estados da narrativa antes/depois (ex.: OSB monolitico -> pods em EKS).
 * Sao chaves de dicionario/rotulo conceitual, nao nomes de ambiente.
 */
export interface TopologyPhases {
  readonly before: string;
  readonly after: string;
}

/** Grafo autoral, como escrito nos arquivos de conteudo. */
export interface Topology {
  readonly id: string;
  readonly nodes: readonly TopologyNode[];
  readonly edges: readonly TopologyEdge[];
  readonly phases?: TopologyPhases;
  /**
   * Unica fonte de aleatoriedade do layout. Existe para que o layout seja
   * identico entre builds (requisito 9.2): o construtor nao le relogio,
   * processo nem variavel de ambiente.
   */
  readonly layoutSeed: number;
}

/** Referencia de projeto para uma Topologia; resolvida no build (9.12). */
export type TopologyRef = Topology['id'];

/**
 * Produto do pre-calculo em build time, consumido pelo runtime sem recalculo.
 *
 * As posicoes ficam no dado, e nao na cena, porque o layout e deterministico e
 * caro: calcular uma vez no build e o que permite comparar captura de tela
 * entre execucoes (requisito 18.8).
 */
export interface ResolvedTopology extends Topology {
  /** Uma entrada por no de `nodes`, dentro do volume normalizado. */
  readonly positions: Readonly<Record<string, Vec3>>;
  /** Contido em [-1,1] nos tres eixos. */
  readonly bounds: Vec3Bounds;
  /** Permutacao de `nodes.map(n => n.id)`, ordenada por profundidade (9.7, 9.8). */
  readonly revealOrder: readonly string[];
}
