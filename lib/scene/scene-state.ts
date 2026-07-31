/**
 * Coreografia da cena como funcao pura do progresso (requisitos 10.5 a 10.8, 10.14).
 *
 * Esta funcao e o coracao da testabilidade da camada 3D. Ela nao le o relogio,
 * nao le `window`, nao muta a configuracao recebida e nao guarda estado entre
 * chamadas. Duas consequencias que valem mais que a pureza em si:
 *
 * 1. **Determinismo permite regressao visual.** Com `flowSpeed = 0` e tempo de
 *    shader fixo, a mesma posicao de scroll produz exatamente o mesmo quadro,
 *    entao comparar captura de tela entre execucoes passa a fazer sentido.
 * 2. **Continuidade e verificavel.** Como a saida depende apenas do progresso,
 *    da para provar por propriedade que uma variacao pequena de scroll nunca
 *    produz salto grande de camera (P4), em vez de confiar na impressao de que
 *    "ficou suave".
 */

import { SCENE_LIPSCHITZ_MAX } from '@/lib/constants';
import { clamp01 } from '@/lib/scroll/progress';
import type {
  ChoreographyConfig,
  ChoreographyEasing,
  ChoreographyKeyframe,
  SceneState,
  Vec3,
} from '@/lib/types';

/** Menor divisor aceito, para nao dividir por zero em quadros-chave coincidentes. */
const EPSILON = 1e-6;

/**
 * Estado da cena no progresso informado.
 *
 * Progresso fora de `[0,1]` e limitado em vez de rejeitado, e valor nao finito
 * e tratado como `0`: em sobre-rolagem no iOS o navegador entrega valores fora
 * do intervalo, e recusar a entrada faria a cena congelar justamente no gesto
 * mais comum de toque (requisito 10.14).
 */
export function sceneStateAt(
  progress: number,
  config: ChoreographyConfig,
): SceneState {
  const p = clamp01(progress);
  const { keyframes, easing, maxFlowSpeed } = config;

  const [from, to] = findSegment(keyframes, p);

  // Protegido contra quadros-chave com o mesmo `at`: o Validador_de_Conteudo
  // reprova esse caso no build, mas a funcao nao deve produzir `NaN` se ele
  // escapar.
  const span = Math.max(to.at - from.at, EPSILON);
  const t = clamp01((p - from.at) / span);
  const e = applyEasing(t, easing);

  return {
    cameraPosition: lerpVec3(from.cameraPosition, to.cameraPosition, e),
    cameraTarget: lerpVec3(from.cameraTarget, to.cameraTarget, e),
    expansion: clamp01(lerp(from.expansion, to.expansion, e)),
    emphasis: clamp01(lerp(from.emphasis, to.emphasis, e)),
    flowSpeed: clampRange(
      lerp(from.flowSpeed, to.flowSpeed, e),
      0,
      Math.max(maxFlowSpeed, 0),
    ),
    /**
     * No em foco nao interpola: e um indice, nao uma grandeza. A troca acontece
     * na metade do segmento, o que evita piscar entre dois nos quando o
     * visitante para o scroll exatamente na fronteira.
     */
    focusedNodeIndex: e < 0.5 ? from.focusedNodeIndex : to.focusedNodeIndex,
  };
}

/**
 * Par de quadros-chave que cerca o progresso.
 *
 * Busca linear de proposito: a coreografia de uma seccao tem poucos quadros
 * (tipicamente 2 a 5), e busca binaria aqui seria complexidade sem ganho
 * mensuravel num laco que roda uma vez por seccao por quadro.
 */
function findSegment(
  keyframes: ChoreographyConfig['keyframes'],
  progress: number,
): readonly [ChoreographyKeyframe, ChoreographyKeyframe] {
  const last = keyframes.length - 1;

  for (let i = 0; i < last; i += 1) {
    const current = keyframes[i]!;
    const next = keyframes[i + 1]!;

    if (progress <= next.at || i === last - 1) {
      return [current, next];
    }
  }

  // Inalcancavel: o tipo exige ao menos 2 quadros. Mantido para que a funcao
  // seja total sem asserção de nao nulo no retorno.
  return [keyframes[0], keyframes[1]];
}

/**
 * Curvas de easing.
 *
 * Todas monotonicas e limitadas a `[0,1]`. Curvas com overshoot (back, elastic)
 * ficam fora do tipo `ChoreographyEasing` justamente porque reintroduziriam o
 * salto de camera que o requisito 10.8 proibe.
 */
export function applyEasing(t: number, easing: ChoreographyEasing): number {
  const x = clamp01(t);

  switch (easing) {
    case 'linear':
      return x;
    case 'easeIn':
      return x * x;
    case 'easeOut':
      return 1 - (1 - x) * (1 - x);
    case 'easeInOut':
      return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x);
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

function clampRange(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

/**
 * Maior variacao de qualquer componente do estado entre dois progressos.
 *
 * Usada pelo teste de continuidade (P4) e disponivel para diagnostico: exposta
 * aqui, e nao duplicada no teste, para que a definicao de "salto" seja a mesma
 * no codigo e na verificacao.
 */
export function sceneStateDelta(a: SceneState, b: SceneState): number {
  return Math.max(
    vec3Distance(a.cameraPosition, b.cameraPosition),
    vec3Distance(a.cameraTarget, b.cameraTarget),
    Math.abs(a.expansion - b.expansion),
    Math.abs(a.emphasis - b.emphasis),
    Math.abs(a.flowSpeed - b.flowSpeed),
  );
}

function vec3Distance(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** Teto de variacao admitido para um passo de progresso. */
export function lipschitzBound(deltaProgress: number): number {
  return SCENE_LIPSCHITZ_MAX * Math.abs(deltaProgress);
}

/* -------------------------------------------------------------------------- */
/* Continuidade e propriedade conjunta da funcao e do dado                     */
/* -------------------------------------------------------------------------- */

/**
 * Maior derivada da curva de easing em `[0,1]`.
 *
 * Entra no calculo de inclinacao porque easing redistribui o mesmo deslocamento
 * dentro do segmento: uma curva com derivada 2 concentra metade do percurso em
 * um quarto do progresso, dobrando a velocidade instantanea da camera.
 */
function easingMaxDerivative(easing: ChoreographyEasing): number {
  return easing === 'linear' ? 1 : 2;
}

/**
 * Inclinacao maxima de uma coreografia, em unidades por unidade de progresso.
 *
 * Este e o achado que motivou a funcao existir: `sceneStateAt` interpola
 * corretamente, mas nada impede um dado de declarar dois quadros-chave quase
 * colados no eixo de progresso com cameras distantes. Nesse caso um passo
 * minusculo de scroll atravessa o segmento inteiro e a camera salta — o defeito
 * esta na coreografia, nao na interpolacao.
 *
 * Tornar a inclinacao calculavel permite reprovar o dado no build, em vez de
 * descobrir o salto no navegador.
 */
export function choreographyLipschitz(config: ChoreographyConfig): number {
  const { keyframes, easing } = config;
  let worst = 0;

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const from = keyframes[i]!;
    const to = keyframes[i + 1]!;

    const span = Math.max(to.at - from.at, EPSILON);

    const displacement = Math.max(
      vec3Distance(from.cameraPosition, to.cameraPosition),
      vec3Distance(from.cameraTarget, to.cameraTarget),
      Math.abs(from.expansion - to.expansion),
      Math.abs(from.emphasis - to.emphasis),
      Math.abs(from.flowSpeed - to.flowSpeed),
    );

    worst = Math.max(worst, (displacement / span) * easingMaxDerivative(easing));
  }

  return worst;
}

/**
 * Se a coreografia respeita o teto de inclinacao do projeto.
 *
 * Consumida pelo Validador_de_Conteudo: coreografia acima do teto reprova o
 * build informando a seccao, em vez de produzir salto de camera em producao
 * (requisito 10.8).
 */
export function isChoreographyWithinLipschitz(
  config: ChoreographyConfig,
): boolean {
  return choreographyLipschitz(config) <= SCENE_LIPSCHITZ_MAX;
}
