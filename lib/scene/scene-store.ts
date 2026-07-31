/**
 * SceneStore: progresso por seccao e estado de cena derivado (requisitos 10.1, 10.5, 15.6, 15.7).
 *
 * Fica em zustand, fora do ciclo de render do React, por um motivo de
 * performance concreto: o progresso muda a cada quadro de scroll. Se isso
 * passasse por `useState`, cada quadro dispararia reconciliacao de arvore em
 * componentes que nao precisam re-renderizar — a cena le o estado direto no laco
 * de render do canvas, sem React no meio.
 *
 * O estado guardado e apenas o **progresso**. `SceneState` nunca e armazenado:
 * ele e derivado sob demanda por `sceneStateAt`. Guardar o derivado abriria a
 * porta para os dois ficarem fora de sincronia, que e a classe de bug mais chata
 * de rastrear em animacao — a cena mostra uma coisa e o dado diz outra.
 */

import { create } from 'zustand';

import { CHOREOGRAPHY_BY_SECTION, type SceneSectionId } from '@/content/choreography';
import { clamp01 } from '@/lib/scroll/progress';
import type { SceneState, SectionId } from '@/lib/types';

import { sceneStateAt } from './scene-state';

interface SceneStoreState {
  /** Progresso por seccao, em [0,1]. Seccao ausente significa fora do viewport. */
  readonly progress: Readonly<Partial<Record<SectionId, number>>>;
  /** Id do no em foco pelo Espelho_DOM, ou `null`. */
  readonly focusedNodeId: string | null;

  setProgress(section: SectionId, progress: number): void;
  removeSection(section: SectionId): void;
  focusNode(nodeId: string | null): void;
}

export const useSceneStore = create<SceneStoreState>((set) => ({
  progress: {},
  focusedNodeId: null,

  setProgress(section, progress) {
    const next = clamp01(progress);

    set((state) => {
      // Evita notificar assinantes quando o valor nao mudou de fato: durante
      // scroll parado o ticker continua chamando, e cada notificacao inutil
      // custa um ciclo de comparacao em todo consumidor.
      if (state.progress[section] === next) {
        return state;
      }

      return { progress: { ...state.progress, [section]: next } };
    });
  },

  removeSection(section) {
    set((state) => {
      if (!(section in state.progress)) {
        return state;
      }

      const progress = { ...state.progress };
      delete progress[section];
      return { progress };
    });
  },

  focusNode(nodeId) {
    set((state) => (state.focusedNodeId === nodeId ? state : { focusedNodeId: nodeId }));
  },
}));

/**
 * Estado de cena de uma seccao no progresso corrente.
 *
 * Funcao livre em vez de seletor do store porque a derivacao depende da
 * coreografia, que e dado de conteudo — nao estado de runtime. Manter a
 * coreografia fora do store evita duplicar dado imutavel na memoria de
 * aplicacao.
 */
export function sceneStateFor(
  section: SceneSectionId,
  progress: number,
): SceneState {
  return sceneStateAt(progress, CHOREOGRAPHY_BY_SECTION[section]);
}

/** Seccoes com progresso registrado, ou seja, dentro ou proximas do viewport. */
export function activeSections(
  progress: Readonly<Partial<Record<SectionId, number>>>,
): readonly SectionId[] {
  return Object.keys(progress) as SectionId[];
}

/**
 * Seccao em foco de leitura: a que tem progresso estritamente entre 0 e 1.
 *
 * Existe porque o `ViewManager` precisa garantir que a seccao em transicao nunca
 * seja sacrificada pelo orcamento de draw calls (requisito 12.4). Empate e
 * resolvido pelo progresso mais proximo de 0,5, que e a seccao mais centrada na
 * tela.
 */
export function focusSection(
  progress: Readonly<Partial<Record<SectionId, number>>>,
): SectionId | null {
  let best: SectionId | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const [section, value] of Object.entries(progress) as Array<
    [SectionId, number]
  >) {
    if (value <= 0 || value >= 1) {
      continue;
    }

    const distance = Math.abs(value - 0.5);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = section;
    }
  }

  return best;
}
