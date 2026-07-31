/**
 * Dicionario de interface em pt-BR (tarefa 2.3).
 *
 * Este arquivo e a **forma canonica** do dicionario: o tipo `UIDictionary` e
 * derivado dele, e o dicionario `en` e tipado por esse tipo. Consequencia
 * pratica: chave esquecida ou sobrando no ingles e erro de compilacao, antes de
 * qualquer execucao do Validador_de_Conteudo (requisito 7.3). O validador cobre
 * o que o tipo nao alcanca — valor presente mas vazio (requisito 7.4).
 *
 * Regras deste modulo:
 * - Somente string e objeto aninhado. Nenhum array e nenhuma interpolacao de
 *   dado: o dicionario e rotulo de interface, nunca conteudo de projeto (isso e
 *   a tarefa 2.4).
 * - Nenhum numero de contribuicao. Nenhum termo de resultado de negocio de
 *   cliente e nenhum simbolo monetario (requisitos 5.5, 5.6).
 * - Nenhum dado interno de ambiente e nenhuma URL: valores de dicionario estao
 *   no escopo das verificacoes de Dado_Interno (requisito 8.1).
 */

import type { EdgeProtocol, NodeKind } from '@/lib/types';

/**
 * Achata a forma de um dicionario mantendo as chaves e alargando todo valor
 * folha para `string`.
 *
 * O alargamento e o ponto: o ingles precisa ter exatamente as mesmas chaves,
 * mas nao os mesmos textos literais do portugues.
 */
export type DictionaryShape<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DictionaryShape<T[K]>;
};

/**
 * Rotulos de tipo de no e de protocolo de aresta.
 *
 * Declarados como mapa total sobre `NodeKind` e `EdgeProtocol` para que
 * acrescentar uma categoria de no ao dominio quebre o typecheck aqui, e nao o
 * Espelho_DOM em producao (requisito 15.3).
 */
const nodeKindLabels: Record<NodeKind, string> = {
  client: 'Cliente',
  edge: 'Borda de rede',
  gateway: 'Gateway de API',
  compute: 'Computação',
  container: 'Contêiner',
  queue: 'Fila',
  database: 'Banco de dados',
  storage: 'Armazenamento',
  identity: 'Identidade',
  observability: 'Observabilidade',
  external: 'Serviço externo',
};

const edgeProtocolLabels: Record<EdgeProtocol, string> = {
  https: 'HTTPS',
  soap: 'SOAP',
  rest: 'REST',
  grpc: 'gRPC',
  sqs: 'Fila de mensagens (SQS)',
  sns: 'Tópico de eventos (SNS)',
  jdbc: 'JDBC',
  internal: 'Chamada interna',
};

export const ptBRDictionary = {
  /** Primeiro elemento focavel do documento (requisito 15.10). */
  skipToContent: 'Pular para o conteúdo',

  /**
   * Seccoes na ordem exata do criterio 6.7: herói, manifesto, projetos, outras
   * participações, sobre, stack, acessibilidade, arquitetura deste site,
   * contato. `nav` e o rotulo curto do menu; `title` e o cabecalho da seccao.
   */
  sections: {
    hero: { nav: 'Início', title: 'Apresentação' },
    manifesto: { nav: 'Manifesto', title: 'Como eu trabalho' },
    projects: { nav: 'Projetos', title: 'Projetos comentados' },
    mentions: { nav: 'Outras participações', title: 'Outras participações' },
    about: { nav: 'Sobre', title: 'Sobre mim' },
    stack: { nav: 'Stack', title: 'Stack e certificações' },
    a11y: { nav: 'Acessibilidade', title: 'Acessibilidade' },
    site: { nav: 'Este site', title: 'Arquitetura deste site' },
    cta: { nav: 'Contato', title: 'Contato' },
  },

  navigation: {
    label: 'Navegação principal',
    sectionsLabel: 'Seções desta página',
    backToTop: 'Voltar ao topo',
  },

  /**
   * Cadeia de Atribuicao (DA-09). `deliveredVia` e a expressao de entrega
   * renderizada imediatamente depois do nome do cliente e antes do titulo do
   * projeto (requisitos 3.1, 4.2).
   */
  attribution: {
    clientLabel: 'Cliente',
    deliveredVia: 'via Alest Consultoria',
    deliveredViaLabel: 'Entrega',
    roleLabel: 'Papel',
    contributionLabel: 'Minha contribuição',
    contributionListLabel: 'O que eu fiz neste projeto',
    consultancyNote: 'Projeto de cliente entregue pelo time da consultoria.',
  },

  /**
   * Metrica_de_Contribuicao. `pendingMarker` e `pendingNote` sao a marcacao
   * textual explicita de pendencia: no estado `pending` o bloco renderiza o
   * rotulo acompanhado dessa marcacao e nunca sai vazio (requisitos 5.3, 5.4).
   */
  metric: {
    headlineLabel: 'Minha contribuição em número',
    supportingLabel: 'Outros números da minha contribuição',
    pendingMarker: 'a informar',
    pendingNote: 'número ainda não informado',
    pendingAccessibleLabel: 'Número ainda não informado para esta métrica',
  },

  /** Metadados do bloco de projeto, renderizados depois da metrica de manchete. */
  meta: {
    counterLabel: 'Projeto',
    counterSeparator: 'de',
    periodLabel: 'Período',
    periodPresent: 'atual',
    periodSeparator: 'até',
    sectorLabel: 'Setor',
    stackLabel: 'Stack',
    summaryLabel: 'Resumo',
  },

  /**
   * Espelho_DOM da Topologia: a forma acessivel do conteudo do canvas
   * (requisitos 15.2 a 15.5). `connectsTo` e o rotulo de conexao entre nos.
   */
  topology: {
    mirrorLabel: 'Arquitetura em lista',
    mirrorTitle: 'Nós da arquitetura',
    mirrorHint: 'Use Tab para percorrer os nós e Shift + Tab para voltar.',
    diagramNote: 'O diagrama é decorativo: a lista abaixo tem o mesmo conteúdo.',
    nodeLabel: 'Nó',
    nodeKindLabel: 'Tipo',
    nodeDescriptionLabel: 'Descrição',
    nodeGroupLabel: 'Agrupamento',
    connectionsLabel: 'Conexões de saída',
    connectsTo: 'conecta a',
    connectsBothWays: 'conecta nos dois sentidos com',
    protocolLabel: 'Protocolo',
    noConnections: 'Sem conexões de saída',
    phaseBefore: 'Antes',
    phaseAfter: 'Depois',
    conceptualNote: 'Representação conceitual de padrão arquitetural.',
    nodeKinds: nodeKindLabels,
    protocols: edgeProtocolLabels,
  },

  /** Acoes: alternancia de idioma, curriculo e contato. */
  actions: {
    languageSwitch: 'English',
    languageSwitchLabel: 'Idioma',
    languageSwitchAccessibleLabel: 'Ver este site em inglês',
    resume: 'Currículo em PDF',
    resumeAccessibleLabel: 'Abrir o currículo em PDF',
    email: 'Enviar e-mail',
    emailLabel: 'E-mail',
    copyEmail: 'Copiar e-mail',
  },

  /** Textos da seccao de acessibilidade e dos avisos de preferencia do sistema. */
  a11y: {
    reducedMotionNote: 'Este site respeita a preferência de movimento reduzido do seu sistema.',
    keyboardNote: 'Todo o conteúdo é alcançável por teclado.',
    domFirstNote: 'Todo conteúdo do diagrama existe como texto nesta página.',
    noScriptNote: 'Esta página funciona sem JavaScript e sem WebGL.',
  },
} as const;

/**
 * Contrato de chaves do dicionario de interface, derivado da forma do pt-BR.
 *
 * Todo outro idioma e tipado por aqui: chave faltante e chave desconhecida
 * reprovam o typecheck (requisito 7.3).
 */
export type UIDictionary = DictionaryShape<typeof ptBRDictionary>;
