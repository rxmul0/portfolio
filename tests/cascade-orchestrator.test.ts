import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';

import type { A11yPreferences } from '@/lib/a11y/duration';
import {
  CASCADE_LAYERS,
  createCascadeOrchestrator,
  planCascade,
  type CascadeEffects,
  type CascadeSpec,
} from '@/lib/cascade/orchestrator';
import {
  CASCADE_MAX_TOTAL_MS,
  MAX_CONCURRENT_CASCADES,
} from '@/lib/constants';

/**
 * Propriedades P8 e P9 sobre o orquestrador de Cascatas.
 *
 * Validates: Requirements 11.1, 11.2, 11.8, 11.9, 11.10, 16.5
 *
 * P8 e a propriedade que mais importa deste arquivo: nenhum caminho de execucao
 * deixa conteudo invisivel. Um portfolio que esconde o proprio texto por causa de
 * uma animacao interrompida falha no unico trabalho que tem.
 */

const MOTION_ON: A11yPreferences = {
  reducedMotion: false,
  reducedTransparency: false,
  forcedColors: false,
  prefersDark: true,
};

const MOTION_REDUCED: A11yPreferences = { ...MOTION_ON, reducedMotion: true };

const arbSpec: fc.Arbitrary<CascadeSpec> = fc
  .tuple(
    fc.string({ minLength: 1, maxLength: 8 }),
    fc.double({ min: 1, max: 4000, noNaN: true }),
    fc.array(
      fc.record({
        elementCount: fc.integer({ min: 0, max: 6 }),
        totalChars: fc.integer({ min: 0, max: 200 }),
        splitBy: fc.constantFrom('char', 'word', 'line', 'element' as const),
      }),
      { minLength: CASCADE_LAYERS.length, maxLength: CASCADE_LAYERS.length },
    ),
  )
  .map(([id, totalMs, specs]) => ({
    id,
    totalMs,
    layers: Object.fromEntries(
      CASCADE_LAYERS.map((layer, index) => [layer, specs[index]!]),
    ),
  }));

/** Efeitos de mentira que registram o que foi chamado. */
function createSpyEffects(): CascadeEffects & {
  readonly settled: string[];
  readonly initialised: string[];
  complete(id: string): void;
} {
  const settled: string[] = [];
  const initialised: string[] = [];
  const completions = new Map<string, () => void>();

  return {
    settled,
    initialised,
    applyInitial(plan) {
      initialised.push(plan.id);
    },
    run(plan, onComplete) {
      completions.set(plan.id, onComplete);
    },
    settle(plan) {
      settled.push(plan.id);
    },
    complete(id) {
      completions.get(id)?.();
    },
  };
}

describe('planCascade', () => {
  it('P8/11.2: duracao nunca excede o teto do projeto', () => {
    fc.assert(
      fc.property(arbSpec, (spec) => {
        const plan = planCascade(spec, MOTION_ON);

        expect(plan.durationMs).toBeLessThanOrEqual(CASCADE_MAX_TOTAL_MS);

        for (const step of plan.steps) {
          expect(Number.isFinite(step.delayMs)).toBe(true);
          expect(step.delayMs).toBeGreaterThanOrEqual(0);
          expect(step.delayMs).toBeLessThanOrEqual(CASCADE_MAX_TOTAL_MS);
        }
      }),
    );
  });

  it('11.1: camadas entram na ordem de hierarquia de leitura', () => {
    fc.assert(
      fc.property(arbSpec, (spec) => {
        const plan = planCascade(spec, MOTION_ON);

        // O primeiro passo de uma camada nunca comeca antes do ultimo passo da
        // camada anterior presente.
        let lastLayerRank = -1;
        let lastDelayOfPreviousLayer = -1;

        for (const step of plan.steps) {
          const rank = CASCADE_LAYERS.indexOf(step.layer);

          if (rank !== lastLayerRank) {
            expect(rank).toBeGreaterThan(lastLayerRank);
            expect(step.delayMs).toBeGreaterThanOrEqual(
              lastDelayOfPreviousLayer,
            );
            lastLayerRank = rank;
          }

          lastDelayOfPreviousLayer = Math.max(
            lastDelayOfPreviousLayer,
            step.delayMs,
          );
        }
      }),
    );
  });

  it('16.5: movimento reduzido colapsa a linha de tempo para zero', () => {
    fc.assert(
      fc.property(arbSpec, (spec) => {
        const plan = planCascade(spec, MOTION_REDUCED);

        expect(plan.durationMs).toBe(0);
        expect(plan.steps.every((step) => step.delayMs === 0)).toBe(true);
      }),
    );
  });
});

describe('createCascadeOrchestrator', () => {
  it('P9: nunca excede o limite de cascatas simultaneas', () => {
    fc.assert(
      fc.property(
        fc.array(arbSpec, { minLength: 1, maxLength: 20 }),
        (specs) => {
          const effects = createSpyEffects();
          const orchestrator = createCascadeOrchestrator(
            effects,
            () => MOTION_ON,
          );

          // Ids unicos: repetir id nao e cenario deste teste.
          specs.forEach((spec, index) => {
            orchestrator.play({ ...spec, id: `${spec.id}-${index}` });
            expect(orchestrator.activeCount).toBeLessThanOrEqual(
              MAX_CONCURRENT_CASCADES,
            );
          });
        },
      ),
    );
  });

  it('P8: settleAll leva todas as cascatas ativas ao estado final', () => {
    const effects = createSpyEffects();
    const orchestrator = createCascadeOrchestrator(effects, () => MOTION_ON);

    const spec = (id: string): CascadeSpec => ({
      id,
      totalMs: 600,
      layers: {
        'L1-title': { elementCount: 1, totalChars: 10, splitBy: 'char' },
      },
    });

    orchestrator.play(spec('a'));
    orchestrator.play(spec('b'));

    expect(orchestrator.activeCount).toBe(2);

    orchestrator.settleAll();

    expect(orchestrator.activeCount).toBe(0);
    expect(effects.settled).toContain('a');
    expect(effects.settled).toContain('b');
  });

  it('P8: a mais antiga e liquidada, nao descartada, ao estourar a concorrencia', () => {
    const effects = createSpyEffects();
    const orchestrator = createCascadeOrchestrator(effects, () => MOTION_ON);

    const spec = (id: string): CascadeSpec => ({
      id,
      totalMs: 600,
      layers: {
        'L1-title': { elementCount: 1, totalChars: 10, splitBy: 'char' },
      },
    });

    for (const id of ['a', 'b', 'c', 'd']) {
      orchestrator.play(spec(id));
    }

    // A primeira precisa ter sido levada ao estado final quando a quarta entrou.
    expect(effects.settled).toContain('a');
    expect(orchestrator.activeCount).toBeLessThanOrEqual(
      MAX_CONCURRENT_CASCADES,
    );
  });

  it('16.5: sob movimento reduzido nao ha animacao para interromper', () => {
    const effects = createSpyEffects();
    const runSpy = vi.spyOn(effects, 'run');
    const orchestrator = createCascadeOrchestrator(
      effects,
      () => MOTION_REDUCED,
    );

    orchestrator.play({
      id: 'reduced',
      totalMs: 800,
      layers: {
        'L1-title': { elementCount: 2, totalChars: 12, splitBy: 'char' },
      },
    });

    expect(runSpy).not.toHaveBeenCalled();
    expect(effects.settled).toContain('reduced');
    expect(orchestrator.activeCount).toBe(0);
  });

  it('11.11: registra execucao para permitir cascata unica por carregamento', () => {
    const effects = createSpyEffects();
    const orchestrator = createCascadeOrchestrator(effects, () => MOTION_ON);

    expect(orchestrator.hasPlayed('hero')).toBe(false);

    orchestrator.play({
      id: 'hero',
      totalMs: 500,
      layers: {
        'L1-title': { elementCount: 1, totalChars: 8, splitBy: 'char' },
      },
    });

    expect(orchestrator.hasPlayed('hero')).toBe(true);
  });
});
