import { describe, expect, it } from 'vitest';

import { CHOREOGRAPHIES } from '@/content/choreography';
import { SCENE_LIPSCHITZ_MAX } from '@/lib/constants';
import {
  choreographyLipschitz,
  isChoreographyWithinLipschitz,
  sceneStateAt,
  sceneStateDelta,
  lipschitzBound,
} from '@/lib/scene/scene-state';

/**
 * Continuidade da coreografia **publicada**.
 *
 * Validates: Requirements 10.7, 10.8, 10.15
 *
 * Esta suite existe por causa de uma refutacao real. O teste de propriedade de
 * P4 afirmava que `sceneStateAt` respeita o teto global de Lipschitz para
 * qualquer coreografia, e o fast-check derrubou a afirmacao em poucas amostras:
 * quadros-chave quase colados no eixo de progresso com cameras distantes fazem a
 * camera saltar, por mais correta que a interpolacao seja.
 *
 * A licao e que continuidade nao e propriedade da funcao — e do par funcao e
 * dado. Logo o que protege o visitante nao e o teste sobre dado gerado, e sim
 * este: as 7 coreografias que efetivamente vao ao ar.
 */
describe('coreografia publicada', () => {
  it('declara ao menos uma cena', () => {
    expect(CHOREOGRAPHIES.length).toBeGreaterThan(0);
  });

  it.each(CHOREOGRAPHIES.map((c) => [c.id, c] as const))(
    '%s respeita o teto de inclinacao do projeto',
    (_id, config) => {
      const slope = choreographyLipschitz(config);

      expect(isChoreographyWithinLipschitz(config)).toBe(true);
      expect(slope).toBeLessThanOrEqual(SCENE_LIPSCHITZ_MAX);
    },
  );

  it.each(CHOREOGRAPHIES.map((c) => [c.id, c] as const))(
    '%s nao produz salto de camera em passo fino de scroll',
    (_id, config) => {
      const delta = 0.005;

      // Varredura determinista do intervalo inteiro: mais util aqui que amostra
      // aleatoria, porque o conjunto de dados e pequeno e fixo.
      for (let p = 0; p + delta <= 1; p += delta) {
        const observed = sceneStateDelta(
          sceneStateAt(p, config),
          sceneStateAt(p + delta, config),
        );

        expect(observed).toBeLessThanOrEqual(lipschitzBound(delta) + 1e-6);
      }
    },
  );

  it.each(CHOREOGRAPHIES.map((c) => [c.id, c] as const))(
    '%s tem quadros-chave estritamente crescentes de 0 a 1',
    (_id, config) => {
      const { keyframes } = config;

      expect(keyframes[0].at).toBe(0);
      expect(keyframes[keyframes.length - 1]!.at).toBe(1);

      for (let i = 1; i < keyframes.length; i += 1) {
        expect(keyframes[i]!.at).toBeGreaterThan(keyframes[i - 1]!.at);
      }
    },
  );

  it.each(CHOREOGRAPHIES.map((c) => [c.id, c] as const))(
    '%s mantem pose legivel com movimento desligado',
    (_id, config) => {
      // Sob movimento reduzido o grafo precisa continuar sendo um diagrama, e
      // nao um ponto colapsado: expansao maior que zero em todo o percurso.
      for (let p = 0; p <= 1; p += 0.05) {
        expect(sceneStateAt(p, config).expansion).toBeGreaterThan(0);
      }
    },
  );
});
