/**
 * Topologia do heroi (cena C0): grafo generico de arquitetura de nuvem.
 *
 * Este grafo nao descreve nenhum ambiente de cliente. Ele e a abertura do Site
 * e existe para comunicar o vocabulario do autor — borda, gateway, contêiner,
 * fila, dado, identidade, observabilidade — em uma leitura de poucos segundos
 * (requisitos 4.3 e 6.7). Todo rotulo nomeia a *categoria de servico*, nunca um
 * recurso real: "Fila de mensagens", nao o nome de uma fila (DA-12).
 *
 * Densidade deliberadamente baixa: 14 nos. O criterio de qualidade da cena e
 * legibilidade, nao realismo (DA-01), e cada no adicional custa separacao
 * minima no layout resolvido (`MIN_NODE_DISTANCE`, criterio 9.5).
 *
 * `group` comunica agrupamento conceitual (internet publica, borda, cluster,
 * camada de dados, plataforma). Nunca nome de conta, VPC ou cluster real.
 */

import type { Topology } from '@/lib/types';

/** Agrupamentos conceituais do grafo. Rotulos de categoria, nao de ambiente. */
const INTERNET = 'Internet publica';
const EDGE = 'Borda gerenciada';
const CLUSTER = 'Cluster de conteineres';
const ASYNC = 'Integracao assincrona';
const DATA = 'Camada de dados';
const PLATFORM = 'Plataforma compartilhada';

export const heroTopology: Topology = {
  id: 'hero',
  layoutSeed: 1001,
  nodes: [
    {
      id: 'web-client',
      kind: 'client',
      group: INTERNET,
      weight: 1,
      label: { 'pt-BR': 'Navegador do visitante', en: 'Visitor browser' },
      description: {
        'pt-BR':
          'Ponto de entrada do fluxo: o navegador pede conteúdo pela internet pública e recebe a resposta da borda.',
        en: 'Entry point of the flow: the browser requests content over the public internet and gets its response from the edge.',
      },
    },
    {
      id: 'mobile-client',
      kind: 'client',
      group: INTERNET,
      weight: 0.9,
      label: { 'pt-BR': 'Aplicativo móvel', en: 'Mobile app' },
      description: {
        'pt-BR':
          'Segundo consumidor da mesma API, que chega direto ao gateway sem passar pela camada de cache de página.',
        en: 'A second consumer of the same API, reaching the gateway directly without going through the page cache layer.',
      },
    },
    {
      id: 'cdn',
      kind: 'edge',
      group: EDGE,
      weight: 1.2,
      label: { 'pt-BR': 'CDN de borda', en: 'Edge CDN' },
      description: {
        'pt-BR':
          'Rede de distribuição que serve conteúdo estático no ponto de presença mais próximo e absorve picos de leitura.',
        en: 'Distribution network that serves static content from the nearest point of presence and absorbs read spikes.',
      },
    },
    {
      id: 'edge-firewall',
      kind: 'edge',
      group: EDGE,
      weight: 0.9,
      label: { 'pt-BR': 'Firewall de aplicação', en: 'Web application firewall' },
      description: {
        'pt-BR':
          'Filtro de requisições na borda: bloqueia padrões de ataque conhecidos antes de o tráfego alcançar o gateway.',
        en: 'Request filter at the edge: blocks known attack patterns before traffic reaches the gateway.',
      },
    },
    {
      id: 'api-gateway',
      kind: 'gateway',
      group: EDGE,
      weight: 1.3,
      label: { 'pt-BR': 'API Gateway', en: 'API gateway' },
      description: {
        'pt-BR':
          'Fronteira única da API: concentra autenticação, limite de taxa e roteamento para os serviços internos.',
        en: 'Single API boundary: concentrates authentication, rate limiting and routing to internal services.',
      },
    },
    {
      id: 'container-service',
      kind: 'container',
      group: CLUSTER,
      weight: 1.4,
      label: { 'pt-BR': 'Serviço em contêiner', en: 'Containerized service' },
      description: {
        'pt-BR':
          'Serviço de aplicação executando em contêineres sob orquestrador, escalado por réplicas em vez de por máquina.',
        en: 'Application service running in containers under an orchestrator, scaled by replicas rather than by machine.',
      },
    },
    {
      id: 'async-worker',
      kind: 'compute',
      group: CLUSTER,
      weight: 1,
      label: { 'pt-BR': 'Consumidor assíncrono', en: 'Async consumer' },
      description: {
        'pt-BR':
          'Processo que consome mensagens da fila e executa trabalho pesado fora do caminho da requisição do usuário.',
        en: 'Process that consumes messages from the queue and runs heavy work off the user request path.',
      },
    },
    {
      id: 'message-queue',
      kind: 'queue',
      group: ASYNC,
      weight: 1.1,
      label: { 'pt-BR': 'Fila de mensagens', en: 'Message queue' },
      description: {
        'pt-BR':
          'Desacoplamento entre quem publica e quem processa: absorve rajadas e preserva a ordem de entrega do trabalho.',
        en: 'Decoupling between publisher and processor: absorbs bursts and preserves delivery order of the work.',
      },
    },
    {
      id: 'serverless-job',
      kind: 'compute',
      group: ASYNC,
      weight: 0.8,
      label: { 'pt-BR': 'Função sem servidor', en: 'Serverless function' },
      description: {
        'pt-BR':
          'Unidade de execução por evento, sem servidor para manter: sobe quando há mensagem e desaparece ao terminar.',
        en: 'Event-driven execution unit with no server to maintain: it starts when a message arrives and disappears when done.',
      },
    },
    {
      id: 'relational-db',
      kind: 'database',
      group: DATA,
      weight: 1.3,
      label: { 'pt-BR': 'Banco relacional gerenciado', en: 'Managed relational database' },
      description: {
        'pt-BR':
          'Fonte de verdade transacional do domínio, com esquema explícito e garantias de consistência entre escritas.',
        en: 'Transactional source of truth for the domain, with explicit schema and consistency guarantees across writes.',
      },
    },
    {
      id: 'cache',
      kind: 'database',
      group: DATA,
      weight: 0.9,
      label: { 'pt-BR': 'Cache em memória', en: 'In-memory cache' },
      description: {
        'pt-BR':
          'Camada de leitura rápida à frente do banco: reduz latência e protege a fonte de verdade de consultas repetidas.',
        en: 'Fast read layer in front of the database: cuts latency and shields the source of truth from repeated queries.',
      },
    },
    {
      id: 'object-storage',
      kind: 'storage',
      group: DATA,
      weight: 1,
      label: { 'pt-BR': 'Armazenamento de objetos', en: 'Object storage' },
      description: {
        'pt-BR':
          'Repositório de arquivos e artefatos, também origem do conteúdo estático distribuído pela borda.',
        en: 'Repository for files and artifacts, also the origin of the static content distributed by the edge.',
      },
    },
    {
      id: 'identity-provider',
      kind: 'identity',
      group: PLATFORM,
      weight: 1,
      label: { 'pt-BR': 'Provedor de identidade', en: 'Identity provider' },
      description: {
        'pt-BR':
          'Emite e valida credenciais de acesso: o gateway confia nele em vez de cada serviço tratar autenticação.',
        en: 'Issues and validates access credentials: the gateway trusts it instead of each service handling authentication.',
      },
    },
    {
      id: 'observability',
      kind: 'observability',
      group: PLATFORM,
      weight: 1.1,
      label: { 'pt-BR': 'Métricas, logs e traços', en: 'Metrics, logs and traces' },
      description: {
        'pt-BR':
          'Telemetria de toda a arquitetura: é o que permite afirmar em que ponto o fluxo degradou, em vez de supor.',
        en: 'Telemetry for the whole architecture: what lets you state where the flow degraded instead of guessing.',
      },
    },
  ],
  edges: [
    { from: 'web-client', to: 'cdn', protocol: 'https', intensity: 0.95, bidirectional: true },
    {
      from: 'mobile-client',
      to: 'api-gateway',
      protocol: 'https',
      intensity: 0.6,
      bidirectional: true,
    },
    { from: 'cdn', to: 'edge-firewall', protocol: 'https', intensity: 0.7, bidirectional: false },
    { from: 'cdn', to: 'object-storage', protocol: 'https', intensity: 0.4, bidirectional: false },
    {
      from: 'edge-firewall',
      to: 'api-gateway',
      protocol: 'https',
      intensity: 0.8,
      bidirectional: false,
    },
    {
      from: 'api-gateway',
      to: 'identity-provider',
      protocol: 'https',
      intensity: 0.45,
      bidirectional: true,
    },
    {
      from: 'api-gateway',
      to: 'container-service',
      protocol: 'rest',
      intensity: 0.85,
      bidirectional: true,
    },
    {
      from: 'api-gateway',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'container-service',
      to: 'cache',
      protocol: 'internal',
      intensity: 0.65,
      bidirectional: true,
    },
    {
      from: 'container-service',
      to: 'relational-db',
      protocol: 'jdbc',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'container-service',
      to: 'message-queue',
      protocol: 'sqs',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'container-service',
      to: 'async-worker',
      protocol: 'grpc',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'container-service',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'message-queue',
      to: 'async-worker',
      protocol: 'sqs',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'message-queue',
      to: 'serverless-job',
      protocol: 'sns',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'async-worker',
      to: 'relational-db',
      protocol: 'jdbc',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'async-worker',
      to: 'object-storage',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'async-worker',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'serverless-job',
      to: 'object-storage',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
  ],
};
