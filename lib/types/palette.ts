/**
 * Tokens visuais.
 *
 * Cor de no vive no token, e nao na cena, para que contraste seja verificavel em
 * um lugar so (requisito 17) e para que trocar a paleta de um projeto nao exija
 * tocar em codigo de render (DA-03).
 */

import type { NodeKind } from './topology';

export interface Palette {
  /** Base escura do documento. */
  readonly bg: string;
  readonly surface: string;
  /** Contraste minimo de 4.5:1 contra `bg`. */
  readonly textPrimary: string;
  /** Contraste minimo de 4.5:1 contra `bg`; usado na Atribuicao, que e conteudo. */
  readonly textSecondary: string;
  /** Contraste minimo de 3:1 — vale para elemento grafico e indicador de foco. */
  readonly accent: string;
  /**
   * Mapa total por tipo de no: acrescentar um `NodeKind` sem cor e erro de
   * compilacao, nao no invisivel em producao.
   */
  readonly nodeByKind: Readonly<Record<NodeKind, string>>;
  /** Cor da aresta sem pulso passando; sustenta a opacidade minima de 0,18 (18.3). */
  readonly edgeBase: string;
  /** Cor do pulso e da emissao de borda dos nos. */
  readonly glow: string;
}
