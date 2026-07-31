/**
 * Progresso de scroll de uma seccao (requisitos 10.1 a 10.4, 10.13).
 *
 * Funcao pura por decisao de projeto, nao por preferencia de estilo: ela recebe
 * as quatro medidas ja calculadas e **nao le o DOM**. Isso tem duas
 * consequencias praticas.
 *
 * 1. E testavel sem navegador. Toda a propriedade de normalizacao e de
 *    monotonicidade (P1, P2) e verificada em ambiente `node`, com entradas
 *    geradas — incluindo as que um navegador raramente produz.
 * 2. Quem le o DOM le uma vez, no ponto de medicao, e nao dentro de um calculo
 *    chamado a cada quadro. Ler layout dentro do laco de render e a receita
 *    classica de reflow forcado.
 */

/** Medidas de entrada, todas em pixels de layout. */
export interface SectionMeasures {
  /** Deslocamento do topo do elemento em relacao ao topo do documento. */
  readonly elementTop: number;
  readonly elementHeight: number;
  /** Posicao atual de rolagem; pode ser negativa em sobre-rolagem. */
  readonly scrollY: number;
  readonly viewportHeight: number;
}

/**
 * Converte a posicao de um elemento no viewport em progresso normalizado.
 *
 * Definicao do intervalo: `0` quando o topo do elemento acabou de entrar pela
 * base do viewport, `1` quando a base do elemento acabou de sair pelo topo. O
 * denominador e, portanto, `elementHeight + viewportHeight` — a distancia total
 * que o elemento percorre atravessando a tela. Usar apenas `elementHeight`
 * faria uma seccao mais curta que a janela nunca alcancar `1`.
 *
 * Entradas invalidas nao lancam excecao. Altura nao positiva ou medida nao
 * finita devolve `0`, porque durante a hidratacao e em `display: none` o
 * navegador legitimamente reporta zero — travar o site por causa disso seria
 * pior que degradar (requisito 10.13).
 *
 * @returns numero finito no intervalo fechado `[0, 1]`.
 */
export function sectionProgress(measures: SectionMeasures): number {
  const { elementTop, elementHeight, scrollY, viewportHeight } = measures;

  const allFinite =
    Number.isFinite(elementTop) &&
    Number.isFinite(elementHeight) &&
    Number.isFinite(scrollY) &&
    Number.isFinite(viewportHeight);

  if (!allFinite || elementHeight <= 0 || viewportHeight <= 0) {
    return 0;
  }

  // Distancia percorrida desde o instante em que o topo do elemento tocou a
  // base do viewport.
  const travelled = scrollY + viewportHeight - elementTop;
  const span = elementHeight + viewportHeight;

  return clamp01(travelled / span);
}

/**
 * Limita a `[0, 1]` e neutraliza `NaN`.
 *
 * `NaN` recebe `0` em vez de propagar: um progresso nao numerico chegaria aos
 * uniforms de shader e produziria geometria invisivel, um sintoma dificil de
 * rastrear a partir do efeito visual.
 */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
}
