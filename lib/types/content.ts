/**
 * Tipos do acervo: Projeto_Comentado e Mencao_Curta.
 *
 * Duas ausencias sao intencionais e verificadas em build:
 *
 * 1. Nenhum campo de resultado de negocio de cliente — receita, faturamento,
 *    base de usuarios, ticket medio, volume transacionado ou taxa de conversao.
 *    O ganho de negocio pertence ao cliente e a consultoria; o eixo da metrica
 *    aqui e a contribuicao individual (DA-10, requisito 5.9).
 * 2. Nenhum campo de dado interno de ambiente — credencial, chave, segredo, ARN,
 *    identificador de conta, hostname interno, endpoint de cliente ou numero de
 *    contrato. A citacao nominal e autorizada; o ambiente do cliente nao e
 *    publicado (DA-12, requisito 8.10).
 */

import type { LocalizedText } from './localized';
import type { TopologyRef } from './topology';

export type { Locale, LocalizedText } from './localized';

/** Direcao de leitura da metrica: melhor, menor ou neutra. Nunca juizo de valor de negocio. */
export type MetricDirection = 'up' | 'down' | 'neutral';

/**
 * Metrica de contribuicao individual.
 *
 * Uniao discriminada por `kind` para que "ainda nao levantei esse numero" seja
 * um estado legitimo do dado, e nao string vazia: o bloco renderiza o rotulo com
 * marcacao de pendencia e nunca sai vazio (requisitos 5.2 a 5.4). Trocar
 * `pending` por `resolved` acrescenta `value` e `direction` sem trocar de
 * componente.
 */
export type ContributionMetric =
  | {
      readonly kind: 'resolved';
      /** Numero ja formatado como texto, ex.: "37 endpoints". Sem valor monetario (5.6). */
      readonly value: string;
      readonly label: LocalizedText;
      readonly direction: MetricDirection;
    }
  | {
      readonly kind: 'pending';
      readonly label: LocalizedText;
    };

/** Mes do calendario, para tornar o formato do periodo verificavel no tipo. */
type Month = '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10' | '11' | '12';

/** Competencia no formato `AAAA-MM`. */
export type YearMonth = `${number}-${Month}`;

/** Periodo de atuacao; `present` distingue projeto em curso de data futura inventada. */
export interface ProjectPeriod {
  readonly start: YearMonth;
  readonly end: YearMonth | 'present';
}

/** Camada de textura sempre presente: e o acabamento do bloco, nao decoracao opcional. */
export interface NoiseLayer {
  /** Intensidade em [0,1]; o teto real por tier vem do PerfGovernor. */
  readonly intensity: number;
}

/**
 * Capa opcional. Hoje sempre ausente (DA-13): nao existe print liberado e a
 * Topologia carrega toda a narrativa visual. Mantida para evolucao — quando uma
 * imagem for liberada, entra aqui sem refatorar o bloco.
 */
export interface ProjectCover {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Obrigatorio quando a capa existe, nos dois idiomas (requisito 18.10). */
  readonly alt: LocalizedText;
}

export interface ProjectMedia {
  readonly noise: NoiseLayer;
  readonly cover?: ProjectCover;
}

/**
 * Projeto comentado.
 *
 * Nao se chama `CaseStudy` porque "case study" promete propriedade do problema e
 * do resultado, e profundidade de pagina inteira — nada disso se aplica a
 * trabalho entregue dentro de uma consultoria (DA-09, DA-11).
 */
export interface ProjectEntry {
  /** Slug estavel, identico nos dois idiomas. */
  readonly id: string;
  /** Posicao no contador "NN / TT"; forma exatamente 1..5 sem lacuna (requisito 6.5). */
  readonly order: number;

  // --- Cadeia de atribuicao (DA-09): obrigatoria e toda renderizada ---
  /**
   * Cliente final. Campo textual unico, sem par localizado, porque nome proprio
   * e renderizado identico caractere a caractere nas duas rotas (requisito 4.7).
   * Se um cliente precisar ser anonimizado, este mesmo campo recebe a descricao
   * de setor, sem mudanca de esquema (DA-12, requisito 4.4).
   */
  readonly client: string;
  /** Quem entregou, ex.: "Alest Consultoria" — renderizado como "via ..." (3.5). */
  readonly deliveredBy: string;
  /** Papel especifico, nao narrativo. Localizado porque descreve funcao, nao nome. */
  readonly role: LocalizedText;
  /** O que ELE fez, em primeira pessoa e verificavel. Ao menos 1 item (3.7). */
  readonly myContribution: readonly LocalizedText[];

  readonly sector: LocalizedText;
  readonly title: LocalizedText;
  /** 1 a 2 frases sobre o projeto, sem apropriacao de resultado do cliente. */
  readonly summary: LocalizedText;
  readonly period: ProjectPeriod;
  readonly stack: readonly string[];

  /** Manchete do bloco: contribuicao dele, nunca resultado de negocio do cliente. */
  readonly contributionMetric: ContributionMetric;
  readonly supportingMetrics: readonly ContributionMetric[];

  /** Topologia e a unica camada visual obrigatoria (DA-13). */
  readonly topology: TopologyRef;
  readonly media: ProjectMedia;
}

/**
 * Mencao curta (CCM Group, Gut Agency): amplitude de atuacao sem cena 3D nem
 * orcamento de GPU.
 *
 * A ausencia de campo de topologia e de View e estrutural, nao convencao: o tipo
 * torna impossivel uma mencao declarar cena (requisito 6.9). Fica fora da
 * numeracao do acervo por nao ter `order`.
 */
export interface ShortMention {
  readonly id: string;
  readonly client: string;
  readonly deliveredBy: string;
  readonly role: LocalizedText;
  /** Exatamente uma linha, primeira pessoa do singular (requisito 3.3). */
  readonly contribution: LocalizedText;
}
