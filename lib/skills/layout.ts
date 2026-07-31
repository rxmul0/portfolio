/**
 * Geometria do mapa de habilidades (a "teia").
 *
 * ## Por que a geometria fica separada do componente
 *
 * Posicao de no e derivada de trigonometria, e trigonometria dentro de JSX e
 * intestavel: para verificar que nenhum rotulo escapa da moldura seria preciso
 * montar o componente e medir o DOM. Aqui e uma funcao pura de dados de entrada
 * para coordenadas, entao a propriedade "todo no cabe na moldura" e uma assercao
 * direta.
 *
 * ## Como o espaco e repartido
 *
 * Cada ramo recebe um setor angular **proporcional ao numero de itens** que
 * carrega, nao uma fatia igual. Fatias iguais amontoariam os cinco itens de
 * `frontend` no mesmo arco em que os quatro de `quality` respiram, e a colisao de
 * rotulos apareceria so num ramo.
 *
 * ## Por que os raios das folhas alternam
 *
 * Vinte e dois rotulos num unico anel colidem: sobra pouco mais de meio
 * caractere de folga entre vizinhos. Alternar dois raios intercala os rotulos em
 * duas circunferencias e dobra o espaco horizontal disponivel para cada um, que e
 * o mesmo truque de um grafico de rosca com rotulos externos.
 *
 * O sistema de coordenadas e o do SVG: `x` cresce para a direita, `y` para baixo,
 * origem no centro do mapa.
 */

/** Ponto no plano do mapa, em unidades arbitrarias centradas na origem. */
export interface WebPoint {
  readonly x: number;
  readonly y: number;
}

/** Lado do mapa em que o no caiu; decide o alinhamento do rotulo. */
export type WebSide = 'left' | 'right';

export interface LaidOutSkill {
  readonly id: string;
  readonly branchId: string;
  readonly point: WebPoint;
  readonly angleDeg: number;
  readonly side: WebSide;
}

export interface LaidOutBranch {
  readonly id: string;
  readonly point: WebPoint;
  readonly angleDeg: number;
  /** Limites do setor do ramo, em graus, na ordem de varredura. */
  readonly startAngleDeg: number;
  readonly endAngleDeg: number;
  readonly side: WebSide;
  readonly skillIds: readonly string[];
}

export interface WebLayout {
  /** Raio util: nenhum no ultrapassa esta distancia da origem. */
  readonly radius: number;
  readonly branches: readonly LaidOutBranch[];
  readonly skills: readonly LaidOutSkill[];
  /** Raios dos aneis decorativos da teia, do interno para o externo. */
  readonly ringRadii: readonly number[];
}

/** Entrada minima: um ramo e um identificador com a lista de itens que ele agrupa. */
export interface WebBranchInput {
  readonly id: string;
  readonly itemIds: readonly string[];
}

export interface WebLayoutOptions {
  /** Raio util do mapa. */
  readonly radius?: number;
  /** Distancia dos nos de ramo, como fracao do raio util. */
  readonly branchRadiusRatio?: number;
  /**
   * Fracoes do raio util usadas pelas folhas, alternadas em sequencia. Duas
   * entradas produzem o intercalado; uma entrada produz anel unico.
   */
  readonly leafRadiusRatios?: readonly number[];
  /** Angulo do primeiro setor. -90 coloca o inicio no topo do mapa. */
  readonly startAngleDeg?: number;
  /**
   * Folga em cada extremidade do setor, como fracao da largura do setor. Impede
   * que a ultima folha de um ramo encoste na primeira do ramo seguinte.
   */
  readonly sectorPaddingRatio?: number;
}

const DEFAULTS = {
  radius: 100,
  branchRadiusRatio: 0.42,
  leafRadiusRatios: [1, 0.76],
  startAngleDeg: -90,
  sectorPaddingRatio: 0.1,
} as const satisfies Required<WebLayoutOptions>;

const DEGREES_IN_TURN = 360;

/** Converte graus em radianos. */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Casas decimais mantidas nas coordenadas.
 *
 * ## Por que arredondar e obrigatorio, nao cosmetico
 *
 * As coordenadas vao direto para atributos de SVG. Sem arredondamento elas saem
 * com a precisao completa do double — `-42.745351574480665` — e servidor e cliente
 * podem serializar **o mesmo** numero com contagens de digitos diferentes
 * (`-42.74535157448067` no cliente). O React compara as strings do atributo, ve
 * diferenca e acusa erro de hidratacao, apesar de o valor numerico ser identico.
 *
 * Tres casas em um mapa de algumas centenas de pixels equivalem a milesimos de
 * pixel: nada se perde visualmente, e o HTML fica menor.
 */
const COORDINATE_PRECISION = 3;

function round(value: number): number {
  const factor = 10 ** COORDINATE_PRECISION;
  return Math.round(value * factor) / factor;
}

/** Ponto na circunferencia de raio `radius` no angulo `degrees`. */
export function polar(degrees: number, radius: number): WebPoint {
  const radians = toRadians(degrees);
  return {
    x: round(Math.cos(radians) * radius),
    y: round(Math.sin(radians) * radius),
  };
}

/**
 * Lado do mapa correspondente a um angulo.
 *
 * ## Por que nao usa o sinal do cosseno
 *
 * A primeira versao devolvia `right` quando `Math.cos(rad) >= 0`. Parece
 * equivalente e nao e: em 90 e 270 graus o cosseno exato e zero, mas o valor
 * calculado e um residuo da ordem de 1e-16 cujo **sinal depende de como o angulo
 * chegou**. `sideOf(-90)` dava `right` e `sideOf(270)` dava `left`, para o mesmo
 * angulo. Uma funcao de classificacao que responde diferente para entradas
 * equivalentes e uma armadilha esperando o primeiro rotulo alinhado pela lateral.
 *
 * Normalizar primeiro e comparar intervalos torna o resultado independente da
 * forma como o angulo foi escrito. As fronteiras exatas (90 e 270, base e topo do
 * mapa) ficam em `right` por convencao — a escolha e arbitraria, mas e estavel.
 */
export function sideOf(degrees: number): WebSide {
  const normalized =
    ((degrees % DEGREES_IN_TURN) + DEGREES_IN_TURN) % DEGREES_IN_TURN;

  return normalized <= 90 || normalized >= 270 ? 'right' : 'left';
}

/**
 * Converte uma coordenada do mapa em porcentagem de um contentor quadrado.
 *
 * Os nos sao botoes HTML posicionados por `left`/`top`, e nao elementos SVG, para
 * herdarem foco, hover e leitura de texto nativos. A conversao vive aqui para que
 * o componente nao repita a aritmetica em dois eixos.
 */
export function toPercent(coordinate: number, radius: number): number {
  return 50 + (coordinate / radius) * 50;
}

/**
 * Distribui ramos e folhas em torno da origem.
 *
 * Ramos sem itens sao mantidos na saida com setor de largura zero em vez de
 * descartados: descartar mudaria silenciosamente a contagem que a legenda exibe.
 */
export function layoutSkillWeb(
  branches: readonly WebBranchInput[],
  options: WebLayoutOptions = {},
): WebLayout {
  const {
    radius,
    branchRadiusRatio,
    leafRadiusRatios,
    startAngleDeg,
    sectorPaddingRatio,
  } = { ...DEFAULTS, ...options };

  const totalItems = branches.reduce(
    (total, branch) => total + branch.itemIds.length,
    0,
  );

  const laidOutBranches: LaidOutBranch[] = [];
  const laidOutSkills: LaidOutSkill[] = [];

  let cursorDeg = startAngleDeg;
  // Contador global, e nao por ramo: a alternancia de raio precisa continuar na
  // fronteira entre dois ramos, senao duas folhas vizinhas de ramos diferentes
  // caem no mesmo anel exatamente onde estao mais proximas.
  let leafIndex = 0;

  for (const branch of branches) {
    const sectorDeg =
      totalItems === 0
        ? 0
        : (DEGREES_IN_TURN * branch.itemIds.length) / totalItems;

    const startDeg = cursorDeg;
    const endDeg = cursorDeg + sectorDeg;
    const branchAngleDeg = startDeg + sectorDeg / 2;

    laidOutBranches.push({
      id: branch.id,
      point: polar(branchAngleDeg, radius * branchRadiusRatio),
      angleDeg: branchAngleDeg,
      startAngleDeg: startDeg,
      endAngleDeg: endDeg,
      side: sideOf(branchAngleDeg),
      skillIds: branch.itemIds,
    });

    const padding = sectorDeg * sectorPaddingRatio;
    const usableDeg = sectorDeg - padding * 2;
    const count = branch.itemIds.length;

    branch.itemIds.forEach((itemId, index) => {
      // Passo pelo centro da fatia: com `index / count` a primeira folha ficaria
      // colada na borda do setor e a ultima sobraria um vao do tamanho do passo.
      const offset =
        count === 1 ? usableDeg / 2 : (usableDeg * (index + 0.5)) / count;
      const angleDeg = startDeg + padding + offset;
      const ratio = leafRadiusRatios[leafIndex % leafRadiusRatios.length] ?? 1;

      laidOutSkills.push({
        id: itemId,
        branchId: branch.id,
        point: polar(angleDeg, radius * ratio),
        angleDeg,
        side: sideOf(angleDeg),
      });

      leafIndex += 1;
    });

    cursorDeg = endDeg;
  }

  return {
    radius,
    branches: laidOutBranches,
    skills: laidOutSkills,
    // Tres aneis: o externo passa pelas folhas do anel mais distante, os internos
    // dao a leitura de teia sem competir com as arestas.
    ringRadii: [
      round(radius * 0.28),
      round(radius * branchRadiusRatio),
      round(radius * 0.76),
      round(radius),
    ],
  };
}
