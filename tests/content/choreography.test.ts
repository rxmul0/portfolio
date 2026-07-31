/**
 * Invariantes declarativas das coreografias (tarefa 2.9).
 *
 * Estes testes olham somente para o dado: nao existe interpolacao aqui (isso e a
 * tarefa 7.4). Eles cobrem o que o Validador_de_Conteudo vai reprovar no build
 * (criterio 10.15) e o que o Estado_de_Cena precisa poder satisfazer
 * (criterio 10.7), alem do orcamento de continuidade do criterio 10.8.
 */

import { describe, expect, it } from 'vitest';

import {
  CHOREOGRAPHIES,
  CHOREOGRAPHY_BY_SECTION,
  type SceneSectionId,
} from '@/content/choreography';
import { SCENE_LIPSCHITZ_MAX } from '@/lib/constants';
import type { ChoreographyConfig, Vec3, Vec3Bounds } from '@/lib/types';

/**
 * Fator de folga reservado para a curva de easing.
 *
 * A taxa de um segmento e amplificada pela derivada maxima da curva (ate ~2 numa
 * curva suave em S). Por isso o dado e cobrado num teto de metade de
 * `SCENE_LIPSCHITZ_MAX`: e o que garante que, depois do easing, a variacao real
 * ainda caiba em 4 unidades por unidade de progresso.
 */
const EASING_HEADROOM = 2;
const MAX_SEGMENT_RATE = SCENE_LIPSCHITZ_MAX / EASING_HEADROOM;

const SCENE_SECTION_IDS: readonly SceneSectionId[] = [
  'hero',
  'project:gol-osb-eks',
  'project:gol-a11y',
  'project:inspirali',
  'project:alright-finops',
  'project:housi-hubspot',
  'site',
];

function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function isInside(point: Vec3, bounds: Vec3Bounds): boolean {
  return (
    point.x >= bounds.min.x &&
    point.x <= bounds.max.x &&
    point.y >= bounds.min.y &&
    point.y <= bounds.max.y &&
    point.z >= bounds.min.z &&
    point.z <= bounds.max.z
  );
}

describe('coreografias declaradas', () => {
  it('cobre exatamente as 7 seccoes com cena 3D', () => {
    expect(Object.keys(CHOREOGRAPHY_BY_SECTION).sort()).toEqual([...SCENE_SECTION_IDS].sort());
    expect(CHOREOGRAPHIES).toHaveLength(SCENE_SECTION_IDS.length);
    expect(CHOREOGRAPHIES.map((config) => config.id).sort()).toEqual([...SCENE_SECTION_IDS].sort());
  });

  it('indexa cada coreografia pelo seu proprio identificador', () => {
    for (const sectionId of SCENE_SECTION_IDS) {
      expect(CHOREOGRAPHY_BY_SECTION[sectionId].id).toBe(sectionId);
    }
  });

  describe.each(CHOREOGRAPHIES.map((config): [string, ChoreographyConfig] => [config.id, config]))(
    '%s',
    (_id, config) => {
      it('tem ao menos 2 quadros-chave, comecando em 0 e terminando em 1 (10.15)', () => {
        expect(config.keyframes.length).toBeGreaterThanOrEqual(2);
        expect(config.keyframes[0].at).toBe(0);
        expect(config.keyframes[config.keyframes.length - 1]?.at).toBe(1);
      });

      it('tem pontos de progresso estritamente crescentes (10.15)', () => {
        for (let i = 1; i < config.keyframes.length; i += 1) {
          const previous = config.keyframes[i - 1];
          const current = config.keyframes[i];
          if (previous === undefined || current === undefined) {
            throw new Error('quadro-chave ausente');
          }
          expect(current.at).toBeGreaterThan(previous.at);
        }
      });

      it('mantem expansao, enfase e velocidade de fluxo nos dominios declarados (10.7)', () => {
        expect(config.maxFlowSpeed).toBeGreaterThan(0);
        for (const keyframe of config.keyframes) {
          expect(keyframe.at).toBeGreaterThanOrEqual(0);
          expect(keyframe.at).toBeLessThanOrEqual(1);
          expect(keyframe.expansion).toBeGreaterThanOrEqual(0);
          expect(keyframe.expansion).toBeLessThanOrEqual(1);
          expect(keyframe.emphasis).toBeGreaterThanOrEqual(0);
          expect(keyframe.emphasis).toBeLessThanOrEqual(1);
          expect(keyframe.flowSpeed).toBeGreaterThanOrEqual(0);
          expect(keyframe.flowSpeed).toBeLessThanOrEqual(config.maxFlowSpeed);
        }
      });

      it('mantem camera e alvo dentro dos limites declarados (10.7)', () => {
        for (const keyframe of config.keyframes) {
          expect(isInside(keyframe.cameraPosition, config.cameraPositionBounds)).toBe(true);
          expect(isInside(keyframe.cameraTarget, config.cameraTargetBounds)).toBe(true);
        }
      });

      it('usa indice de no em foco nulo ou inteiro nao negativo', () => {
        for (const keyframe of config.keyframes) {
          if (keyframe.focusedNodeIndex !== null) {
            expect(Number.isInteger(keyframe.focusedNodeIndex)).toBe(true);
            expect(keyframe.focusedNodeIndex).toBeGreaterThanOrEqual(0);
          }
        }
      });

      it('respeita o orcamento de continuidade por segmento (10.8)', () => {
        for (let i = 1; i < config.keyframes.length; i += 1) {
          const previous = config.keyframes[i - 1];
          const current = config.keyframes[i];
          if (previous === undefined || current === undefined) {
            throw new Error('quadro-chave ausente');
          }
          const span = current.at - previous.at;
          const rates = [
            distance(previous.cameraPosition, current.cameraPosition) / span,
            distance(previous.cameraTarget, current.cameraTarget) / span,
            Math.abs(current.expansion - previous.expansion) / span,
            Math.abs(current.emphasis - previous.emphasis) / span,
            Math.abs(current.flowSpeed - previous.flowSpeed) / span,
          ];
          for (const rate of rates) {
            expect(rate).toBeLessThanOrEqual(MAX_SEGMENT_RATE);
          }
        }
      });

      it('e legivel em pose estatica: primeiro quadro ja tem expansao positiva (16.8)', () => {
        expect(config.keyframes[0].expansion).toBeGreaterThan(0);
      });
    },
  );
});
