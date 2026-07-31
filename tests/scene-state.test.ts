import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  choreographyLipschitz,
  isChoreographyWithinLipschitz,
  lipschitzBound,
  sceneStateAt,
  sceneStateDelta,
} from '@/lib/scene/scene-state';
import type { ChoreographyConfig, ChoreographyKeyframe } from '@/lib/types';

/**
 * Propriedades P3, P4 e P5 sobre `sceneStateAt`.
 *
 * Validates: Requirements 10.5, 10.6, 10.7, 10.8, 10.14
 *
 * A propriedade mais valiosa aqui e a de continuidade (P4). Ela substitui a
 * verificacao "olhei e pareceu suave" por uma afirmacao verificavel: um passo
 * pequeno de scroll nunca produz salto grande de camera. E o tipo de regressao
 * que passa despercebida em revisao de codigo e aparece como enjoo no visitante.
 */

const arbVec3 = fc.record({
  x: fc.double({ min: -8, max: 8, noNaN: true }),
  y: fc.double({ min: -8, max: 8, noNaN: true }),
  z: fc.double({ min: -8, max: 8, noNaN: true }),
});

/**
 * Coreografia valida gerada a partir de pontos de progresso ordenados.
 *
 * Os `at` sao construidos crescentes por design, com primeiro `0` e ultimo `1`:
 * gerar aleatoriamente e filtrar desperdicaria a maioria das amostras, e a
 * configuracao invalida ja e reprovada no build pelo Validador_de_Conteudo.
 */
const arbConfig: fc.Arbitrary<ChoreographyConfig> = fc
  .array(fc.double({ min: 0.05, max: 0.95, noNaN: true }), {
    minLength: 0,
    maxLength: 4,
  })
  .chain((middles) => {
    const unique = [...new Set(middles)].sort((a, b) => a - b);
    const positions = [0, ...unique, 1];

    return fc
      .tuple(
        fc.array(
          fc.record({
            cameraPosition: arbVec3,
            cameraTarget: arbVec3,
            expansion: fc.double({ min: 0, max: 1, noNaN: true }),
            emphasis: fc.double({ min: 0, max: 1, noNaN: true }),
            flowSpeed: fc.double({ min: 0, max: 3, noNaN: true }),
            focusedNodeIndex: fc.oneof(
              fc.constant(null),
              fc.integer({ min: 0, max: 20 }),
            ),
          }),
          { minLength: positions.length, maxLength: positions.length },
        ),
        fc.constantFrom('linear', 'easeIn', 'easeOut', 'easeInOut' as const),
      )
      .map(([partials, easing]) => {
        const keyframes = positions.map(
          (at, index): ChoreographyKeyframe => ({
            at,
            ...partials[index]!,
          }),
        );

        return {
          id: 'hero',
          keyframes: keyframes as unknown as ChoreographyConfig['keyframes'],
          cameraPositionBounds: {
            min: { x: -8, y: -8, z: -8 },
            max: { x: 8, y: 8, z: 8 },
          },
          cameraTargetBounds: {
            min: { x: -8, y: -8, z: -8 },
            max: { x: 8, y: 8, z: 8 },
          },
          maxFlowSpeed: 3,
          easing,
        } satisfies ChoreographyConfig;
      });
  });

const arbProgress = fc.double({ min: 0, max: 1, noNaN: true });

describe('sceneStateAt', () => {
  it('P3: e deterministica e nao muta a configuracao recebida', () => {
    fc.assert(
      fc.property(arbConfig, arbProgress, (config, progress) => {
        const snapshot = JSON.stringify(config);

        const first = sceneStateAt(progress, config);
        const second = sceneStateAt(progress, config);

        expect(first).toEqual(second);
        expect(JSON.stringify(config)).toBe(snapshot);
      }),
    );
  });

  it('P5: respeita os dominios de expansao, enfase e velocidade de fluxo', () => {
    fc.assert(
      fc.property(arbConfig, arbProgress, (config, progress) => {
        const state = sceneStateAt(progress, config);

        expect(state.expansion).toBeGreaterThanOrEqual(0);
        expect(state.expansion).toBeLessThanOrEqual(1);
        expect(state.emphasis).toBeGreaterThanOrEqual(0);
        expect(state.emphasis).toBeLessThanOrEqual(1);
        expect(state.flowSpeed).toBeGreaterThanOrEqual(0);
        expect(state.flowSpeed).toBeLessThanOrEqual(config.maxFlowSpeed);

        for (const component of [state.cameraPosition, state.cameraTarget]) {
          expect(Number.isFinite(component.x)).toBe(true);
          expect(Number.isFinite(component.y)).toBe(true);
          expect(Number.isFinite(component.z)).toBe(true);
        }
      }),
    );
  });

  /**
   * P4 em duas partes, e a divisao importa.
   *
   * A primeira versao deste teste afirmava que `sceneStateAt` respeita o teto
   * global de Lipschitz para qualquer coreografia. O fast-check refutou em 4
   * amostras: uma coreografia com dois quadros-chave quase colados no eixo de
   * progresso e cameras distantes produz salto grande num passo minusculo de
   * scroll. A interpolacao estava correta; o dado e que violava o teto.
   *
   * A conclusao mudou o desenho: continuidade e propriedade **conjunta** da
   * funcao e da coreografia. Entao o teste passou a ser
   *
   *  (a) a funcao respeita a inclinacao da coreografia que recebeu, e
   *  (b) toda coreografia publicada respeita o teto do projeto — verificado
   *      sobre o conteudo real, nao sobre dado gerado.
   */
  it('P4: variacao de estado respeita a inclinacao da coreografia recebida', () => {
    fc.assert(
      fc.property(
        arbConfig,
        arbProgress,
        fc.double({ min: 1e-6, max: 0.01, noNaN: true }),
        (config, progress, delta) => {
          const a = sceneStateAt(progress, config);
          const b = sceneStateAt(Math.min(progress + delta, 1), config);

          const observed = sceneStateDelta(a, b);
          const allowed = choreographyLipschitz(config) * delta;

          // Tolerancia absoluta para erro de ponto flutuante acumulado na
          // interpolacao, nao folga de comportamento.
          expect(observed).toBeLessThanOrEqual(allowed + 1e-6);
        },
      ),
    );
  });

  it('P4: o teto global do projeto vale para coreografia dentro do limite', () => {
    fc.assert(
      fc.property(
        arbConfig.filter(isChoreographyWithinLipschitz),
        arbProgress,
        fc.double({ min: 1e-6, max: 0.01, noNaN: true }),
        (config, progress, delta) => {
          const a = sceneStateAt(progress, config);
          const b = sceneStateAt(Math.min(progress + delta, 1), config);

          expect(sceneStateDelta(a, b)).toBeLessThanOrEqual(
            lipschitzBound(delta) + 1e-6,
          );
        },
      ),
    );
  });

  it('limita progresso fora do intervalo em vez de lancar', () => {
    fc.assert(
      fc.property(
        arbConfig,
        fc.oneof(
          fc.double({ min: -100, max: -0.001, noNaN: true }),
          fc.double({ min: 1.001, max: 100, noNaN: true }),
          fc.constant(Number.NaN),
          fc.constant(Number.POSITIVE_INFINITY),
        ),
        (config, outOfRange) => {
          const state = sceneStateAt(outOfRange, config);

          expect(Number.isFinite(state.expansion)).toBe(true);
          expect(state.expansion).toBeGreaterThanOrEqual(0);
          expect(state.expansion).toBeLessThanOrEqual(1);
        },
      ),
    );
  });
});
