/**
 * Coreografia de camera por seccao: dado declarativo, sem logica.
 *
 * Este modulo responde apenas "quais quadros-chave existem e dentro de quais
 * limites". A interpolacao (`sceneStateAt`) e a leitura do progresso moram no
 * SceneStore (tarefa 7.4) — nada aqui importa `three`, le DOM ou executa
 * calculo de cena.
 *
 * So as seccoes com cena 3D aparecem aqui (mapa de cenas do design: heroi, os 5
 * Projetos_Comentados e a arquitetura deste site). `manifesto`, `mentions`,
 * `about`, `stack`, `a11y` e `cta` nao tem View, logo nao tem coreografia.
 *
 * ## Invariantes que cada configuracao respeita (criterios 10.7 e 10.15)
 *
 * - Ao menos 2 quadros-chave (garantido tambem pelo tipo tupla).
 * - `at` estritamente crescente, primeiro exatamente `0`, ultimo exatamente `1`.
 * - `expansion` e `emphasis` em [0,1]; `flowSpeed` em [0, `maxFlowSpeed`].
 * - Posicao de camera e alvo dentro de `cameraPositionBounds` e
 *   `cameraTargetBounds`, declarados na propria configuracao.
 *
 * ## Como os quadros-chave foram dimensionados (criterio 10.8, propriedade P4)
 *
 * O criterio exige que, para `Δ` de progresso de ate `0,01`, a variacao de
 * posicao, de alvo, de expansao, de enfase e de velocidade de fluxo caiba em
 * `SCENE_LIPSCHITZ_MAX` (`4`) vezes `Δ`. Com interpolacao entre quadros-chave, a
 * taxa de variacao de um segmento e `distancia / (at_{i+1} - at_i)`; a curva de
 * easing multiplica essa taxa pela sua derivada maxima (ate ~2 para uma curva
 * suave em S).
 *
 * Dai o orcamento usado aqui: **nenhum segmento passa de 1,5 unidade por unidade
 * de progresso em nenhum canal**. Com amplificacao de easing de ate 2x, o pior
 * caso fica em ~3, abaixo do teto de 4 — a folga e proposital, porque e ela que
 * separa uma transicao elegante de um teleporte de camera durante scroll rapido.
 * O segmento mais agressivo de todo o arquivo e o primeiro do heroi e o primeiro
 * de `project:gol-osb-eks`, ambos em ~1,19 (posicao e expansao).
 *
 * Consequencia pratica: o deslocamento total de camera dentro de uma seccao fica
 * proximo de 0,8 a 1,2 unidade. Camera se aproxima e desliza; ela nao atravessa
 * a cena. Distancias grandes de camera sao obtidas escolhendo o ponto de partida,
 * nao viajando durante o scroll.
 *
 * ## Pose estatica legivel (criterio 16.8 / Movimento_Reduzido)
 *
 * Nenhum quadro-chave depende de movimento para o grafo fazer sentido: em todos
 * eles a camera enquadra o grafo inteiro e `expansion` ja e maior que zero no
 * primeiro quadro, entao com `flowSpeed` forcado a zero a cena continua sendo um
 * diagrama legivel, apenas sem pulsos nas arestas.
 */

import type { ChoreographyConfig, SectionId } from '@/lib/types';

/**
 * Seccoes que possuem cena 3D, e portanto coreografia.
 *
 * Subconjunto fechado de `SectionId`: o mapa de cenas do design tem 7 cenas
 * (1 heroi + 5 projetos + 1 meta). Os slugs de projeto sao os mesmos usados
 * pelos `ProjectEntry` (tarefas 2.4, 2.7 e 2.8).
 */
export type SceneSectionId =
  | 'hero'
  | 'project:gol-osb-eks'
  | 'project:gol-a11y'
  | 'project:inspirali'
  | 'project:alright-finops'
  | 'project:housi-hubspot'
  | 'site';

/** Falha de compilacao se algum `SceneSectionId` deixar de ser um `SectionId`. */
type AssertSceneSectionIsSection = SceneSectionId extends SectionId ? true : never;
const _sceneSectionIdsAreSectionIds: AssertSceneSectionIsSection = true;
void _sceneSectionIdsAreSectionIds;

/**
 * Heroi: unica cena com coreografia propria (design, mapa de cenas).
 *
 * Quatro quadros-chave porque a entrada tem tres momentos de leitura: grafo
 * quase colapsado, grafo abrindo com o primeiro no em foco, e grafo pleno em
 * regime. A camera sobe e se aproxima pouco (~0,8 unidade de percurso total).
 */
export const HERO_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'hero',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: 0, y: 0.35, z: 3.2 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      expansion: 0.15,
      emphasis: 0.25,
      flowSpeed: 0.3,
      focusedNodeIndex: null,
    },
    {
      at: 0.35,
      cameraPosition: { x: 0.3, y: 0.45, z: 2.95 },
      cameraTarget: { x: 0, y: 0.05, z: 0 },
      expansion: 0.55,
      emphasis: 0.55,
      flowSpeed: 0.7,
      focusedNodeIndex: 0,
    },
    {
      at: 0.72,
      cameraPosition: { x: 0.55, y: 0.55, z: 2.8 },
      cameraTarget: { x: 0.05, y: 0.08, z: 0 },
      expansion: 0.85,
      emphasis: 0.75,
      flowSpeed: 0.9,
      focusedNodeIndex: 1,
    },
    {
      at: 1,
      cameraPosition: { x: 0.6, y: 0.6, z: 2.75 },
      cameraTarget: { x: 0.05, y: 0.1, z: 0 },
      expansion: 1,
      emphasis: 0.85,
      flowSpeed: 1,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.1, y: 0.25, z: 2.7 },
    max: { x: 0.7, y: 0.7, z: 3.3 },
  },
  cameraTargetBounds: {
    min: { x: -0.05, y: -0.05, z: -0.05 },
    max: { x: 0.1, y: 0.15, z: 0.05 },
  },
  maxFlowSpeed: 1,
  easing: 'easeInOut',
};

/**
 * P1 — GOL OSB→EKS: a camera desliza da esquerda (monolito) para a direita
 * (pods no cluster), acompanhando o caminho do request. Quatro quadros-chave
 * porque a topologia tem `phases` (antes e depois), e o quadro intermediario e
 * onde a transicao entre elas fica legivel.
 */
export const GOL_OSB_EKS_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'project:gol-osb-eks',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: -0.55, y: 0.3, z: 3.05 },
      cameraTarget: { x: -0.1, y: 0, z: 0 },
      expansion: 0.2,
      emphasis: 0.2,
      flowSpeed: 0.25,
      focusedNodeIndex: null,
    },
    {
      at: 0.34,
      cameraPosition: { x: -0.2, y: 0.34, z: 2.85 },
      cameraTarget: { x: -0.02, y: 0.02, z: 0 },
      expansion: 0.6,
      emphasis: 0.55,
      flowSpeed: 0.6,
      focusedNodeIndex: 0,
    },
    {
      at: 0.7,
      cameraPosition: { x: 0.15, y: 0.38, z: 2.72 },
      cameraTarget: { x: 0.05, y: 0.04, z: 0 },
      expansion: 0.88,
      emphasis: 0.78,
      flowSpeed: 0.8,
      focusedNodeIndex: 1,
    },
    {
      at: 1,
      cameraPosition: { x: 0.35, y: 0.4, z: 2.68 },
      cameraTarget: { x: 0.08, y: 0.05, z: 0 },
      expansion: 1,
      emphasis: 0.85,
      flowSpeed: 0.85,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.65, y: 0.25, z: 2.6 },
    max: { x: 0.45, y: 0.5, z: 3.15 },
  },
  cameraTargetBounds: {
    min: { x: -0.15, y: -0.05, z: -0.05 },
    max: { x: 0.15, y: 0.1, z: 0.05 },
  },
  maxFlowSpeed: 0.9,
  easing: 'easeInOut',
};

/**
 * P2 — GOL Acessibilidade Web: arvore de criterios WCAG por camada. A camera
 * sobe (y de 0,10 a 0,80) para revelar as camadas de cobertura de cima; o alvo
 * acompanha para o grafo nao escorregar para fora do enquadramento.
 */
export const GOL_A11Y_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'project:gol-a11y',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: 0, y: 0.1, z: 3.1 },
      cameraTarget: { x: 0, y: -0.15, z: 0 },
      expansion: 0.25,
      emphasis: 0.2,
      flowSpeed: 0.2,
      focusedNodeIndex: null,
    },
    {
      at: 0.5,
      cameraPosition: { x: 0.15, y: 0.5, z: 2.9 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      expansion: 0.65,
      emphasis: 0.6,
      flowSpeed: 0.5,
      focusedNodeIndex: 0,
    },
    {
      at: 1,
      cameraPosition: { x: 0.25, y: 0.8, z: 2.8 },
      cameraTarget: { x: 0, y: 0.12, z: 0 },
      expansion: 1,
      emphasis: 0.8,
      flowSpeed: 0.65,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.1, y: 0.05, z: 2.7 },
    max: { x: 0.35, y: 0.9, z: 3.2 },
  },
  cameraTargetBounds: {
    min: { x: -0.05, y: -0.2, z: -0.05 },
    max: { x: 0.05, y: 0.2, z: 0.05 },
  },
  maxFlowSpeed: 0.7,
  easing: 'easeInOut',
};

/**
 * P3 — Inspirali: camadas dados → API → UI. A camera desce, percorrendo as
 * camadas de cima para baixo na mesma direcao em que o texto do bloco descreve
 * o painel academico.
 */
export const INSPIRALI_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'project:inspirali',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: 0.4, y: 0.55, z: 3 },
      cameraTarget: { x: 0, y: 0.18, z: 0 },
      expansion: 0.2,
      emphasis: 0.25,
      flowSpeed: 0.3,
      focusedNodeIndex: null,
    },
    {
      at: 0.48,
      cameraPosition: { x: 0.1, y: 0.3, z: 2.86 },
      cameraTarget: { x: 0, y: 0.02, z: 0 },
      expansion: 0.6,
      emphasis: 0.55,
      flowSpeed: 0.55,
      focusedNodeIndex: 0,
    },
    {
      at: 1,
      cameraPosition: { x: -0.15, y: 0.15, z: 2.78 },
      cameraTarget: { x: 0, y: -0.1, z: 0 },
      expansion: 1,
      emphasis: 0.8,
      flowSpeed: 0.7,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.25, y: 0.1, z: 2.7 },
    max: { x: 0.5, y: 0.65, z: 3.1 },
  },
  cameraTargetBounds: {
    min: { x: -0.05, y: -0.15, z: -0.05 },
    max: { x: 0.05, y: 0.25, z: 0.05 },
  },
  maxFlowSpeed: 0.75,
  easing: 'easeInOut',
};

/**
 * P4 — Alright AWS e FinOps: recursos agrupados com camadas de governanca de
 * custo. A camera orbita lateralmente em altura quase constante, porque o que
 * comunica agrupamento e ver os grupos de angulos diferentes, nao subir.
 */
export const ALRIGHT_FINOPS_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'project:alright-finops',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: -0.45, y: 0.42, z: 3.05 },
      cameraTarget: { x: -0.08, y: 0.05, z: 0 },
      expansion: 0.25,
      emphasis: 0.2,
      flowSpeed: 0.2,
      focusedNodeIndex: null,
    },
    {
      at: 0.55,
      cameraPosition: { x: -0.05, y: 0.46, z: 2.88 },
      cameraTarget: { x: 0, y: 0.05, z: 0 },
      expansion: 0.65,
      emphasis: 0.55,
      flowSpeed: 0.45,
      focusedNodeIndex: 0,
    },
    {
      at: 1,
      cameraPosition: { x: 0.3, y: 0.5, z: 2.8 },
      cameraTarget: { x: 0.08, y: 0.06, z: 0 },
      expansion: 1,
      emphasis: 0.78,
      flowSpeed: 0.6,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.55, y: 0.35, z: 2.72 },
    max: { x: 0.4, y: 0.55, z: 3.15 },
  },
  cameraTargetBounds: {
    min: { x: -0.15, y: -0.05, z: -0.05 },
    max: { x: 0.15, y: 0.1, z: 0.05 },
  },
  maxFlowSpeed: 0.65,
  easing: 'easeInOut',
};

/**
 * P5 — Housi HubSpot: fluxo de integracao de CRM e eventos entre sistemas. E a
 * cena mais dependente de fluxo, entao `flowSpeed` e o canal que mais varia
 * (0,35 a 0,90) e a camera se move pouco — o movimento aqui esta nos pulsos, nao
 * na camera.
 */
export const HOUSI_HUBSPOT_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'project:housi-hubspot',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: 0, y: 0.25, z: 3.1 },
      cameraTarget: { x: -0.05, y: 0, z: 0 },
      expansion: 0.3,
      emphasis: 0.2,
      flowSpeed: 0.35,
      focusedNodeIndex: null,
    },
    {
      at: 0.52,
      cameraPosition: { x: 0.22, y: 0.3, z: 2.92 },
      cameraTarget: { x: 0.02, y: 0.02, z: 0 },
      expansion: 0.7,
      emphasis: 0.55,
      flowSpeed: 0.75,
      focusedNodeIndex: 0,
    },
    {
      at: 1,
      cameraPosition: { x: 0.4, y: 0.34, z: 2.84 },
      cameraTarget: { x: 0.06, y: 0.03, z: 0 },
      expansion: 1,
      emphasis: 0.75,
      flowSpeed: 0.9,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.1, y: 0.2, z: 2.76 },
    max: { x: 0.5, y: 0.4, z: 3.2 },
  },
  cameraTargetBounds: {
    min: { x: -0.1, y: -0.05, z: -0.05 },
    max: { x: 0.1, y: 0.08, z: 0.05 },
  },
  maxFlowSpeed: 0.95,
  easing: 'easeInOut',
};

/**
 * C6 — arquitetura deste portfolio: build estatico → CDN → cliente. A camera
 * varre da esquerda para a direita porque o grafo e uma linha de pipeline, e ler
 * pipeline e ler da origem para o destino.
 */
export const SITE_CHOREOGRAPHY: ChoreographyConfig = {
  id: 'site',
  keyframes: [
    {
      at: 0,
      cameraPosition: { x: -0.5, y: 0.28, z: 2.95 },
      cameraTarget: { x: -0.12, y: 0, z: 0 },
      expansion: 0.3,
      emphasis: 0.25,
      flowSpeed: 0.3,
      focusedNodeIndex: null,
    },
    {
      at: 0.5,
      cameraPosition: { x: -0.05, y: 0.32, z: 2.82 },
      cameraTarget: { x: 0, y: 0.02, z: 0 },
      expansion: 0.7,
      emphasis: 0.55,
      flowSpeed: 0.55,
      focusedNodeIndex: 0,
    },
    {
      at: 1,
      cameraPosition: { x: 0.35, y: 0.36, z: 2.75 },
      cameraTarget: { x: 0.1, y: 0.03, z: 0 },
      expansion: 1,
      emphasis: 0.75,
      flowSpeed: 0.7,
      focusedNodeIndex: null,
    },
  ],
  cameraPositionBounds: {
    min: { x: -0.6, y: 0.2, z: 2.68 },
    max: { x: 0.45, y: 0.45, z: 3.05 },
  },
  cameraTargetBounds: {
    min: { x: -0.2, y: -0.05, z: -0.05 },
    max: { x: 0.15, y: 0.08, z: 0.05 },
  },
  maxFlowSpeed: 0.75,
  easing: 'easeInOut',
};

/**
 * Coreografia por seccao com cena 3D.
 *
 * O tipo `Record<SceneSectionId, ...>` obriga a cobrir as 7 cenas: acrescentar
 * um projeto ao mapa de cenas sem declarar sua coreografia quebra o build.
 */
export const CHOREOGRAPHY_BY_SECTION: Readonly<Record<SceneSectionId, ChoreographyConfig>> = {
  hero: HERO_CHOREOGRAPHY,
  'project:gol-osb-eks': GOL_OSB_EKS_CHOREOGRAPHY,
  'project:gol-a11y': GOL_A11Y_CHOREOGRAPHY,
  'project:inspirali': INSPIRALI_CHOREOGRAPHY,
  'project:alright-finops': ALRIGHT_FINOPS_CHOREOGRAPHY,
  'project:housi-hubspot': HOUSI_HUBSPOT_CHOREOGRAPHY,
  site: SITE_CHOREOGRAPHY,
};

/** Todas as coreografias, na ordem de leitura do documento. */
export const CHOREOGRAPHIES: readonly ChoreographyConfig[] = [
  HERO_CHOREOGRAPHY,
  GOL_OSB_EKS_CHOREOGRAPHY,
  GOL_A11Y_CHOREOGRAPHY,
  INSPIRALI_CHOREOGRAPHY,
  ALRIGHT_FINOPS_CHOREOGRAPHY,
  HOUSI_HUBSPOT_CHOREOGRAPHY,
  SITE_CHOREOGRAPHY,
];
