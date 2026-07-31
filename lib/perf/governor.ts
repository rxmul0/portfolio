/**
 * Governanca de performance por Tier, com histerese (requisitos 13.1 a 13.11).
 *
 * A politica em uma frase: **degrada rapido, promove devagar.**
 *
 * A assimetria e deliberada. Um quadro engasgado e visivel e custa mais ao
 * visitante do que perder um efeito de bloom; ja promover cedo devolve o efeito
 * e, se o aparelho nao aguentar, produz oscilacao de qualidade — que e pior que
 * qualidade baixa estavel, porque chama atencao para si.
 *
 * Duas garantias que o teste de propriedade cobra (P10): nunca mais de um nivel
 * por amostra, e no maximo 2 trocas em qualquer janela de estabilidade.
 */

import {
  PERF_WINDOW,
  TIER_DEGRADE_BUDGET_MS,
  TIER_PROMOTE_STABLE_MS,
} from '@/lib/constants';
import type {
  DeviceCapabilities,
  PerfSample,
  QualitySettings,
  QualityTier,
} from '@/lib/types';

/** Ordem crescente de qualidade; a posicao no array e o nivel. */
const TIER_ORDER: readonly QualityTier[] = ['T0', 'T1', 'T2', 'T3'];

/** Amostras minimas antes de decidir qualquer troca. */
const MIN_SAMPLES = 12;

export interface GovernorOptions {
  readonly capabilities: DeviceCapabilities;
  readonly reducedMotion: boolean;
}

/**
 * Tier inicial a partir das capacidades do dispositivo.
 *
 * `saveData` derruba para T0 sem discussao: e preferencia explicita do
 * visitante por economizar dados, e baixar um pacote de WebGL contra essa
 * escolha seria desrespeitar o pedido dele, nao otimizar.
 */
export function initialTier(
  caps: DeviceCapabilities,
  reducedMotion: boolean,
): QualityTier {
  if (caps.saveData || !caps.webgl2) {
    return 'T0';
  }

  const memory = caps.deviceMemoryGb;
  const cores = Number.isFinite(caps.hardwareConcurrency)
    ? caps.hardwareConcurrency
    : 2;

  // Memoria ausente nao degrada: a API nao existe em todo navegador, e tratar
  // ausencia como pouca memoria puniria Safari por omissao de API.
  const lowMemory = memory !== null && memory <= 2;
  const lowCores = cores <= 2;

  let tier: QualityTier;

  if (lowMemory && lowCores) {
    tier = 'T1';
  } else if (lowMemory || lowCores || caps.maxTextureSize < 2048) {
    tier = 'T2';
  } else {
    tier = 'T3';
  }

  return reducedMotion ? withoutAmbientMotion(tier) : tier;
}

/**
 * Sob movimento reduzido, o tier nunca habilita movimento ambiente.
 *
 * A cena continua visivel em pose estatica: desligar o canvas inteiro seria
 * remover conteudo, e o requisito 16.7 pede pose legivel, nao ausencia.
 */
export function withoutAmbientMotion(tier: QualityTier): QualityTier {
  return tier === 'T0' ? 'T0' : 'T1';
}

/**
 * Governador com janela movel.
 *
 * Implementado como fabrica de closure, e nao como classe, porque o estado e
 * pequeno e privado e a interface e uma unica operacao. Cada instancia carrega
 * a propria janela, o que permite testar sequencias independentes em paralelo.
 */
export interface PerfGovernor {
  readonly tier: QualityTier;
  observe(sample: PerfSample): QualityTier;
  settings(): QualitySettings;
}

export function createPerfGovernor(opts: GovernorOptions): PerfGovernor {
  let tier = initialTier(opts.capabilities, opts.reducedMotion);
  let stableSince: number | null = null;
  const window: PerfSample[] = [];

  /** Trocas recentes, para o teto de 2 por janela de estabilidade. */
  let switchTimestamps: number[] = [];

  function recordSwitch(timestampMs: number): void {
    switchTimestamps.push(timestampMs);
    switchTimestamps = switchTimestamps.filter(
      (t) => timestampMs - t < TIER_PROMOTE_STABLE_MS,
    );
  }

  function switchesInWindow(timestampMs: number): number {
    return switchTimestamps.filter(
      (t) => timestampMs - t < TIER_PROMOTE_STABLE_MS,
    ).length;
  }

  return {
    get tier() {
      return tier;
    },

    observe(sample: PerfSample): QualityTier {
      if (!Number.isFinite(sample.frameMs) || sample.frameMs <= 0) {
        return tier;
      }

      window.push(sample);
      if (window.length > PERF_WINDOW) {
        window.shift();
      }

      if (window.length < MIN_SAMPLES) {
        return tier;
      }

      const median = medianFrameMs(window);
      const now = sample.timestampMs;
      const overBudget = median > TIER_DEGRADE_BUDGET_MS;

      if (overBudget) {
        stableSince = null;

        // Teto de trocas protege contra oscilacao quando a carga fica na
        // fronteira do orcamento.
        if (tier !== 'T0' && switchesInWindow(now) < 2) {
          tier = stepDown(tier);
          recordSwitch(now);
        }
      } else {
        if (stableSince === null) {
          stableSince = now;
        }

        const stableFor = now - stableSince;

        if (
          stableFor >= TIER_PROMOTE_STABLE_MS &&
          tier !== 'T3' &&
          switchesInWindow(now) < 2
        ) {
          tier = stepUp(tier);
          recordSwitch(now);
          stableSince = now;
        }
      }

      if (opts.reducedMotion) {
        tier = withoutAmbientMotion(tier);
      }

      return tier;
    },

    settings(): QualitySettings {
      return settingsForTier(tier);
    },
  };
}

/** Mediana sem mutar a janela original. */
export function medianFrameMs(samples: readonly PerfSample[]): number {
  if (samples.length === 0) {
    return 0;
  }

  const sorted = samples.map((s) => s.frameMs).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[middle]!;
  }

  return (sorted[middle - 1]! + sorted[middle]!) / 2;
}

export function stepDown(tier: QualityTier): QualityTier {
  const index = TIER_ORDER.indexOf(tier);
  return TIER_ORDER[Math.max(index - 1, 0)]!;
}

export function stepUp(tier: QualityTier): QualityTier {
  const index = TIER_ORDER.indexOf(tier);
  return TIER_ORDER[Math.min(index + 1, TIER_ORDER.length - 1)]!;
}

/** Distancia em niveis entre dois tiers; usada pelo teste de nao salto. */
export function tierDistance(a: QualityTier, b: QualityTier): number {
  return Math.abs(TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b));
}

/**
 * Configuracao de render por Tier.
 *
 * `shadowMap` e `false` em todos os tiers por decisao de projeto: sombra custa
 * um passe extra e nao ajuda a legibilidade de um diagrama — o volume dos nos
 * vem do sombreamento de borda, que e praticamente gratuito (requisito 13.11).
 */
export function settingsForTier(tier: QualityTier): QualitySettings {
  switch (tier) {
    case 'T0':
      return {
        dpr: [1, 1],
        antialias: false,
        bloom: false,
        grain: 'off',
        shadowMap: false,
        maxInstancedPulses: 0,
        maxDrawCalls: 0,
      };
    case 'T1':
      return {
        dpr: [1, 1],
        antialias: false,
        bloom: false,
        grain: 'static',
        shadowMap: false,
        maxInstancedPulses: 24,
        maxDrawCalls: 40,
      };
    case 'T2':
      return {
        dpr: [1, 1.5],
        antialias: true,
        bloom: false,
        grain: 'animated',
        shadowMap: false,
        maxInstancedPulses: 64,
        maxDrawCalls: 55,
      };
    case 'T3':
      return {
        dpr: [1, 2],
        antialias: true,
        bloom: true,
        grain: 'animated',
        shadowMap: false,
        maxInstancedPulses: 128,
        maxDrawCalls: 70,
      };
  }
}
