/**
 * Os 3 projetos do acervo.
 *
 * ---------------------------------------------------------------------------
 * REGRAS DE ESCRITA — leia antes de editar qualquer texto deste arquivo
 * ---------------------------------------------------------------------------
 *
 * 1. **Atribuicao antes de tudo.** Sao projetos de clientes da Alest Consultoria,
 *    entregues pelo time da consultoria. Romulo participou como desenvolvedor.
 *    `role` descreve a funcao exercida — nunca lideranca que nao houve.
 *
 * 2. **`myContribution` em primeira pessoa, com verbo especifico.** "Migrei",
 *    "configurei", "cobri". Verbo especifico e o que separa contribuicao
 *    verificavel de texto de vitrine.
 *
 * 3. **Nenhuma metrica de resultado de negocio do cliente.** Receita, base de
 *    usuarios e conversao pertencem ao cliente. O eixo aqui e o que Romulo
 *    produziu.
 *
 * 4. **Toda metrica nasce `pending`.** Os numeros exatos ainda nao foram
 *    informados e nao serao inventados.
 *
 * 5. **Nenhum dado interno de ambiente.** Os nomes citados (Oracle Service Bus,
 *    EKS) sao produtos de mercado, nao recursos do ambiente do cliente.
 *
 * ---------------------------------------------------------------------------
 * DATAS — corrigidas, e por que
 * ---------------------------------------------------------------------------
 *
 * A primeira versao deste arquivo tinha projetos comecando em fev e mar de 2025.
 * Isso era impossivel: o autor entrou na Alest em **ago/2025**, como estagiario.
 * As datas eram invencao minha e foram substituidas por periodos dentro do
 * vinculo real.
 *
 * **Confirmar com o autor:** o mes de entrada em cada projeto e uma estimativa
 * conservadora, nao um dado informado. Ajuste antes de publicar.
 *
 * ---------------------------------------------------------------------------
 * TOPOLOGIA — apenas um projeto tem
 * ---------------------------------------------------------------------------
 *
 * Somente `gol-osb-eks` carrega diagrama 3D. E o projeto onde a arquitetura e a
 * historia: um barramento monolitico virando servicos em conteiner. Nos outros
 * dois, o diagrama seria enfeite competindo com o texto, e a lista de nos do
 * espelho DOM viraria ruido — foi exatamente essa poluicao que motivou a
 * simplificacao do portfolio.
 */

import type { ProjectEntry } from '@/lib/types';

const DELIVERED_BY = 'Alest Consultoria';

/** Textura de acabamento, igual em todos os blocos. */
const NOISE = { intensity: 0.05 } as const;

export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: 'gol-osb-eks',
    order: 1,
    client: 'GOL Linhas Aéreas',
    deliveredBy: DELIVERED_BY,
    role: {
      'pt-BR': 'Desenvolvedor — frente de integrações',
      en: 'Developer — integrations workstream',
    },
    sector: { 'pt-BR': 'Aviação', en: 'Aviation' },
    title: {
      'pt-BR': 'Do barramento monolítico a serviços em Kubernetes',
      en: 'From a monolithic bus to services on Kubernetes',
    },
    summary: {
      'pt-BR':
        'Serviços de integração que rodavam num barramento Oracle Service Bus passaram a rodar como serviços em contêiner num cluster EKS, com os endpoints SOAP reescritos em REST.',
      en: 'Integration services running on an Oracle Service Bus moved to containerised services on an EKS cluster, with SOAP endpoints rewritten as REST.',
    },
    period: { start: '2025-09', end: 'present' },
    stack: [
      'TypeScript',
      'Node.js',
      'Amazon EKS',
      'Kubernetes',
      'REST',
      'SOAP',
      'GitHub Actions',
    ],
    contributionMetric: {
      kind: 'pending',
      label: {
        'pt-BR': 'Endpoints SOAP migrados para REST',
        en: 'SOAP endpoints migrated to REST',
      },
    },
    supportingMetrics: [
      {
        kind: 'pending',
        label: {
          'pt-BR': 'Serviços migrados para o cluster',
          en: 'Services migrated to the cluster',
        },
      },
      {
        kind: 'pending',
        label: {
          'pt-BR': 'Pipelines de CI/CD que configurei',
          en: 'CI/CD pipelines I set up',
        },
      },
    ],
    topology: 'gol-osb-eks',
    media: { noise: NOISE },
    myContribution: [
      {
        'pt-BR':
          'Migrei os serviços EmailMarketing V2 e GetMemberB2E do Oracle Service Bus para contêineres no cluster EKS.',
        en: 'Migrated the EmailMarketing V2 and GetMemberB2E services from Oracle Service Bus to containers on the EKS cluster.',
      },
      {
        'pt-BR':
          'Reescrevi endpoints SOAP como REST, preservando o contrato esperado pelos consumidores existentes, e configurei os pipelines de entrega em GitHub Actions.',
        en: 'Rewrote SOAP endpoints as REST while preserving the contract expected by existing consumers, and set up the delivery pipelines in GitHub Actions.',
      },
    ],
  },

  {
    id: 'gol-a11y',
    order: 2,
    client: 'GOL Linhas Aéreas',
    deliveredBy: DELIVERED_BY,
    role: {
      'pt-BR': 'Desenvolvedor — frente de Aquisição Web',
      en: 'Developer — Web Acquisition workstream',
    },
    sector: { 'pt-BR': 'Aviação', en: 'Aviation' },
    title: {
      'pt-BR': 'Conformidade WCAG 2.2 AA nos canais digitais',
      en: 'WCAG 2.2 AA conformance across digital channels',
    },
    summary: {
      'pt-BR':
        'Avaliação de acessibilidade da frente de Aquisição Web contra os critérios da WCAG 2.2 no nível AA, convertida em histórias de usuário e especificação de interface para correção.',
      en: 'Accessibility assessment of the Web Acquisition workstream against WCAG 2.2 level AA criteria, turned into user stories and interface specs for remediation.',
    },
    period: { start: '2025-11', end: 'present' },
    stack: ['WCAG 2.2 AA', 'HTML', 'ARIA', 'Angular', 'Figma'],
    contributionMetric: {
      kind: 'pending',
      label: {
        'pt-BR': 'Critérios WCAG 2.2 AA cobertos no assessment',
        en: 'WCAG 2.2 AA criteria covered in the assessment',
      },
    },
    supportingMetrics: [
      {
        kind: 'pending',
        label: {
          'pt-BR': 'Histórias de usuário que escrevi',
          en: 'User stories I wrote',
        },
      },
    ],
    topology: 'gol-a11y',
    media: { noise: NOISE },
    myContribution: [
      {
        'pt-BR':
          'Avaliei as telas da frente de Aquisição Web contra os critérios de sucesso da WCAG 2.2 no nível AA.',
        en: 'Assessed the Web Acquisition screens against WCAG 2.2 level AA success criteria.',
      },
      {
        'pt-BR':
          'Converti cada achado em história de usuário com critério de aceitação verificável, especificando foco, rótulo programático e mensagem de erro.',
        en: 'Turned each finding into a user story with verifiable acceptance criteria, specifying focus, programmatic labels and error messages.',
      },
    ],
  },

  {
    id: 'inspirali-panel',
    order: 3,
    client: 'Inspirali',
    deliveredBy: DELIVERED_BY,
    role: {
      'pt-BR': 'Desenvolvedor fullstack',
      en: 'Fullstack developer',
    },
    sector: { 'pt-BR': 'Educação', en: 'Education' },
    title: {
      'pt-BR': 'Painel acadêmico',
      en: 'Academic dashboard',
    },
    summary: {
      'pt-BR':
        'Painel que reúne dados acadêmicos dispersos em uma interface única, com a camada de dados exposta por API e consumida pela interface.',
      en: 'A dashboard bringing scattered academic data into a single interface, with the data layer exposed through an API and consumed by the UI.',
    },
    period: { start: '2025-10', end: 'present' },
    stack: ['TypeScript', 'React', 'Node.js', 'REST'],
    contributionMetric: {
      kind: 'pending',
      label: {
        'pt-BR': 'Telas do painel que implementei',
        en: 'Dashboard screens I implemented',
      },
    },
    supportingMetrics: [
      {
        kind: 'pending',
        label: {
          'pt-BR': 'Endpoints de API que implementei',
          en: 'API endpoints I implemented',
        },
      },
    ],
    topology: 'inspirali-panel',
    media: { noise: NOISE },
    myContribution: [
      {
        'pt-BR':
          'Implementei telas do painel acadêmico em React com TypeScript, seguindo a especificação de interface.',
        en: 'Implemented academic dashboard screens in React with TypeScript, following the interface spec.',
      },
      {
        'pt-BR':
          'Implementei endpoints REST que expõem os dados acadêmicos consumidos pelo painel.',
        en: 'Implemented REST endpoints exposing the academic data consumed by the dashboard.',
      },
    ],
  },
] as const;

/** Quantidade de projetos publicados; alimenta o `TT` do contador. */
export const PROJECT_COUNT = PROJECTS.length;

/**
 * Projetos que renderizam diagrama 3D.
 *
 * Apenas um, por decisao de escopo: o diagrama existe onde a arquitetura e a
 * historia do projeto. Nos demais, viraria enfeite e a lista de nos do espelho
 * DOM viraria ruido.
 */
export const PROJECTS_WITH_SCENE: readonly string[] = ['gol-osb-eks'];

export function hasScene(projectId: string): boolean {
  return PROJECTS_WITH_SCENE.includes(projectId);
}
