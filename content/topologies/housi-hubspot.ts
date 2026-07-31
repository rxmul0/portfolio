/**
 * Topologia do Projeto_Comentado 5 — Housi, suporte e consultoria HubSpot.
 *
 * Entrega da Alest Consultoria; Romulo atuou como desenvolvedor no time. O grafo
 * mostra o padrao de **integracao de CRM por eventos**: a plataforma de CRM
 * publica o que muda, a camada de integracao consome de forma assincrona, aplica
 * mapeamento de campos e sincroniza com o sistema de origem do negocio — nos dois
 * sentidos.
 *
 * O que a cena precisa comunicar e o desacoplamento: fila entre CRM e sistema,
 * fila de reprocessamento para a falha nao virar dado perdido, e mapa de campos
 * como dado explicito em vez de regra escondida no codigo (requisito 4.3).
 *
 * Representacao conceitual. Nenhum nome de portal, objeto, propriedade, fila,
 * endpoint ou ambiente real do cliente aparece aqui (DA-12, requisito 8).
 */

import type { Topology } from '@/lib/types';

const CHANNELS = 'Canais de entrada';
const CRM = 'Plataforma de CRM';
const INTEGRATION = 'Camada de integracao';
const BUSINESS = 'Sistema de origem';

export const housiHubspotTopology: Topology = {
  id: 'housi-hubspot',
  layoutSeed: 2005,
  nodes: [
    {
      id: 'web-form',
      kind: 'client',
      group: CHANNELS,
      weight: 1,
      label: { 'pt-BR': 'Formulário de captação', en: 'Lead capture form' },
      description: {
        'pt-BR':
          'Primeiro ponto de entrada do contato: o formulário público registra o interesse direto na plataforma de CRM.',
        en: 'First entry point for a contact: the public form records interest directly in the CRM platform.',
      },
    },
    {
      id: 'sales-team',
      kind: 'client',
      group: CHANNELS,
      weight: 0.9,
      label: { 'pt-BR': 'Time comercial', en: 'Sales team' },
      description: {
        'pt-BR':
          'Segundo canal de escrita no CRM: quem atende registra e atualiza negociação pela própria interface da plataforma.',
        en: 'Second write channel into the CRM: the people who handle deals record and update them through the platform interface.',
      },
    },
    {
      id: 'crm-platform',
      kind: 'external',
      group: CRM,
      weight: 1.4,
      label: { 'pt-BR': 'Plataforma de CRM', en: 'CRM platform' },
      description: {
        'pt-BR':
          'HubSpot como sistema de relacionamento: guarda contato, negociação e etapa de funil, e publica evento quando algo muda.',
        en: 'HubSpot as the relationship system: it holds contacts, deals and funnel stages, and publishes an event whenever something changes.',
      },
    },
    {
      id: 'crm-webhook',
      kind: 'gateway',
      group: CRM,
      weight: 1,
      label: { 'pt-BR': 'Webhook de eventos do CRM', en: 'CRM event webhook' },
      description: {
        'pt-BR':
          'Assinatura de mudanças do CRM: entrega o evento à integração assim que ele acontece, em vez de exigir varredura periódica.',
        en: 'Subscription to CRM changes: it delivers the event to the integration as soon as it happens, instead of requiring periodic polling.',
      },
    },
    {
      id: 'event-queue',
      kind: 'queue',
      group: INTEGRATION,
      weight: 1.2,
      label: { 'pt-BR': 'Fila de eventos', en: 'Event queue' },
      description: {
        'pt-BR':
          'Desacopla quem publica de quem processa: absorve rajada de atualização e garante que nenhum evento dependa do sistema de destino estar de pé.',
        en: 'Decouples publisher from processor: it absorbs update bursts and ensures no event depends on the target system being up.',
      },
    },
    {
      id: 'sync-worker',
      kind: 'compute',
      group: INTEGRATION,
      weight: 1.4,
      label: { 'pt-BR': 'Sincronizador de contatos', en: 'Contact sync worker' },
      description: {
        'pt-BR':
          'Consome o evento, decide o que mudou e aplica a atualização no outro lado: é onde vive a regra de conciliação entre os dois sistemas.',
        en: 'Consumes the event, decides what changed and applies the update on the other side: this is where reconciliation rules live.',
      },
    },
    {
      id: 'field-mapping',
      kind: 'storage',
      group: INTEGRATION,
      weight: 1,
      label: { 'pt-BR': 'Mapa de campos', en: 'Field mapping' },
      description: {
        'pt-BR':
          'Correspondência entre campo do CRM e campo do sistema de origem, declarada como dado: mudar o mapeamento não é mudar código.',
        en: 'Correspondence between CRM fields and business system fields, declared as data: changing the mapping is not changing code.',
      },
    },
    {
      id: 'retry-queue',
      kind: 'queue',
      group: INTEGRATION,
      weight: 0.9,
      label: { 'pt-BR': 'Fila de reprocessamento', en: 'Retry queue' },
      description: {
        'pt-BR':
          'Destino do evento que falhou: preserva a mensagem para nova tentativa, para indisponibilidade temporária não virar dado perdido.',
        en: 'Destination for a failed event: it preserves the message for another attempt, so temporary downtime does not become lost data.',
      },
    },
    {
      id: 'integration-api',
      kind: 'gateway',
      group: BUSINESS,
      weight: 1.2,
      label: { 'pt-BR': 'API de integração', en: 'Integration API' },
      description: {
        'pt-BR':
          'Fronteira do sistema de origem: expõe as operações que a integração pode chamar, sem que o CRM converse direto com a base.',
        en: 'Boundary of the business system: it exposes the operations the integration may call, so the CRM never talks to the database directly.',
      },
    },
    {
      id: 'business-system',
      kind: 'compute',
      group: BUSINESS,
      weight: 1.3,
      label: { 'pt-BR': 'Sistema de origem do negócio', en: 'Business system of record' },
      description: {
        'pt-BR':
          'Onde a operação acontece de fato: recebe o dado do CRM e devolve mudança de estado que o CRM precisa refletir.',
        en: 'Where the operation actually happens: it receives data from the CRM and returns state changes the CRM must reflect.',
      },
    },
    {
      id: 'contact-store',
      kind: 'database',
      group: BUSINESS,
      weight: 1.1,
      label: { 'pt-BR': 'Base de contatos consolidada', en: 'Consolidated contact store' },
      description: {
        'pt-BR':
          'Registro conciliado do contato dos dois lados, com identificador de correlação: é o que evita duplicata a cada sincronização.',
        en: 'Reconciled contact record from both sides, with a correlation identifier: it is what prevents duplicates on every sync.',
      },
    },
    {
      id: 'integration-monitoring',
      kind: 'observability',
      group: INTEGRATION,
      weight: 1,
      label: { 'pt-BR': 'Monitoramento da integração', en: 'Integration monitoring' },
      description: {
        'pt-BR':
          'Telemetria do fluxo entre sistemas: mostra evento pendente, tentativa repetida e falha de mapeamento antes de o time comercial notar.',
        en: 'Telemetry for the cross-system flow: it surfaces pending events, repeated attempts and mapping failures before the sales team notices.',
      },
    },
  ],
  edges: [
    {
      from: 'web-form',
      to: 'crm-platform',
      protocol: 'https',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'sales-team',
      to: 'crm-platform',
      protocol: 'https',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'crm-platform',
      to: 'crm-webhook',
      protocol: 'https',
      intensity: 0.8,
      bidirectional: false,
    },
    {
      from: 'crm-webhook',
      to: 'event-queue',
      protocol: 'sns',
      intensity: 0.75,
      bidirectional: false,
    },
    {
      from: 'event-queue',
      to: 'sync-worker',
      protocol: 'sqs',
      intensity: 0.85,
      bidirectional: false,
    },
    {
      from: 'sync-worker',
      to: 'field-mapping',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'sync-worker',
      to: 'retry-queue',
      protocol: 'sqs',
      intensity: 0.3,
      bidirectional: false,
    },
    {
      from: 'retry-queue',
      to: 'sync-worker',
      protocol: 'sqs',
      intensity: 0.25,
      bidirectional: false,
    },
    {
      from: 'sync-worker',
      to: 'integration-api',
      protocol: 'rest',
      intensity: 0.7,
      bidirectional: true,
    },
    {
      from: 'sync-worker',
      to: 'crm-platform',
      protocol: 'rest',
      intensity: 0.65,
      bidirectional: true,
    },
    {
      from: 'integration-api',
      to: 'business-system',
      protocol: 'rest',
      intensity: 0.75,
      bidirectional: true,
    },
    {
      from: 'business-system',
      to: 'contact-store',
      protocol: 'jdbc',
      intensity: 0.6,
      bidirectional: true,
    },
    {
      from: 'sync-worker',
      to: 'integration-monitoring',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'integration-api',
      to: 'integration-monitoring',
      protocol: 'internal',
      intensity: 0.3,
      bidirectional: false,
    },
  ],
};
