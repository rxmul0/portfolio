/**
 * Atrasos da Cascata (requisitos 11.1 a 11.7, 11.12).
 *
 * A cascata existe para dar **hierarquia de leitura**, nao para decorar. Duas
 * regras vem disso e estao codificadas aqui:
 *
 * 1. O teto de duracao e absoluto. Nenhuma revelacao pode fazer o visitante
 *    esperar mais de `CASCADE_MAX_TOTAL_MS` para ler o texto, mesmo que o
 *    chamador peca mais.
 * 2. Granularidade por caractere e privilegio de texto curto. Acima de
 *    `CASCADE_MAX_CHAR_UNITS` caracteres numa camada, escalonar letra por letra
 *    deixa de ser leitura guiada e passa a ser ruido — alem de multiplicar nos
 *    de DOM.
 */

import {
  CASCADE_MAX_CHAR_UNITS,
  CASCADE_MAX_TOTAL_MS,
  CASCADE_MAX_UNITS,
} from '@/lib/constants';

/** Origem do escalonamento dentro da camada. */
export type StaggerOrigin = 'start' | 'center' | 'end';

export type StaggerEase = 'linear' | 'easeOut';

export interface StaggerOptions {
  /** Duracao solicitada; limitada ao teto do projeto. */
  readonly totalMs: number;
  readonly ease: StaggerEase;
  readonly from: StaggerOrigin;
}

/**
 * Atrasos por indice, em milissegundos.
 *
 * Entradas invalidas — quantidade negativa, nao inteira ou nao finita, duracao
 * nao positiva — resultam em lista de atrasos zerados do tamanho pedido, ou
 * vazia. Nao lanca excecao: uma cascata mal parametrizada precisa degradar para
 * "texto aparece imediatamente", nunca para "texto nunca aparece" (requisito
 * 11.12).
 *
 * @returns lista de `count` atrasos finitos em `[0, min(totalMs, teto)]`.
 */
export function staggerDelays(
  count: number,
  opts: StaggerOptions,
): readonly number[] {
  const n = normalizeCount(count);

  if (n === 0) {
    return [];
  }

  const total = normalizeTotal(opts.totalMs);

  if (total === 0 || n === 1) {
    return new Array<number>(n).fill(0);
  }

  // `n - 1` porque o ultimo elemento deve comecar exatamente no fim da janela:
  // dividir por `n` deixaria a cascata terminar antes do tempo pedido e tornaria
  // o teto inatingivel, o que confunde a leitura do teste de duracao.
  const lastIndex = n - 1;

  const raw = Array.from({ length: n }, (_, index) => {
    const position = originPosition(index, lastIndex, opts.from);
    return applyEase(position, opts.ease) * total;
  });

  return raw.map((value) => clampDelay(value, total));
}

/**
 * Posicao normalizada do indice dentro da camada, conforme a origem.
 *
 * Em `center`, a distancia e medida a partir do centro e normalizada pela maior
 * distancia possivel, o que produz uma sequencia simetrica em torno do indice
 * central — a propriedade que o requisito 11.5 cobra.
 */
function originPosition(
  index: number,
  lastIndex: number,
  from: StaggerOrigin,
): number {
  if (lastIndex === 0) {
    return 0;
  }

  switch (from) {
    case 'start':
      return index / lastIndex;
    case 'end':
      return (lastIndex - index) / lastIndex;
    case 'center': {
      const center = lastIndex / 2;
      const maxDistance = center === 0 ? 1 : center;
      return Math.abs(index - center) / maxDistance;
    }
  }
}

function applyEase(position: number, ease: StaggerEase): number {
  const x = Math.min(Math.max(position, 0), 1);

  if (ease === 'easeOut') {
    // Concentra os atrasos no inicio: os primeiros elementos entram mais juntos
    // e a cauda se espaca, o que le como aceleracao de leitura.
    return 1 - (1 - x) * (1 - x);
  }

  return x;
}

function normalizeCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }
  return Math.min(Math.floor(count), CASCADE_MAX_UNITS);
}

function normalizeTotal(totalMs: number): number {
  if (!Number.isFinite(totalMs) || totalMs <= 0) {
    return 0;
  }
  return Math.min(totalMs, CASCADE_MAX_TOTAL_MS);
}

function clampDelay(value: number, total: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), total);
}

/**
 * Granularidade efetiva de uma camada.
 *
 * Avaliada por camada, de forma independente: um titulo curto pode ser animado
 * por caractere enquanto o resumo do mesmo bloco e animado por elemento
 * (requisito 11.7).
 */
export function resolveGranularity(
  requested: 'char' | 'word' | 'line' | 'element',
  totalCharsInLayer: number,
): 'char' | 'word' | 'line' | 'element' {
  if (requested !== 'char') {
    return requested;
  }

  const chars = Number.isFinite(totalCharsInLayer) ? totalCharsInLayer : 0;

  return chars > CASCADE_MAX_CHAR_UNITS ? 'element' : 'char';
}
