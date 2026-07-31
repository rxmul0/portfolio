/**
 * Topologia do Projeto_Comentado 3 — Inspirali, Painel Academico.
 *
 * Entrega da Alest Consultoria; Romulo atuou como desenvolvedor no time. O
 * grafo conta a leitura do produto de ponta a ponta: **dado -> API -> UI**. Essa
 * e a coluna vertebral do painel, e e o que a cena precisa comunicar em poucos
 * segundos (requisito 4.3).
 *
 * Representacao conceitual, nao inventario de ambiente (DA-12). Todo rotulo
 * nomeia categoria ou funcao — "Base de registros academicos", nao o nome de uma
 * base; "API do painel academico", nao um endpoint. Nenhum identificador de
 * conta, hostname, endpoint, tabela ou fila real aparece aqui (requisito 8).
 *
 * 11 nos: densidade suficiente para separar origem do dado, camada de API e
 * superficies de uso sem transformar a cena em diagrama (criterio 9.15).
 */

import type { Topology } from '@/lib/types';

/** Agrupamentos conceituais: as tres camadas da leitura, mais a plataforma. */
const SOURCE = 'Origem do dado academico';
const API = 'Camada de API';
const UI = 'Interface do painel';
const PLATFORM = 'Plataforma compartilhada';

export const inspiraliPanelTopology: Topology = {
  id: 'inspirali-panel',
  layoutSeed: 2003,
  nodes: [
    {
      id: 'academic-records',
      kind: 'database',
      group: SOURCE,
      weight: 1.2,
      label: { 'pt-BR': 'Base de registros acadêmicos', en: 'Academic records store' },
      description: {
        'pt-BR':
          'Fonte de verdade do domínio acadêmico: matrículas, turmas e histórico, com esquema próprio e escrita transacional.',
        en: 'Source of truth for the academic domain: enrollments, classes and history, with its own schema and transactional writes.',
      },
    },
    {
      id: 'ingestion-job',
      kind: 'compute',
      group: SOURCE,
      weight: 1,
      label: { 'pt-BR': 'Rotina de carga de dados', en: 'Data ingestion job' },
      description: {
        'pt-BR':
          'Executa em janelas programadas, lê os registros de origem e prepara o formato que o painel consome, fora do caminho da requisição.',
        en: 'Runs on scheduled windows, reads source records and prepares the shape the panel consumes, off the request path.',
      },
    },
    {
      id: 'read-model',
      kind: 'database',
      group: SOURCE,
      weight: 1.1,
      label: { 'pt-BR': 'Modelo de leitura consolidado', en: 'Consolidated read model' },
      description: {
        'pt-BR':
          'Visão já agregada para consulta: separa a leitura do painel da escrita do sistema acadêmico e mantém a tela previsível.',
        en: 'Pre-aggregated view for querying: it separates panel reads from academic system writes and keeps the screen predictable.',
      },
    },
    {
      id: 'panel-api',
      kind: 'gateway',
      group: API,
      weight: 1.4,
      label: { 'pt-BR': 'API do painel acadêmico', en: 'Academic panel API' },
      description: {
        'pt-BR':
          'Fronteira única entre dado e interface: concentra autorização, contratos de resposta e paginação das consultas do painel.',
        en: 'Single boundary between data and interface: it concentrates authorization, response contracts and query pagination for the panel.',
      },
    },
    {
      id: 'query-cache',
      kind: 'database',
      group: API,
      weight: 0.9,
      label: { 'pt-BR': 'Cache de consultas', en: 'Query cache' },
      description: {
        'pt-BR':
          'Camada de leitura rápida à frente do modelo consolidado, para telas de listagem repetidas não custarem uma consulta nova a cada acesso.',
        en: 'Fast read layer in front of the consolidated model, so repeated list screens do not cost a new query on every visit.',
      },
    },
    {
      id: 'identity-provider',
      kind: 'identity',
      group: API,
      weight: 1,
      label: { 'pt-BR': 'Provedor de identidade', en: 'Identity provider' },
      description: {
        'pt-BR':
          'Autentica quem entra no painel e define o perfil de acesso, para a API decidir o que cada papel pode consultar.',
        en: 'Authenticates whoever enters the panel and defines the access profile, so the API can decide what each role may query.',
      },
    },
    {
      id: 'panel-web-app',
      kind: 'compute',
      group: UI,
      weight: 1.3,
      label: { 'pt-BR': 'Aplicação web do painel', en: 'Panel web application' },
      description: {
        'pt-BR':
          'Camada de interface que consome a API e resolve estado de tela, filtros e navegação entre as visões do painel.',
        en: 'Interface layer that consumes the API and resolves screen state, filters and navigation across the panel views.',
      },
    },
    {
      id: 'coordinator-view',
      kind: 'client',
      group: UI,
      weight: 1.1,
      label: { 'pt-BR': 'Visão da coordenação', en: 'Coordination view' },
      description: {
        'pt-BR':
          'Superfície de acompanhamento acadêmico: quem coordena abre o painel para ver turmas e situação de matrícula agrupadas.',
        en: 'Academic follow-up surface: coordination staff open the panel to see classes and enrollment status grouped together.',
      },
    },
    {
      id: 'student-view',
      kind: 'client',
      group: UI,
      weight: 1,
      label: { 'pt-BR': 'Visão do estudante', en: 'Student view' },
      description: {
        'pt-BR':
          'Mesma API, outro perfil de acesso: o estudante enxerga apenas o próprio contexto acadêmico, sem visão agregada.',
        en: 'Same API, different access profile: the student sees only their own academic context, with no aggregated view.',
      },
    },
    {
      id: 'report-export',
      kind: 'storage',
      group: UI,
      weight: 0.8,
      label: { 'pt-BR': 'Exportação de relatório', en: 'Report export' },
      description: {
        'pt-BR':
          'Saída de arquivo gerada a partir da mesma consulta da tela, para o dado sair do painel sem virar consulta manual na origem.',
        en: 'File output generated from the same query as the screen, so data can leave the panel without a manual query at the source.',
      },
    },
    {
      id: 'observability',
      kind: 'observability',
      group: PLATFORM,
      weight: 1,
      label: { 'pt-BR': 'Métricas e logs', en: 'Metrics and logs' },
      description: {
        'pt-BR':
          'Telemetria da API e da carga de dados: é o que permite dizer se a tela lenta veio da consulta, do cache ou da rotina de carga.',
        en: 'Telemetry for the API and the ingestion job: it is what tells whether a slow screen came from the query, the cache or the load routine.',
      },
    },
  ],
  edges: [
    {
      from: 'academic-records',
      to: 'ingestion-job',
      protocol: 'jdbc',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'ingestion-job',
      to: 'read-model',
      protocol: 'internal',
      intensity: 0.65,
      bidirectional: false,
    },
    {
      from: 'read-model',
      to: 'panel-api',
      protocol: 'jdbc',
      intensity: 0.8,
      bidirectional: false,
    },
    {
      from: 'panel-api',
      to: 'query-cache',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'panel-api',
      to: 'identity-provider',
      protocol: 'https',
      intensity: 0.45,
      bidirectional: true,
    },
    {
      from: 'panel-web-app',
      to: 'panel-api',
      protocol: 'rest',
      intensity: 0.95,
      bidirectional: true,
    },
    {
      from: 'coordinator-view',
      to: 'panel-web-app',
      protocol: 'https',
      intensity: 0.8,
      bidirectional: true,
    },
    {
      from: 'student-view',
      to: 'panel-web-app',
      protocol: 'https',
      intensity: 0.55,
      bidirectional: true,
    },
    {
      from: 'panel-api',
      to: 'report-export',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'panel-api',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'ingestion-job',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.25,
      bidirectional: false,
    },
  ],
};
