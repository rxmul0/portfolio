/**
 * Topologia do Projeto_Comentado 4 — Alright, infraestrutura AWS e FinOps.
 *
 * Entrega da Alest Consultoria; Romulo atuou como desenvolvedor no time. O grafo
 * mostra o padrao que o trabalho de FinOps assume: **recursos agrupados por
 * conta** na base e, acima deles, uma **camada de governanca de custo** que le o
 * consumo, atribui responsabilidade por etiqueta e devolve decisao de
 * dimensionamento.
 *
 * O agrupamento por conta vive no campo `group`, com rotulo generico de funcao —
 * "Conta de producao", "Conta de homologacao", "Conta compartilhada". **Nenhum
 * identificador de conta AWS aparece aqui**, nem ARN, nome de recurso, hostname
 * ou endpoint: a topologia comunica o padrao de organizacao multi-conta, nao o
 * ambiente do cliente (DA-12, requisitos 4.3 e 8.2).
 *
 * A leitura do grafo e um ciclo, e nao uma cascata: o consumo sobe dos recursos
 * para a camada de custo, e a revisao de dimensionamento volta para o recurso.
 * E o que diferencia governanca de custo de um relatorio de custo.
 */

import type { Topology } from '@/lib/types';

/**
 * Agrupamentos conceituais. Rotulo de papel da conta, nunca identificador:
 * o nome da conta e o dado que o requisito 8.2 proibe publicar.
 */
const ACCOUNT_PROD = 'Conta de producao';
const ACCOUNT_STAGE = 'Conta de homologacao';
const ACCOUNT_SHARED = 'Conta compartilhada';
const COST = 'Camada de custo';
const GOVERNANCE = 'Governanca de custo';

export const alrightFinopsTopology: Topology = {
  id: 'alright-finops',
  layoutSeed: 2004,
  nodes: [
    {
      id: 'prod-compute',
      kind: 'compute',
      group: ACCOUNT_PROD,
      weight: 1.4,
      label: { 'pt-BR': 'Computação da carga produtiva', en: 'Production workload compute' },
      description: {
        'pt-BR':
          'Capacidade de execução da carga que atende o negócio, isolada na conta de produção e principal origem de consumo do ambiente.',
        en: 'Execution capacity for the workload that serves the business, isolated in the production account and the main source of consumption.',
      },
    },
    {
      id: 'prod-database',
      kind: 'database',
      group: ACCOUNT_PROD,
      weight: 1.2,
      label: { 'pt-BR': 'Banco gerenciado', en: 'Managed database' },
      description: {
        'pt-BR':
          'Camada de dados da carga produtiva: consumo estável e contínuo, que responde a dimensionamento e não a desligamento fora do horário.',
        en: 'Data layer of the production workload: steady, continuous consumption that responds to sizing rather than to off-hours shutdown.',
      },
    },
    {
      id: 'prod-storage',
      kind: 'storage',
      group: ACCOUNT_PROD,
      weight: 1,
      label: { 'pt-BR': 'Armazenamento de objetos', en: 'Object storage' },
      description: {
        'pt-BR':
          'Repositório de arquivos e retenção: o consumo cresce por acúmulo, e a alavanca de custo é política de ciclo de vida, não capacidade.',
        en: 'File repository and retention: consumption grows by accumulation, and the cost lever is lifecycle policy rather than capacity.',
      },
    },
    {
      id: 'stage-compute',
      kind: 'compute',
      group: ACCOUNT_STAGE,
      weight: 0.9,
      label: { 'pt-BR': 'Computação de homologação', en: 'Staging compute' },
      description: {
        'pt-BR':
          'Ambiente de validação separado da produção: existe para testar mudança sem risco, e é onde desligar fora do horário é seguro.',
        en: 'Validation environment separate from production: it exists to test change without risk, and is where off-hours shutdown is safe.',
      },
    },
    {
      id: 'shared-network',
      kind: 'edge',
      group: ACCOUNT_SHARED,
      weight: 1.1,
      label: { 'pt-BR': 'Rede compartilhada', en: 'Shared network' },
      description: {
        'pt-BR':
          'Conectividade comum às contas de carga: centralizar a rede evita duplicar componente pago em cada conta e concentra o rateio.',
        en: 'Connectivity shared by the workload accounts: centralizing the network avoids duplicating paid components per account.',
      },
    },
    {
      id: 'identity-baseline',
      kind: 'identity',
      group: ACCOUNT_SHARED,
      weight: 1,
      label: { 'pt-BR': 'Base de identidade e acesso', en: 'Identity and access baseline' },
      description: {
        'pt-BR':
          'Acesso às contas por papel, com credencial temporária: separa quem opera de quem apenas consulta o custo do ambiente.',
        en: 'Role-based access to the accounts with temporary credentials: it separates who operates from who only reads the environment cost.',
      },
    },
    {
      id: 'usage-data',
      kind: 'storage',
      group: COST,
      weight: 1.2,
      label: { 'pt-BR': 'Dados de uso e custo', en: 'Usage and cost data' },
      description: {
        'pt-BR':
          'Consolidação do consumo de todas as contas em um único lugar: é o insumo da governança, e não há atribuição de custo sem ele.',
        en: 'Consolidation of consumption from every account in one place: it is the input of governance, and there is no cost attribution without it.',
      },
    },
    {
      id: 'tagging-policy',
      kind: 'identity',
      group: COST,
      weight: 1,
      label: { 'pt-BR': 'Política de etiquetagem', en: 'Tagging policy' },
      description: {
        'pt-BR':
          'Regra que exige etiqueta de responsável e de ambiente em cada recurso: sem etiqueta, o consumo existe mas não tem dono.',
        en: 'Rule requiring owner and environment tags on every resource: without tags, consumption exists but has no owner.',
      },
    },
    {
      id: 'cost-dashboard',
      kind: 'observability',
      group: COST,
      weight: 1.3,
      label: { 'pt-BR': 'Painel de custo por etiqueta', en: 'Cost dashboard by tag' },
      description: {
        'pt-BR':
          'Leitura do consumo agrupado por conta e por etiqueta: transforma dado de uso em conversa sobre decisão de arquitetura.',
        en: 'View of consumption grouped by account and tag: it turns usage data into a conversation about architecture decisions.',
      },
    },
    {
      id: 'budget-alert',
      kind: 'observability',
      group: GOVERNANCE,
      weight: 0.9,
      label: { 'pt-BR': 'Alerta de orçamento', en: 'Budget alert' },
      description: {
        'pt-BR':
          'Aviso disparado quando o consumo projetado passa do limite acordado, para a correção acontecer no mês corrente e não no fechamento.',
        en: 'Notice raised when projected consumption passes the agreed threshold, so correction happens within the month and not at closing.',
      },
    },
    {
      id: 'rightsizing-review',
      kind: 'compute',
      group: GOVERNANCE,
      weight: 1.1,
      label: { 'pt-BR': 'Revisão de dimensionamento', en: 'Rightsizing review' },
      description: {
        'pt-BR':
          'Etapa que compara capacidade reservada com uso observado e devolve ajuste ao recurso: fecha o ciclo entre medir e mudar.',
        en: 'Step that compares reserved capacity against observed usage and returns an adjustment to the resource, closing the measure-and-change loop.',
      },
    },
  ],
  edges: [
    {
      from: 'prod-compute',
      to: 'prod-database',
      protocol: 'jdbc',
      intensity: 0.8,
      bidirectional: true,
    },
    {
      from: 'prod-compute',
      to: 'prod-storage',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: true,
    },
    {
      from: 'prod-compute',
      to: 'shared-network',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'stage-compute',
      to: 'shared-network',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: true,
    },
    {
      from: 'identity-baseline',
      to: 'prod-compute',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'identity-baseline',
      to: 'stage-compute',
      protocol: 'internal',
      intensity: 0.25,
      bidirectional: false,
    },
    {
      from: 'prod-compute',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'prod-database',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'prod-storage',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'stage-compute',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'shared-network',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'tagging-policy',
      to: 'usage-data',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'usage-data',
      to: 'cost-dashboard',
      protocol: 'internal',
      intensity: 0.85,
      bidirectional: false,
    },
    {
      from: 'cost-dashboard',
      to: 'budget-alert',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'cost-dashboard',
      to: 'rightsizing-review',
      protocol: 'internal',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'budget-alert',
      to: 'rightsizing-review',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'rightsizing-review',
      to: 'prod-compute',
      protocol: 'internal',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'rightsizing-review',
      to: 'stage-compute',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
  ],
};
