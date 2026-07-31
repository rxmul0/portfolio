/**
 * Orquestrador de Cascatas (requisitos 11.8 a 11.13).
 *
 * A garantia central nao e visual, e de conteudo: **nenhum caminho de execucao
 * pode deixar texto invisivel.** Interrupcao por saida do viewport, navegacao,
 * troca de tier, ativacao de movimento reduzido ou limite de concorrencia — em
 * todos, os elementos vao para o estado final.
 *
 * Por isso o orquestrador e agnostico de biblioteca de animacao. Ele recebe
 * `applyInitial` e `settle` como funcoes e cuida apenas da politica: ordem de
 * camada, teto de duracao, concorrencia e liquidacao. Amarrar isso ao GSAP
 * tornaria a politica impossivel de testar sem DOM — e e justamente a politica
 * que protege o conteudo.
 */

import {
  CASCADE_MAX_TOTAL_MS,
  MAX_CONCURRENT_CASCADES,
} from '@/lib/constants';
import type { A11yPreferences } from '@/lib/a11y/duration';
import { effectiveDuration } from '@/lib/a11y/duration';
import { resolveGranularity, staggerDelays } from './stagger';

/** Camadas na ordem de hierarquia de leitura (requisito 11.1). */
export const CASCADE_LAYERS = [
  'L0-eyebrow',
  'L1-title',
  'L2-metric',
  'L3-meta',
] as const;

export type CascadeLayer = (typeof CASCADE_LAYERS)[number];

/**
 * Peso de cada camada na janela total.
 *
 * Titulo e metrica recebem mais tempo porque sao onde o olho para; eyebrow e
 * metadados entram rapido, cumprindo funcao de moldura. Soma exatamente 1.
 */
const LAYER_WEIGHT: Readonly<Record<CascadeLayer, number>> = {
  'L0-eyebrow': 0.15,
  'L1-title': 0.35,
  'L2-metric': 0.3,
  'L3-meta': 0.2,
};

/** Unidade animavel: um elemento, ou um caractere dentro de um elemento. */
export interface CascadeUnit {
  readonly layer: CascadeLayer;
  readonly index: number;
}

export interface CascadeLayerSpec {
  /** Quantidade de elementos na camada. */
  readonly elementCount: number;
  /** Total de caracteres, usado para decidir granularidade (requisito 11.7). */
  readonly totalChars: number;
  readonly splitBy: 'char' | 'word' | 'line' | 'element';
}

export interface CascadeSpec {
  readonly id: string;
  readonly layers: Readonly<Partial<Record<CascadeLayer, CascadeLayerSpec>>>;
  readonly totalMs: number;
}

/** Plano de execucao: o que animar, quando. Dado puro, sem efeito. */
export interface CascadePlan {
  readonly id: string;
  readonly durationMs: number
  readonly steps: readonly {
    readonly layer: CascadeLayer;
    readonly unitIndex: number;
    readonly delayMs: number;
  }[];
}

/**
 * Plano de uma cascata, como funcao pura.
 *
 * Separado da execucao para que a ordem das camadas e o teto de duracao sejam
 * verificaveis sem tocar no DOM.
 */
export function planCascade(
  spec: CascadeSpec,
  prefs: A11yPreferences,
): CascadePlan {
  /**
   * Sob movimento reduzido a cascata tem duracao **zero**, e nao o teto geral de
   * 120 ms de `effectiveDuration`.
   *
   * A distincao e do requisito 16.5 e faz sentido: 120 ms e uma transicao curta
   * de mudanca de estado, que preserva a dica visual sem incomodar. Cascata e
   * outra coisa — e revelacao de conteudo. Escalonar a revelacao do texto, mesmo
   * em 120 ms, ainda e fazer o visitante esperar para ler, que e exatamente o que
   * a preferencia pede para nao acontecer.
   *
   * O plano continua existindo, com todos os passos em zero: a estrutura e a
   * mesma, apenas sem espera.
   */
  const total = prefs.reducedMotion
    ? 0
    : effectiveDuration(Math.min(spec.totalMs, CASCADE_MAX_TOTAL_MS), prefs);

  const steps: Array<CascadePlan['steps'][number]> = [];
  let cursor = 0;

  for (const layer of CASCADE_LAYERS) {
    const layerSpec = spec.layers[layer];

    if (!layerSpec || layerSpec.elementCount <= 0) {
      // Camada ausente nao consome tempo da linha: pular sem avancar o cursor e
      // o que impede um bloco sem metrica de esperar por uma animacao que nao
      // existe.
      continue;
    }

    const granularity = resolveGranularity(
      layerSpec.splitBy,
      layerSpec.totalChars,
    );

    const unitCount =
      granularity === 'char' ? layerSpec.totalChars : layerSpec.elementCount;

    const share = total * LAYER_WEIGHT[layer];
    const delays = staggerDelays(unitCount, {
      totalMs: share,
      ease: 'easeOut',
      from: 'start',
    });

    for (let i = 0; i < delays.length; i += 1) {
      steps.push({ layer, unitIndex: i, delayMs: cursor + delays[i]! });
    }

    cursor += share;
  }

  const durationMs = steps.reduce(
    (max, step) => Math.max(max, step.delayMs),
    0,
  );

  return {
    id: spec.id,
    // O teto e reafirmado aqui: soma de fatias com arredondamento nao deve
    // conseguir ultrapassar o limite do projeto.
    durationMs: Math.min(durationMs, CASCADE_MAX_TOTAL_MS),
    steps,
  };
}

/** Efeitos que o orquestrador delega ao chamador. */
export interface CascadeEffects {
  /** Aplica o estado inicial. Chamado somente com JavaScript ativo. */
  applyInitial(plan: CascadePlan): void;
  /** Executa a revelacao. Deve chamar `onComplete` ao terminar. */
  run(plan: CascadePlan, onComplete: () => void): void;
  /** Leva todos os elementos ao estado final imediatamente. */
  settle(plan: CascadePlan): void;
}

export interface CascadeHandle {
  readonly id: string;
  settle(): void;
}

export interface CascadeOrchestrator {
  play(spec: CascadeSpec): CascadeHandle;
  settleAll(): void;
  readonly activeCount: number;
  /** Ids ja executados; usado para garantir execucao unica por carregamento. */
  hasPlayed(id: string): boolean;
}

export function createCascadeOrchestrator(
  effects: CascadeEffects,
  getPreferences: () => A11yPreferences,
): CascadeOrchestrator {
  interface Active {
    readonly plan: CascadePlan;
    settled: boolean;
  }

  const active: Active[] = [];
  const played = new Set<string>();

  function settleEntry(entry: Active): void {
    if (entry.settled) {
      return;
    }
    entry.settled = true;
    effects.settle(entry.plan);

    const index = active.indexOf(entry);
    if (index >= 0) {
      active.splice(index, 1);
    }
  }

  return {
    get activeCount() {
      return active.length;
    },

    hasPlayed(id: string): boolean {
      return played.has(id);
    },

    play(spec: CascadeSpec): CascadeHandle {
      const prefs = getPreferences();
      const plan = planCascade(spec, prefs);

      played.add(spec.id);

      // Movimento reduzido: entrega o estado final sem linha de tempo. Nao ha
      // animacao para interromper depois, logo nada entra na lista de ativas.
      if (prefs.reducedMotion || plan.durationMs === 0) {
        effects.settle(plan);
        return { id: spec.id, settle: () => effects.settle(plan) };
      }

      // Limite de concorrencia: a mais antiga e liquidada antes de a nova
      // comecar, nunca descartada no meio (requisito 11.8).
      while (active.length >= MAX_CONCURRENT_CASCADES) {
        const oldest = active[0];
        if (!oldest) {
          break;
        }
        settleEntry(oldest);
      }

      const entry: Active = { plan, settled: false };
      active.push(entry);

      effects.applyInitial(plan);
      effects.run(plan, () => settleEntry(entry));

      return { id: spec.id, settle: () => settleEntry(entry) };
    },

    settleAll(): void {
      // Copia antes de iterar: `settleEntry` remove da lista original.
      for (const entry of [...active]) {
        settleEntry(entry);
      }
    },
  };
}
