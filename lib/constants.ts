/**
 * Constantes de projeto: os tetos e limiares que tornam o comportamento do Site
 * verificavel.
 *
 * Regras deste modulo:
 * - Somente constantes. Nenhuma funcao de negocio, nenhum tipo de dominio.
 * - Cada valor vem do design.md (Low-Level Design -> Constantes de projeto) ou
 *   de um criterio de aceitacao do requirements.md, citado no comentario.
 * - Cada constante e declarada com `as const`, entao seu tipo e o proprio valor
 *   literal. Assim os tetos ficam verificaveis em tempo de compilacao e nao
 *   podem ser reatribuidos nem alargados para `number` em silencio.
 */

/* -------------------------------------------------------------------------- */
/* Orcamento de GPU: quantas cenas podem existir por quadro                    */
/* -------------------------------------------------------------------------- */

/**
 * Maximo de Views renderizadas por quadro no canvas compartilhado.
 *
 * Protege o orcamento de quadro: cada View extra multiplica draw calls e
 * trocas de estado no unico `WebGLRenderer`. Duas views cobrem o unico caso
 * legitimo de sobreposicao (a secao que sai e a que entra durante o scroll);
 * uma terceira nunca esta visivel o suficiente para justificar o custo.
 *
 * Origem: design.md; criterio 12.2.
 */
export const MAX_ACTIVE_VIEWS = 2 as const;

/* -------------------------------------------------------------------------- */
/* Cascatas de texto: tetos de espera pela leitura                             */
/* -------------------------------------------------------------------------- */

/**
 * Maximo de Cascatas em execucao simultanea.
 *
 * Protege a legibilidade e o orcamento de animacao: acima disso o visitante
 * perde o rastro de qual bloco esta se revelando, e o custo de layout cresce
 * sem ganho perceptivel. Ao pedir a quarta, a mais antiga e encerrada em estado
 * final visivel.
 *
 * Origem: design.md; criterio 11.8.
 */
export const MAX_CONCURRENT_CASCADES = 3 as const;

/**
 * Teto de duracao total de qualquer Cascata, em milissegundos.
 *
 * Este e o limite de espera pela leitura, nao um parametro estetico: o texto e
 * o conteudo, e nenhuma revelacao pode fazer o visitante aguardar mais de
 * 900 ms para poder ler. Inclui atrasos e transicoes individuais.
 *
 * Origem: design.md; criterio 11.2.
 */
export const CASCADE_MAX_TOTAL_MS = 900 as const;

/**
 * Maximo de unidades escalonaveis aceitas por uma Cascata.
 *
 * Define o dominio de entrada de `staggerDelays`: de 0 a 64 unidades a funcao
 * precisa devolver exatamente uma lista de atrasos finitos, sem lancar
 * excecao. Acima disso o escalonamento deixa de ser percebido como cascata e
 * passa a ser ruido, alem de encostar no teto de duracao total.
 *
 * Origem: criterio 11.3.
 */
export const CASCADE_MAX_UNITS = 64 as const;

/**
 * Limite de caracteres por camada para manter granularidade por caractere.
 *
 * Protege ao mesmo tempo a leitura e o custo de DOM: dividir uma camada longa
 * em um elemento por caractere multiplica nos e empurra a cascata contra o teto
 * de 900 ms. Acima de 24 caracteres a camada e escalonada por elemento. A
 * avaliacao e por camada, de forma independente.
 *
 * Origem: criterio 11.7.
 */
export const CASCADE_MAX_CHAR_UNITS = 24 as const;

/* -------------------------------------------------------------------------- */
/* Acessibilidade: movimento reduzido                                          */
/* -------------------------------------------------------------------------- */

/**
 * Teto de duracao efetiva de qualquer animacao sob Movimento_Reduzido, em
 * milissegundos.
 *
 * Nao e zero de proposito: 120 ms mantem a transicao curta o suficiente para
 * nao provocar desconforto vestibular e ainda preserva a dica visual de
 * mudanca de estado. A preferencia do visitante prevalece sobre qualquer
 * duracao solicitada pelo codigo de animacao.
 *
 * Origem: design.md; criterio 16.2.
 */
export const REDUCED_MOTION_MAX_MS = 120 as const;

/* -------------------------------------------------------------------------- */
/* Rolagem                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Teto de inercia da rolagem suavizada, em milissegundos.
 *
 * Protege o controle do visitante sobre a pagina: passado 1 s do ultimo evento
 * de entrada, a rolagem precisa ter praticamente parado (variacao inferior a
 * 1 pixel entre quadros). Inercia mais longa faz a pagina parecer nao
 * responder ao comando.
 *
 * Origem: design.md; criterio 10.9.
 */
export const LENIS_MAX_INERTIA_MS = 1000 as const;

/* -------------------------------------------------------------------------- */
/* Governanca de performance: histerese de Tier                                */
/* -------------------------------------------------------------------------- */

/**
 * Tempo continuo de quadros dentro do orcamento exigido antes de promover o
 * Tier, em milissegundos. Tambem e a janela usada para contar trocas de Tier.
 *
 * A assimetria em relacao a degradacao e intencional: promover cedo devolve o
 * efeito e, se o dispositivo nao aguentar, produz oscilacao visivel de
 * qualidade. Tres segundos estaveis sao evidencia suficiente de folga real.
 *
 * Origem: design.md; criterios 13.4 e 13.5.
 */
export const TIER_PROMOTE_STABLE_MS = 3000 as const;

/**
 * Mediana de duracao de quadro na janela movel que aciona degradacao imediata
 * de Tier, em milissegundos.
 *
 * 22 ms fica acima do orcamento de 60 fps (16,7 ms) e abaixo do limiar em que
 * a queda passa a ser obvia. A degradacao acontece na mesma amostra, sem
 * espera: um quadro ruim visivel custa mais ao visitante do que perder um
 * efeito.
 *
 * Origem: design.md; criterio 13.3.
 */
export const TIER_DEGRADE_BUDGET_MS = 22 as const;

/**
 * Tamanho maximo da janela movel de amostras de desempenho, sempre as mais
 * recentes.
 *
 * Limita memoria e custo do calculo da mediana e mantem a decisao ancorada no
 * presente: 45 amostras cobrem aproximadamente o ultimo segundo de renderizacao
 * em cadencia saudavel, entao a leitura reage a condicao atual do dispositivo,
 * nao ao historico da sessao.
 *
 * Origem: design.md; criterio 13.6.
 */
export const PERF_WINDOW = 45 as const;

/* -------------------------------------------------------------------------- */
/* Layout de topologia em build time                                           */
/* -------------------------------------------------------------------------- */

/**
 * Distancia euclidiana minima entre dois nos distintos no espaco normalizado
 * de -1 a 1 por eixo.
 *
 * Protege a legibilidade do grafo: abaixo disso os nos se sobrepoem na
 * projecao e o diagrama deixa de comunicar arquitetura. E um invariante de
 * build, nao um ajuste visual: se a relaxacao nao alcancar essa separacao, o
 * build falha informando o par de nos e a distancia obtida.
 *
 * Origem: design.md; criterio 9.5.
 */
export const MIN_NODE_DISTANCE = 0.12 as const;

/**
 * Teto de iteracoes da relaxacao de forcas por Topologia.
 *
 * Garante terminacao: o calculo encerra no primeiro entre 400 iteracoes e
 * deslocamento maximo de no abaixo de 0,001. Sem teto explicito um grafo
 * patologico poderia travar o build.
 *
 * Origem: criterio 9.9.
 */
export const MAX_ITERATIONS = 400 as const;

/* -------------------------------------------------------------------------- */
/* Coreografia da cena                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Constante de Lipschitz maxima do Estado_de_Cena, em unidades por unidade de
 * Progresso.
 *
 * Protege contra salto de camera durante scroll rapido: para qualquer par de
 * progressos separados por Delta, a variacao de posicao de camera, de alvo, de
 * expansao, de enfase e de velocidade de fluxo fica limitada a 4 vezes Delta.
 * E o que torna a coreografia continua de forma verificavel, em vez de apenas
 * parecer suave em um dispositivo.
 *
 * Origem: criterio 10.8.
 */
export const SCENE_LIPSCHITZ_MAX = 4 as const;
