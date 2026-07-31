/**
 * Topologia do Projeto_Comentado 1 (cena P1): migracao de servicos do barramento
 * Oracle Service Bus para um cluster de conteineres em EKS, entregue pela Alest
 * Consultoria para a GOL Linhas Aereas.
 *
 * O grafo e **representacao conceitual do padrao arquitetural** (DA-12,
 * requisito 4.3): nomeia categoria de servico e funcao — "barramento
 * monolitico", "fila de mensagens", "base de dados de associados" — e nunca um
 * recurso do ambiente do cliente. Nao existe aqui ARN, identificador de conta,
 * hostname, endereco, nome real de fila ou de tabela, nem numero de contrato.
 *
 * A narrativa que a cena precisa contar e o *deslocamento do caminho da
 * requisicao*, e e isso que `phases` marca:
 *
 * - `before` — o consumidor legado fala SOAP com um barramento monolitico, que
 *   concentra roteamento, transformacao e acesso a dados;
 * - `after` — a mesma capacidade vira servicos em pods atras do ingress do
 *   cluster, com contrato REST para consumidor novo e uma fachada SOAP que
 *   preserva o contrato antigo enquanto a migracao acontece.
 *
 * Por isso o barramento monolitico continua no grafo: sem ele, o "depois" nao
 * tem com o que contrastar e a cena perde o argumento tecnico. Os dois caminhos
 * — SOAP e REST — coexistem por desenho, nao por inconsistencia do dado.
 *
 * 13 nos: densidade suficiente para ler ingress, pods, fila, base e entrega
 * continua sem passar do limite de legibilidade do layout (criterios 9.5, 9.15).
 */

import type { Topology } from '@/lib/types';

/** Agrupamentos conceituais. Rotulos de categoria, nunca de ambiente real. */
const CONSUMERS = 'Consumidores';
const LEGACY = 'Barramento legado';
const CLUSTER_EDGE = 'Borda do cluster';
const CLUSTER = 'Cluster de conteineres';
const ASYNC = 'Integracao assincrona';
const DATA = 'Camada de dados';
const DELIVERY = 'Entrega continua';
const PLATFORM = 'Plataforma compartilhada';

export const golOsbEksTopology: Topology = {
  id: 'gol-osb-eks',
  layoutSeed: 2001,
  phases: {
    before: 'osb-monolith',
    after: 'eks-services',
  },
  nodes: [
    {
      id: 'soap-consumer',
      kind: 'external',
      group: CONSUMERS,
      weight: 1,
      label: { 'pt-BR': 'Consumidor SOAP legado', en: 'Legacy SOAP consumer' },
      description: {
        'pt-BR':
          'Sistema que já integrava por contrato SOAP e não podia ser alterado durante a migração: é o motivo de o contrato antigo continuar atendido.',
        en: 'System already integrating over a SOAP contract that could not change during the migration: the reason the old contract stays served.',
      },
    },
    {
      id: 'rest-consumer',
      kind: 'client',
      group: CONSUMERS,
      weight: 1,
      label: { 'pt-BR': 'Consumidor REST', en: 'REST consumer' },
      description: {
        'pt-BR':
          'Consumidor que passa a falar com os serviços já no contrato REST, sem intermediação do barramento monolítico.',
        en: 'Consumer that talks to the services over the REST contract directly, with no monolithic bus in between.',
      },
    },
    {
      id: 'osb-monolith',
      kind: 'compute',
      group: LEGACY,
      weight: 1.4,
      label: { 'pt-BR': 'Barramento de serviços monolítico', en: 'Monolithic service bus' },
      description: {
        'pt-BR':
          'Estado anterior: um único barramento concentra roteamento, transformação de mensagem e acesso a dados, e qualquer mudança exige implantar o conjunto inteiro.',
        en: 'Previous state: a single bus concentrates routing, message transformation and data access, so any change requires deploying the whole thing.',
      },
    },
    {
      id: 'cluster-ingress',
      kind: 'edge',
      group: CLUSTER_EDGE,
      weight: 1.3,
      label: { 'pt-BR': 'Ingress do cluster', en: 'Cluster ingress' },
      description: {
        'pt-BR':
          'Entrada única do cluster de contêineres: encaminha cada chamada ao serviço correspondente e é onde o caminho da requisição deixa de passar pelo barramento.',
        en: 'Single entry point of the container cluster: routes each call to its service and is where the request path stops going through the bus.',
      },
    },
    {
      id: 'soap-facade',
      kind: 'gateway',
      group: CLUSTER_EDGE,
      weight: 1,
      label: { 'pt-BR': 'Fachada SOAP de compatibilidade', en: 'SOAP compatibility facade' },
      description: {
        'pt-BR':
          'Traduz o contrato SOAP antigo para as chamadas REST dos serviços novos, o que permite migrar sem obrigar cada consumidor a mudar junto.',
        en: 'Translates the old SOAP contract into REST calls on the new services, which allows migrating without forcing every consumer to change at once.',
      },
    },
    {
      id: 'email-marketing-service',
      kind: 'container',
      group: CLUSTER,
      weight: 1.2,
      label: { 'pt-BR': 'Serviço de e-mail marketing', en: 'Email marketing service' },
      description: {
        'pt-BR':
          'Capacidade de disparo de comunicação por e-mail extraída do barramento e publicada como serviço próprio em contêineres, escalado por réplicas.',
        en: 'Email communication dispatch capability extracted from the bus and published as its own containerized service, scaled by replicas.',
      },
    },
    {
      id: 'member-service',
      kind: 'container',
      group: CLUSTER,
      weight: 1.2,
      label: { 'pt-BR': 'Serviço de consulta de associado', en: 'Member lookup service' },
      description: {
        'pt-BR':
          'Consulta de dados de associado exposta em contrato REST: segundo serviço extraído do barramento, com implantação independente do primeiro.',
        en: 'Member data lookup exposed over a REST contract: the second service extracted from the bus, deployed independently from the first.',
      },
    },
    {
      id: 'queue-consumer-pod',
      kind: 'container',
      group: CLUSTER,
      weight: 1,
      label: { 'pt-BR': 'Pod consumidor da fila', en: 'Queue consumer pod' },
      description: {
        'pt-BR':
          'Pod que consome mensagens e executa o trabalho de envio fora do caminho da requisição, para o consumidor não esperar pelo processamento.',
        en: 'Pod that consumes messages and runs the dispatch work off the request path, so the consumer does not wait for processing.',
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
          'Desacopla quem aceita a requisição de quem processa o envio: absorve rajadas e preserva a ordem de entrega do trabalho.',
        en: 'Decouples whoever accepts the request from whoever processes the dispatch: absorbs bursts and preserves delivery order of the work.',
      },
    },
    {
      id: 'member-database',
      kind: 'database',
      group: DATA,
      weight: 1.2,
      label: { 'pt-BR': 'Base de dados de associados', en: 'Member database' },
      description: {
        'pt-BR':
          'Fonte de verdade dos dados de associado, preservada na migração: o que muda é quem a acessa, não o modelo de dados.',
        en: 'Source of truth for member data, preserved through the migration: what changes is who reads it, not the data model.',
      },
    },
    {
      id: 'cicd-pipeline',
      kind: 'compute',
      group: DELIVERY,
      weight: 1.1,
      label: { 'pt-BR': 'Pipeline de CI/CD', en: 'CI/CD pipeline' },
      description: {
        'pt-BR':
          'Automação de build, teste e implantação dos serviços em contêineres, o que torna a implantação por serviço rotina em vez de evento.',
        en: 'Automation for building, testing and deploying the containerized services, which turns per-service deployment into routine instead of an event.',
      },
    },
    {
      id: 'image-registry',
      kind: 'storage',
      group: DELIVERY,
      weight: 0.9,
      label: { 'pt-BR': 'Registro de imagens', en: 'Image registry' },
      description: {
        'pt-BR':
          'Guarda as imagens de contêiner versionadas produzidas pelo pipeline, que são a unidade implantada no cluster.',
        en: 'Stores the versioned container images produced by the pipeline, which are the unit deployed to the cluster.',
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
          'Telemetria por serviço: com o monolito decomposto, é o que permite dizer qual serviço degradou em vez de investigar o conjunto.',
        en: 'Per-service telemetry: with the monolith decomposed, this is what tells you which service degraded instead of investigating the whole.',
      },
    },
  ],
  edges: [
    {
      from: 'soap-consumer',
      to: 'osb-monolith',
      protocol: 'soap',
      intensity: 0.45,
      bidirectional: true,
    },
    {
      from: 'soap-consumer',
      to: 'cluster-ingress',
      protocol: 'soap',
      intensity: 0.6,
      bidirectional: true,
    },
    {
      from: 'rest-consumer',
      to: 'cluster-ingress',
      protocol: 'https',
      intensity: 0.9,
      bidirectional: true,
    },
    {
      from: 'cluster-ingress',
      to: 'soap-facade',
      protocol: 'soap',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'soap-facade',
      to: 'email-marketing-service',
      protocol: 'rest',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'soap-facade',
      to: 'member-service',
      protocol: 'rest',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'cluster-ingress',
      to: 'email-marketing-service',
      protocol: 'rest',
      intensity: 0.8,
      bidirectional: true,
    },
    {
      from: 'cluster-ingress',
      to: 'member-service',
      protocol: 'rest',
      intensity: 0.75,
      bidirectional: true,
    },
    {
      from: 'osb-monolith',
      to: 'member-database',
      protocol: 'jdbc',
      intensity: 0.35,
      bidirectional: true,
    },
    {
      from: 'osb-monolith',
      to: 'message-queue',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'email-marketing-service',
      to: 'message-queue',
      protocol: 'sqs',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'message-queue',
      to: 'queue-consumer-pod',
      protocol: 'sqs',
      intensity: 0.65,
      bidirectional: false,
    },
    {
      from: 'member-service',
      to: 'member-database',
      protocol: 'jdbc',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'queue-consumer-pod',
      to: 'member-database',
      protocol: 'jdbc',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'cicd-pipeline',
      to: 'image-registry',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'image-registry',
      to: 'email-marketing-service',
      protocol: 'internal',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'image-registry',
      to: 'member-service',
      protocol: 'internal',
      intensity: 0.35,
      bidirectional: false,
    },
    {
      from: 'image-registry',
      to: 'queue-consumer-pod',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'cluster-ingress',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'email-marketing-service',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'member-service',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'queue-consumer-pod',
      to: 'observability',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
  ],
};
