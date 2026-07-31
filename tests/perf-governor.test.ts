import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { effectiveDuration, type A11yPreferences } from '@/lib/a11y/duration';
import {
  REDUCED_MOTION_MAX_MS,
  TIER_DEGRADE_BUDGET_MS,
  TIER_PROMOTE_STABLE_MS,
} from '@/lib/constants';
import {
  createPerfGovernor,
  initialTier,
  tierDistance,
} from '@/lib/perf/governor';
import type { DeviceCapabilities, PerfSample, QualityTier } from '@/lib/types';

/**
 * Propriedades P10 e P7.
 *
 * Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8,
 * 16.2, 16.3, 16.4
 *
 * A propriedade central e a de nao oscilacao. Qualidade que sobe e desce
 * repetidamente e pior que qualidade baixa estavel, porque a troca chama atencao
 * para si e o visitante percebe o site como instavel — mesmo que a media de
 * quadros esteja melhor.
 */

const arbCapabilities: fc.Arbitrary<DeviceCapabilities> = fc.record({
  webgl2: fc.boolean(),
  devicePixelRatio: fc.double({ min: 1, max: 4, noNaN: true }),
  deviceMemoryGb: fc.oneof(
    fc.constant(null),
    fc.double({ min: 0.5, max: 16, noNaN: true }),
  ),
  hardwareConcurrency: fc.integer({ min: 1, max: 32 }),
  coarsePointer: fc.boolean(),
  saveData: fc.boolean(),
  maxTextureSize: fc.constantFrom(1024, 2048, 4096, 8192),
});

/** Sequencia com timestamps nao decrescentes, como o ticker realmente produz. */
const arbSampleSequence: fc.Arbitrary<readonly PerfSample[]> = fc
  .array(
    fc.record({
      gap: fc.double({ min: 1, max: 60, noNaN: true }),
      frameMs: fc.double({ min: 1, max: 90, noNaN: true }),
    }),
    { minLength: 1, maxLength: 400 },
  )
  .map((steps) => {
    let timestampMs = 0;
    return steps.map((step) => {
      timestampMs += step.gap;
      return { timestampMs, frameMs: step.frameMs };
    });
  });

describe('initialTier', () => {
  it('sem WebGL 2 ou com economia de dados resolve T0', () => {
    fc.assert(
      fc.property(arbCapabilities, fc.boolean(), (caps, reducedMotion) => {
        if (!caps.webgl2 || caps.saveData) {
          expect(initialTier(caps, reducedMotion)).toBe('T0');
        }
      }),
    );
  });

  it('P10: movimento reduzido nunca resolve tier com movimento ambiente', () => {
    fc.assert(
      fc.property(arbCapabilities, (caps) => {
        const tier = initialTier(caps, true);

        expect(['T0', 'T1']).toContain(tier);
      }),
    );
  });
});

describe('PerfGovernor.observe', () => {
  const goodCaps: DeviceCapabilities = {
    webgl2: true,
    devicePixelRatio: 2,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
    coarsePointer: false,
    saveData: false,
    maxTextureSize: 4096,
  };

  it('P10: nunca salta mais de um nivel por amostra', () => {
    fc.assert(
      fc.property(arbSampleSequence, (samples) => {
        const governor = createPerfGovernor({
          capabilities: goodCaps,
          reducedMotion: false,
        });

        let previous: QualityTier = governor.tier;

        for (const sample of samples) {
          const next = governor.observe(sample);
          expect(tierDistance(previous, next)).toBeLessThanOrEqual(1);
          previous = next;
        }
      }),
    );
  });

  it('P10: no maximo 2 trocas em qualquer janela de estabilidade', () => {
    fc.assert(
      fc.property(arbSampleSequence, (samples) => {
        const governor = createPerfGovernor({
          capabilities: goodCaps,
          reducedMotion: false,
        });

        const switches: number[] = [];
        let previous: QualityTier = governor.tier;

        for (const sample of samples) {
          const next = governor.observe(sample);
          if (next !== previous) {
            switches.push(sample.timestampMs);
            previous = next;
          }
        }

        for (const start of switches) {
          const inWindow = switches.filter(
            (t) => t >= start && t - start < TIER_PROMOTE_STABLE_MS,
          );
          expect(inWindow.length).toBeLessThanOrEqual(2);
        }
      }),
    );
  });

  it('degrada quando a mediana estoura o orcamento de quadro', () => {
    const governor = createPerfGovernor({
      capabilities: goodCaps,
      reducedMotion: false,
    });

    const start = governor.tier;
    let tier = start;

    // Quadros consistentemente acima do orcamento.
    for (let i = 1; i <= 20; i += 1) {
      tier = governor.observe({
        timestampMs: i * 30,
        frameMs: TIER_DEGRADE_BUDGET_MS + 15,
      });
    }

    expect(tierDistance(start, tier)).toBeGreaterThanOrEqual(1);
  });

  it('nao promove antes do tempo de estabilidade exigido', () => {
    const governor = createPerfGovernor({
      capabilities: { ...goodCaps, hardwareConcurrency: 2, deviceMemoryGb: 2 },
      reducedMotion: false,
    });

    const start = governor.tier;
    let tier = start;

    // Quadros saudaveis, mas por menos tempo que a janela de promocao.
    for (let i = 1; i <= 30; i += 1) {
      tier = governor.observe({ timestampMs: i * 16, frameMs: 8 });
    }

    expect(tier).toBe(start);
  });

  it('ignora amostra com duracao invalida', () => {
    const governor = createPerfGovernor({
      capabilities: goodCaps,
      reducedMotion: false,
    });

    const before = governor.tier;

    expect(governor.observe({ timestampMs: 10, frameMs: Number.NaN })).toBe(before);
    expect(governor.observe({ timestampMs: 20, frameMs: 0 })).toBe(before);
    expect(governor.observe({ timestampMs: 30, frameMs: -5 })).toBe(before);
  });
});

describe('effectiveDuration', () => {
  const arbPrefs: fc.Arbitrary<A11yPreferences> = fc.record({
    reducedMotion: fc.boolean(),
    reducedTransparency: fc.boolean(),
    forcedColors: fc.boolean(),
    prefersDark: fc.boolean(),
  });

  it('P7: movimento reduzido limita toda duracao ao teto', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100_000, noNaN: true }),
        arbPrefs,
        (requested, prefs) => {
          const result = effectiveDuration(requested, {
            ...prefs,
            reducedMotion: true,
          });

          expect(result).toBeLessThanOrEqual(REDUCED_MOTION_MAX_MS);
          expect(result).toBeGreaterThanOrEqual(0);
          expect(Number.isFinite(result)).toBe(true);
        },
      ),
    );
  });

  it('P7: sem movimento reduzido preserva a duracao solicitada', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 100_000, noNaN: true }),
        arbPrefs,
        (requested, prefs) => {
          const result = effectiveDuration(requested, {
            ...prefs,
            reducedMotion: false,
          });

          expect(result).toBe(requested);
        },
      ),
    );
  });

  it('entrada invalida devolve zero em vez de animacao que nunca conclui', () => {
    const prefs: A11yPreferences = {
      reducedMotion: false,
      reducedTransparency: false,
      forcedColors: false,
      prefersDark: true,
    };

    for (const invalid of [Number.NaN, Number.POSITIVE_INFINITY, -1, 0]) {
      expect(effectiveDuration(invalid, prefs)).toBe(0);
    }
  });
});
