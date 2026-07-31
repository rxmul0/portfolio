import fc from 'fast-check';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  CHOREOGRAPHY_BY_SECTION,
  type SceneSectionId,
} from '@/content/choreography';
import {
  activeSections,
  focusSection,
  sceneStateFor,
  useSceneStore,
} from '@/lib/scene/scene-store';
import type { SectionId } from '@/lib/types';

/**
 * SceneStore: progresso por seccao e derivacao de estado.
 *
 * Validates: Requirements 10.1, 10.2, 10.5, 12.4, 15.6, 15.7
 *
 * O store guarda apenas o progresso; `SceneState` e sempre derivado. Estes testes
 * fixam essa fronteira: se alguem passar a armazenar o estado derivado para
 * "economizar", a suite continua verde mas o risco volta — por isso o teste de
 * derivacao compara contra a coreografia real, e nao contra um valor guardado.
 */

/**
 * Seccoes que possuem cena, tiradas do registro e nao da lista.
 *
 * `CHOREOGRAPHIES.map(c => c.id)` devolveria `SectionId`, tipo mais largo que
 * `SceneSectionId` — e o compilador recusa, corretamente: passar uma seccao sem
 * cena para `sceneStateFor` seria erro. A chave do registro ja e o tipo estreito.
 */
const sceneSectionIds = Object.keys(
  CHOREOGRAPHY_BY_SECTION,
) as SceneSectionId[];

describe('useSceneStore', () => {
  beforeEach(() => {
    useSceneStore.setState({ progress: {}, focusedNodeId: null });
  });

  it('10.2: normaliza qualquer progresso recebido para [0,1]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1000, max: 1000, noNaN: false }),
        (raw) => {
          useSceneStore.getState().setProgress('hero', raw);

          const stored = useSceneStore.getState().progress.hero!;

          expect(Number.isFinite(stored)).toBe(true);
          expect(stored).toBeGreaterThanOrEqual(0);
          expect(stored).toBeLessThanOrEqual(1);
        },
      ),
    );
  });

  it('nao notifica quando o progresso nao muda de fato', () => {
    const store = useSceneStore.getState();
    store.setProgress('hero', 0.5);

    const before = useSceneStore.getState().progress;
    useSceneStore.getState().setProgress('hero', 0.5);
    const after = useSceneStore.getState().progress;

    // Mesma referencia significa que assinante nenhum foi acordado.
    expect(after).toBe(before);
  });

  it('remove a seccao que saiu do viewport', () => {
    const store = useSceneStore.getState();
    store.setProgress('hero', 0.4);
    expect(useSceneStore.getState().progress.hero).toBe(0.4);

    useSceneStore.getState().removeSection('hero');
    expect('hero' in useSceneStore.getState().progress).toBe(false);
  });

  it('15.6/15.7: registra e limpa o no em foco', () => {
    useSceneStore.getState().focusNode('eks-ingress');
    expect(useSceneStore.getState().focusedNodeId).toBe('eks-ingress');

    useSceneStore.getState().focusNode(null);
    expect(useSceneStore.getState().focusedNodeId).toBeNull();
  });
});

describe('sceneStateFor', () => {
  it('10.5: deriva estado valido para toda seccao com cena, em todo progresso', () => {
    for (const id of sceneSectionIds) {
      for (let p = 0; p <= 1; p += 0.1) {
        const state = sceneStateFor(id, p);

        expect(state.expansion).toBeGreaterThanOrEqual(0);
        expect(state.expansion).toBeLessThanOrEqual(1);
        expect(state.emphasis).toBeGreaterThanOrEqual(0);
        expect(state.emphasis).toBeLessThanOrEqual(1);
        expect(state.flowSpeed).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(state.cameraPosition.x)).toBe(true);
      }
    }
  });
});

describe('focusSection', () => {
  it('12.4: escolhe a seccao em transicao, nunca uma nos extremos', () => {
    const progress: Partial<Record<SectionId, number>> = {
      hero: 1,
      'project:gol-osb-eks': 0.45,
      'project:gol-a11y': 0,
    };

    expect(focusSection(progress)).toBe('project:gol-osb-eks');
  });

  it('12.4: desempata pela seccao mais centrada na tela', () => {
    const progress: Partial<Record<SectionId, number>> = {
      'project:inspirali': 0.2,
      'project:alright-finops': 0.52,
    };

    expect(focusSection(progress)).toBe('project:alright-finops');
  });

  it('devolve null quando nenhuma seccao esta em transicao', () => {
    expect(focusSection({ hero: 0, site: 1 })).toBeNull();
    expect(focusSection({})).toBeNull();
  });
});

describe('activeSections', () => {
  it('lista exatamente as seccoes com progresso registrado', () => {
    // Copia antes de ordenar: o retorno e `readonly`, e mutar dado de leitura
    // e o tipo de descuido que o `readonly` existe para barrar.
    expect([...activeSections({ hero: 0.3, site: 0.9 })].sort()).toEqual([
      'hero',
      'site',
    ]);
    expect(activeSections({})).toEqual([]);
  });
});
