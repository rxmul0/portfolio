/**
 * Seccoes do documento, estado de cena e coreografia.
 *
 * O estado da cena e sempre derivado do progresso de scroll: nao ha campo de
 * tempo, de relogio ou de handle de animacao aqui. Essa ausencia e o que mantem
 * `sceneStateAt` uma funcao pura, testavel sem GPU (requisitos 10.5, 10.6).
 *
 * Qualidade de render mora em `quality.ts`, nao aqui: `SceneState` responde "o
 * que mostrar neste ponto da leitura", `QualitySettings` responde "com quanto
 * esforco de GPU".
 */

import type { Vec3, Vec3Bounds } from './geometry';

/**
 * Seccoes do documento, na ordem de leitura.
 *
 * `project:${string}` e template literal porque cada bloco de projeto e uma
 * seccao derivada do slug do dado — sem rota propria e sem enum a manter em
 * paralelo ao conteudo (DA-11, requisito 2.3).
 */
export type SectionId =
  | 'hero'
  | 'manifesto'
  | `project:${string}`
  | 'mentions'
  | 'about'
  | 'stack'
  | 'a11y'
  | 'site'
  | 'cta';

/** Estado da cena em um dado progresso. Somente dados: nenhuma referencia a objeto de render. */
export interface SceneState {
  readonly cameraPosition: Vec3;
  /** Alvo do lookAt. */
  readonly cameraTarget: Vec3;
  /** 0 = grafo colapsado, 1 = totalmente expandido. */
  readonly expansion: number;
  /** Velocidade dos pulsos nas arestas, unidades por segundo; zero e valido (16.8). */
  readonly flowSpeed: number;
  /** Intensidade de emissao dos nos, 0..1. */
  readonly emphasis: number;
  /** Indice do no em destaque, ou `null` quando nada esta em foco. */
  readonly focusedNodeIndex: number | null;
}

/**
 * Curvas de easing permitidas.
 *
 * Uniao fechada porque a curva precisa ser monotonica em [0,1]: easing arbitrario
 * (ex.: back, elastic) reintroduziria salto de camera durante o scroll, que o
 * requisito 10.8 proibe.
 */
export type ChoreographyEasing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

/** Quadro-chave: um estado de cena ancorado em um ponto de progresso. */
export interface ChoreographyKeyframe {
  /** Ponto de progresso em [0,1]; estritamente crescente entre quadros (10.15). */
  readonly at: number;
  readonly cameraPosition: Vec3;
  readonly cameraTarget: Vec3;
  readonly expansion: number;
  readonly emphasis: number;
  readonly flowSpeed: number;
  readonly focusedNodeIndex: number | null;
}

/**
 * Coreografia de uma seccao.
 *
 * A tupla exige 2 quadros-chave no proprio tipo, transformando parte do criterio
 * 10.15 em erro de compilacao; o resto (primeiro `at` igual a 0, ultimo igual a 1,
 * ordem estritamente crescente) fica com o Validador_de_Conteudo.
 */
export interface ChoreographyConfig {
  readonly id: SectionId;
  readonly keyframes: readonly [
    ChoreographyKeyframe,
    ChoreographyKeyframe,
    ...ChoreographyKeyframe[],
  ];
  /**
   * Limites declarados de camera. Existem porque o requisito 10.7 exige que o
   * estado da cena seja verificavel contra limites presentes no dado, e nao
   * contra numeros escondidos no codigo de render.
   */
  readonly cameraPositionBounds: Vec3Bounds;
  readonly cameraTargetBounds: Vec3Bounds;
  /** Teto de velocidade de fluxo da seccao; `flowSpeed` fica em [0, maxFlowSpeed] (10.7). */
  readonly maxFlowSpeed: number;
  readonly easing: ChoreographyEasing;
}
