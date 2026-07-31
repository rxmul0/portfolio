import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { sectionProgress, type SectionMeasures } from '@/lib/scroll/progress';

/**
 * Propriedades P1 e P2 sobre `sectionProgress`.
 *
 * Validates: Requirements 10.2, 10.3, 10.4, 10.13
 *
 * O gerador inclui deliberadamente valores que um navegador raramente produz —
 * scroll negativo de sobre-rolagem no iOS, alturas absurdas, medidas
 * fracionarias de zoom. O objetivo nao e realismo: e garantir que nenhuma
 * combinacao produza `NaN` chegando aos uniforms de shader, onde a falha se
 * manifesta como geometria invisivel e fica dificil de rastrear.
 */

/** Medidas plausiveis de layout, incluindo casos de borda legitimos. */
const arbMeasures = fc.record<SectionMeasures>({
  elementTop: fc.double({ min: -50_000, max: 500_000, noNaN: true }),
  elementHeight: fc.double({ min: 1, max: 100_000, noNaN: true }),
  scrollY: fc.double({ min: -10_000, max: 1_000_000, noNaN: true }),
  viewportHeight: fc.double({ min: 1, max: 20_000, noNaN: true }),
});

describe('sectionProgress', () => {
  it('P1: progresso permanece finito e dentro de [0,1]', () => {
    fc.assert(
      fc.property(arbMeasures, (measures) => {
        const p = sectionProgress(measures);

        expect(Number.isFinite(p)).toBe(true);
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThanOrEqual(1);
      }),
    );
  });

  it('P2: progresso e monotonico nao decrescente na posicao de rolagem', () => {
    fc.assert(
      fc.property(
        arbMeasures,
        fc.double({ min: 0, max: 100_000, noNaN: true }),
        (measures, advance) => {
          const before = sectionProgress(measures);
          const after = sectionProgress({
            ...measures,
            scrollY: measures.scrollY + advance,
          });

          expect(after).toBeGreaterThanOrEqual(before);
        },
      ),
    );
  });

  it('devolve 0 para medida nao positiva ou nao finita, sem lancar', () => {
    const degenerate: readonly Partial<SectionMeasures>[] = [
      { elementHeight: 0 },
      { elementHeight: -10 },
      { viewportHeight: 0 },
      { viewportHeight: -1 },
      { scrollY: Number.NaN },
      { elementTop: Number.POSITIVE_INFINITY },
      { elementHeight: Number.NaN },
    ];

    const base: SectionMeasures = {
      elementTop: 100,
      elementHeight: 500,
      scrollY: 200,
      viewportHeight: 800,
    };

    for (const override of degenerate) {
      expect(sectionProgress({ ...base, ...override })).toBe(0);
    }
  });

  it('alcanca 0 e 1 nos extremos do percurso da seccao', () => {
    const measures: SectionMeasures = {
      elementTop: 1000,
      elementHeight: 600,
      scrollY: 0,
      viewportHeight: 800,
    };

    // Topo do elemento ainda abaixo da base do viewport: nada percorrido.
    expect(sectionProgress(measures)).toBe(0);

    // Base do elemento acabou de sair pelo topo: percurso completo.
    const fullyPast = {
      ...measures,
      scrollY: measures.elementTop + measures.elementHeight,
    };
    expect(sectionProgress(fullyPast)).toBe(1);
  });
});
