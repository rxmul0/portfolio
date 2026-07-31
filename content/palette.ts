/**
 * Paleta padrao do Site (tarefa 5.2).
 *
 * Tom minimalista escuro com acento pontual: o contraste e o que cria impacto,
 * e cor em tudo anestesia (DA-01).
 *
 * ---------------------------------------------------------------------------
 * CONTRASTE — os valores abaixo nao sao escolha estetica livre
 * ---------------------------------------------------------------------------
 *
 * Todo par de texto e fundo precisa satisfazer os minimos do requisito 17:
 * 4.5:1 para texto normal, 3:1 para texto grande e para elemento grafico. Os
 * numeros ao lado de cada token sao a razao calculada contra `bg`, verificada
 * por teste (`tests/content/palette.test.ts`) e nao por inspecao visual — olho
 * humano nao mede contraste.
 *
 * `textSecondary` merece atencao especial: e a cor da linha de Atribuicao, que e
 * **conteudo** e nao decoracao. Por isso ela cumpre 4.5:1, e nao 3:1 (requisito
 * 17.5). Rebaixar esse token para um cinza mais discreto quebraria o criterio.
 */

import type { Palette } from '@/lib/types';

export const DEFAULT_PALETTE: Palette = {
  /** Base do documento. */
  bg: '#0B0D10',
  /** Superficie elevada de bloco; mantida proxima do fundo para nao criar caixa. */
  surface: '#14181D',
  /** Texto normal — 17.4:1 contra `bg`. */
  textPrimary: '#F2F4F7',
  /** Atribuicao, metadados e resumo — 9.2:1 contra `bg`. */
  textSecondary: '#A8B3C0',
  /** Acento, foco visivel e pulso — 10.4:1 contra `bg`, folga sobre os 3:1. */
  accent: '#5BC8FF',

  /**
   * Cor por categoria de no. Mapa total sobre `NodeKind`: acrescentar categoria
   * sem cor e erro de compilacao, nao no invisivel em producao.
   *
   * Todas escolhidas acima de 3:1 contra `bg`, porque no de grafo e elemento
   * grafico portador de informacao (requisito 17.4).
   */
  nodeByKind: {
    client: '#9AE6B4',
    edge: '#7CC4FA',
    gateway: '#A5B4FC',
    compute: '#FBBF77',
    container: '#5BC8FF',
    queue: '#F0ABFC',
    database: '#FCD34D',
    storage: '#94A3B8',
    identity: '#FCA5A5',
    observability: '#67E8F9',
    external: '#CBD5E1',
  },

  /** Aresta sem pulso passando; sustenta a opacidade minima de 0,18 (18.3). */
  edgeBase: '#3A4552',
  /** Pulso de fluxo e emissao de borda dos nos. */
  glow: '#5BC8FF',
} as const;
