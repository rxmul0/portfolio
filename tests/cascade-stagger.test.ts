import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  resolveGranularity,
  staggerDelays,
  type StaggerOptions,
} from '@/lib/cascade/stagger';
import {
  CASCADE_MAX_CHAR_UNITS,
  CASCADE_MAX_TOTAL_MS,
  CASCADE_MAX_UNITS,
} from '@/lib/constants';

/**
 * Propriedade P6 sobre `staggerDelays`.
 *
 * Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.12
 *
 * O teto de duracao e a propriedade que mais protege o visitante: sem ele, uma
 * duracao mal escolhida em um componente novo fara alguem esperar para ler o
 * texto — e esperar para ler e o oposto do que a cascata deveria oferecer.
 */

const arbCount = fc.integer({ min: 0, max: CASCADE_MAX_UNITS });

const arbOptions: fc.Arbitrary<StaggerOptions> = fc.record({
  totalMs: fc.double({ min: 1, max: 5000, noNaN: true }),
  ease: fc.constantFrom('linear', 'easeOut' as const),
  from: fc.constantFrom('start', 'center', 'end' as const),
});

describe('staggerDelays', () => {
  it('P6: quantidade correta, valores finitos e dentro do teto', () => {
    fc.assert(
      fc.property(arbCount, arbOptions, (count, opts) => {
        const delays = staggerDelays(count, opts);
        const ceiling = Math.min(opts.totalMs, CASCADE_MAX_TOTAL_MS);

        expect(delays).toHaveLength(count);

        for (const delay of delays) {
          expect(Number.isFinite(delay)).toBe(true);
          expect(delay).toBeGreaterThanOrEqual(0);
          expect(delay).toBeLessThanOrEqual(ceiling);
        }
      }),
    );
  });

  it('P6: origem no inicio produz sequencia nao decrescente', () => {
    fc.assert(
      fc.property(
        arbCount,
        fc.double({ min: 1, max: 5000, noNaN: true }),
        fc.constantFrom('linear', 'easeOut' as const),
        (count, totalMs, ease) => {
          const delays = staggerDelays(count, { totalMs, ease, from: 'start' });

          for (let i = 1; i < delays.length; i += 1) {
            expect(delays[i]!).toBeGreaterThanOrEqual(delays[i - 1]!);
          }
        },
      ),
    );
  });

  it('P6: origem no centro produz sequencia simetrica', () => {
    fc.assert(
      fc.property(
        arbCount,
        fc.double({ min: 1, max: 5000, noNaN: true }),
        (count, totalMs) => {
          const delays = staggerDelays(count, {
            totalMs,
            ease: 'linear',
            from: 'center',
          });

          for (let i = 0; i < delays.length; i += 1) {
            const mirrored = delays.length - 1 - i;
            expect(delays[i]!).toBeCloseTo(delays[mirrored]!, 9);
          }
        },
      ),
    );
  });

  it('P6: nunca excede o teto absoluto do projeto, mesmo com duracao exagerada', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: CASCADE_MAX_UNITS }),
        fc.double({ min: CASCADE_MAX_TOTAL_MS, max: 1e6, noNaN: true }),
        (count, totalMs) => {
          const delays = staggerDelays(count, {
            totalMs,
            ease: 'linear',
            from: 'start',
          });

          expect(Math.max(...delays)).toBeLessThanOrEqual(CASCADE_MAX_TOTAL_MS);
        },
      ),
    );
  });

  it('quantidade zero devolve lista vazia sem lancar', () => {
    expect(
      staggerDelays(0, { totalMs: 500, ease: 'linear', from: 'start' }),
    ).toEqual([]);
  });

  it('entrada invalida degrada para atraso zero, nunca para conteudo oculto', () => {
    const invalid: readonly number[] = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      -1,
      -0.5,
    ];

    for (const totalMs of invalid) {
      const delays = staggerDelays(5, { totalMs, ease: 'linear', from: 'start' });

      expect(delays).toHaveLength(5);
      expect(delays.every((d) => d === 0)).toBe(true);
    }

    for (const count of invalid) {
      expect(
        staggerDelays(count, { totalMs: 500, ease: 'linear', from: 'start' }),
      ).toEqual([]);
    }
  });
});

describe('resolveGranularity', () => {
  it('P6: por caractere apenas em camada curta', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 500 }), (chars) => {
        const resolved = resolveGranularity('char', chars);

        expect(resolved).toBe(chars > CASCADE_MAX_CHAR_UNITS ? 'element' : 'char');
      }),
    );
  });

  it('preserva granularidade que nao seja por caractere', () => {
    for (const requested of ['word', 'line', 'element'] as const) {
      expect(resolveGranularity(requested, 5000)).toBe(requested);
    }
  });
});
