/**
 * Stack tecnica, com nivel de dominio por ferramenta.
 *
 * ## Por que existe um nivel e nao so uma lista
 *
 * Uma lista de vinte e duas tecnologias em pilha diz "encostei em tudo" e nao diz
 * onde a pessoa e forte. A pergunta que um tech lead faz na primeira leitura e
 * exatamente essa. Declarar o nivel responde antes de ele perguntar, e uma lista
 * honesta sobrevive a entrevista tecnica — uma lista inflada nao.
 *
 * ## O que cada nivel significa
 *
 * - `core`: trabalha nisso todo dia e resolve problema novo sem consultar tutorial.
 * - `working`: usa em producao, com apoio de documentacao para o caso incomum.
 * - `growing`: conhece o suficiente para acompanhar, ainda construindo repertorio.
 *
 * Nao existe rotulo de "ponto fraco". Nao e maquiagem: `growing` **e** o ponto
 * fraco, dito de forma que informa em vez de depreciar. Um portfolio que anuncia
 * fraqueza como fraqueza perde a vaga sem ganhar nada em honestidade — o dado
 * relevante para quem contrata e a distancia entre o que a pessoa domina e o que
 * ela ainda esta construindo, e essa distancia esta declarada.
 *
 * ## Como os niveis foram atribuidos
 *
 * Por evidencia dentro deste proprio repositorio: aparece nos projetos de
 * `content/projects.ts`, nos destaques de `content/experience.ts` ou nas
 * certificacoes de `content/certifications.ts`. Nada de auto-elogio sem lastro.
 *
 * **Revisar antes de publicar.** Nivel e autoavaliacao, e o autor e a unica fonte
 * legitima. Os valores abaixo sao a leitura das evidencias registradas, nao um
 * dado que ele informou.
 */

import type { LocalizedText } from '@/lib/types';

export type SkillLevel = 'core' | 'working' | 'growing';

export interface SkillItem {
  /** Identificador estavel; usado como chave de layout e de destaque. */
  readonly id: string;
  /** Nome da ferramenta. Nome proprio de produto: igual nos dois idiomas. */
  readonly label: string;
  readonly level: SkillLevel;
  /** Onde ele usou isso. Uma frase, com lastro em projeto ou credencial. */
  readonly note: LocalizedText;
}

export interface StackGroup {
  readonly id: string;
  readonly label: LocalizedText;
  /**
   * Rotulo curto, para o no de ramo no mapa.
   *
   * Existe porque "Nuvem e infraestrutura" e "Back-end e integração" desenhavam
   * pilulas mais largas que o raio interno da teia: elas atravessavam o nucleo e
   * cobriam os nos vizinhos. A forma longa continua sendo a usada na lista, onde
   * ha largura para ela.
   */
  readonly short: LocalizedText;
  readonly items: readonly SkillItem[];
}

/** Rotulo de cada nivel, para a legenda e para o painel de detalhe. */
export const SKILL_LEVEL_LABEL: Readonly<Record<SkillLevel, LocalizedText>> = {
  core: { 'pt-BR': 'Domínio', en: 'Core' },
  working: { 'pt-BR': 'Uso corrente', en: 'Working' },
  growing: { 'pt-BR': 'Em evolução', en: 'Growing' },
};

/** Ordem de exibicao da legenda: do mais forte para o em construcao. */
export const SKILL_LEVELS: readonly SkillLevel[] = ['core', 'working', 'growing'];

export const STACK: readonly StackGroup[] = [
  {
    id: 'core',
    label: { 'pt-BR': 'Linguagem', en: 'Language' },
    short: { 'pt-BR': 'Linguagem', en: 'Language' },
    items: [
      {
        id: 'typescript',
        label: 'TypeScript',
        level: 'core',
        note: {
          'pt-BR': 'Linguagem principal nos três projetos e neste site.',
          en: 'Main language across the three projects and this site.',
        },
      },
      {
        id: 'javascript',
        label: 'JavaScript',
        level: 'core',
        note: {
          'pt-BR': 'Base do que escrevo no navegador e no Node.',
          en: 'The base of what I write in the browser and on Node.',
        },
      },
      {
        id: 'sql',
        label: 'SQL',
        level: 'working',
        note: {
          'pt-BR': 'Consulta e modelagem para as camadas de dados que implementei.',
          en: 'Querying and modelling for the data layers I implemented.',
        },
      },
      {
        id: 'java',
        label: 'Java',
        level: 'growing',
        note: {
          'pt-BR': 'Leio e altero código existente; ainda não conduzi projeto nela.',
          en: 'I read and change existing code; I have not led a project in it yet.',
        },
      },
    ],
  },
  {
    id: 'frontend',
    label: { 'pt-BR': 'Front-end', en: 'Front-end' },
    short: { 'pt-BR': 'Front-end', en: 'Front-end' },
    items: [
      {
        id: 'react',
        label: 'React',
        level: 'core',
        note: {
          'pt-BR': 'Telas do painel acadêmico e a interface deste site.',
          en: 'Academic dashboard screens and this site’s interface.',
        },
      },
      {
        id: 'html',
        label: 'HTML',
        level: 'core',
        note: {
          'pt-BR': 'Semântica correta é o primeiro requisito de acessibilidade.',
          en: 'Correct semantics is the first accessibility requirement.',
        },
      },
      {
        id: 'css',
        label: 'CSS',
        level: 'core',
        note: {
          'pt-BR': 'Layout, animação de composição e resposta a preferência de movimento.',
          en: 'Layout, compositor animation and response to motion preferences.',
        },
      },
      {
        id: 'nextjs',
        label: 'Next.js',
        level: 'working',
        note: {
          'pt-BR': 'App Router com geração estática: é o que serve este portfólio.',
          en: 'App Router with static generation: it is what serves this portfolio.',
        },
      },
      {
        id: 'angular',
        label: 'Angular',
        level: 'working',
        note: {
          'pt-BR': 'Frente de aquisição web avaliada no trabalho de acessibilidade.',
          en: 'The web acquisition front assessed in the accessibility work.',
        },
      },
    ],
  },
  {
    id: 'backend',
    label: { 'pt-BR': 'Back-end e integração', en: 'Back-end and integration' },
    short: { 'pt-BR': 'Back-end', en: 'Back-end' },
    items: [
      {
        id: 'nodejs',
        label: 'Node.js',
        level: 'core',
        note: {
          'pt-BR': 'Runtime dos serviços de integração que migrei e das APIs que escrevi.',
          en: 'Runtime of the integration services I migrated and the APIs I wrote.',
        },
      },
      {
        id: 'rest',
        label: 'REST',
        level: 'core',
        note: {
          'pt-BR': 'Reescrevi endpoints SOAP em REST preservando o contrato dos consumidores.',
          en: 'I rewrote SOAP endpoints as REST while preserving consumer contracts.',
        },
      },
      {
        id: 'soap',
        label: 'SOAP',
        level: 'working',
        note: {
          'pt-BR': 'Lado de origem da migração: entender o contrato antigo é o trabalho.',
          en: 'The source side of the migration: understanding the old contract is the work.',
        },
      },
      {
        id: 'webhooks',
        label: 'Webhooks',
        level: 'working',
        note: {
          'pt-BR': 'Integração assíncrona entre sistemas que não compartilham banco.',
          en: 'Asynchronous integration between systems that share no database.',
        },
      },
    ],
  },
  {
    id: 'cloud',
    label: { 'pt-BR': 'Nuvem e infraestrutura', en: 'Cloud and infrastructure' },
    short: { 'pt-BR': 'Nuvem', en: 'Cloud' },
    items: [
      {
        id: 'aws',
        label: 'AWS',
        level: 'core',
        note: {
          'pt-BR': 'Três certificações, incluindo Solutions Architect Professional.',
          en: 'Three certifications, including Solutions Architect Professional.',
        },
      },
      {
        id: 'kubernetes',
        label: 'Kubernetes',
        level: 'working',
        note: {
          'pt-BR': 'Destino da migração dos serviços de integração.',
          en: 'The target of the integration services migration.',
        },
      },
      {
        id: 'eks',
        label: 'Amazon EKS',
        level: 'working',
        note: {
          'pt-BR': 'Cluster gerenciado onde os serviços migrados rodam.',
          en: 'The managed cluster where the migrated services run.',
        },
      },
      {
        id: 'docker',
        label: 'Docker',
        level: 'working',
        note: {
          'pt-BR': 'Empacotamento dos serviços antes de irem para o cluster.',
          en: 'Packaging the services before they reach the cluster.',
        },
      },
      {
        id: 'github-actions',
        label: 'GitHub Actions',
        level: 'working',
        note: {
          'pt-BR': 'Pipelines de integração e entrega contínua que configurei.',
          en: 'The continuous integration and delivery pipelines I set up.',
        },
      },
    ],
  },
  {
    id: 'quality',
    label: { 'pt-BR': 'Qualidade', en: 'Quality' },
    short: { 'pt-BR': 'Qualidade', en: 'Quality' },
    items: [
      {
        id: 'wcag',
        label: 'WCAG 2.2 AA',
        level: 'core',
        note: {
          'pt-BR': 'Avaliei telas critério por critério e virei cada achado em história.',
          en: 'I assessed screens criterion by criterion and turned each finding into a story.',
        },
      },
      {
        id: 'git',
        label: 'Git',
        level: 'core',
        note: {
          'pt-BR': 'Ramo curto, commit pequeno, revisão antes de mesclar.',
          en: 'Short branches, small commits, review before merging.',
        },
      },
      {
        id: 'vitest',
        label: 'Vitest',
        level: 'working',
        note: {
          'pt-BR': 'Testes de unidade e de propriedade da lógica deste site.',
          en: 'Unit and property tests for this site’s logic.',
        },
      },
      {
        id: 'playwright',
        label: 'Playwright',
        level: 'growing',
        note: {
          'pt-BR': 'Ponta a ponta em navegador; uso crescendo junto com este projeto.',
          en: 'End-to-end in a real browser; my use is growing with this project.',
        },
      },
    ],
  },
] as const;

/** Total de itens; alimenta o texto de apoio da seccao e o teste de conteudo. */
export const STACK_ITEM_COUNT = STACK.reduce(
  (total, group) => total + group.items.length,
  0,
);

/** Todos os itens em uma lista plana, na ordem em que os grupos aparecem. */
export const STACK_ITEMS: readonly SkillItem[] = STACK.flatMap(
  (group) => group.items,
);

/** Quantos itens estao em cada nivel; usado na legenda do mapa. */
export function countByLevel(level: SkillLevel): number {
  return STACK_ITEMS.filter((item) => item.level === level).length;
}
