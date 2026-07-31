/**
 * Topologia do proprio portfolio (cena C6, secao "arquitetura deste site").
 *
 * E a unica topologia do Site que descreve um ambiente real, e pode descrever:
 * o ambiente e do autor, de ponta a ponta, sem intermediacao de cliente ou
 * consultoria (DA-07, requisito 21.8). Mesmo assim segue a regra dos demais
 * grafos — rotulo de categoria, nunca identificador de recurso (DA-12).
 *
 * O grafo conta o caminho do conteudo: conteudo tipado versionado no
 * repositorio, pipeline de CI, Validador_de_Conteudo como portao de build,
 * pre-calculo de layout deterministico, geracao estatica, artefato publicavel,
 * CDN de borda e navegador do visitante.
 *
 * O portao importa: o Validador_de_Conteudo aparece *antes* de qualquer etapa de
 * geracao porque conteudo invalido nunca chega a virar artefato (requisito 20.1).
 *
 * 9 nos: o suficiente para a secao ser lida como pipeline, e nao como diagrama
 * de infraestrutura.
 */

import type { Topology } from '@/lib/types';

const SOURCE = 'Origem versionada';
const BUILD = 'Build estatico';
const DELIVERY = 'Entrega';
const VISITOR = 'Cliente';

export const siteTopology: Topology = {
  id: 'site',
  layoutSeed: 1002,
  nodes: [
    {
      id: 'repository',
      kind: 'external',
      group: SOURCE,
      weight: 1.1,
      label: { 'pt-BR': 'Repositório de código', en: 'Code repository' },
      description: {
        'pt-BR':
          'Fonte única do site: código, conteúdo e configuração versionados juntos, sem gerenciador de conteúdo externo.',
        en: 'Single source of the site: code, content and configuration versioned together, with no external content manager.',
      },
    },
    {
      id: 'content-files',
      kind: 'storage',
      group: SOURCE,
      weight: 1,
      label: { 'pt-BR': 'Arquivos de conteúdo tipados', en: 'Typed content files' },
      description: {
        'pt-BR':
          'Projetos, menções, topologias e dicionários como dados tipados: publicar conteúdo novo é editar arquivo, não componente.',
        en: 'Projects, mentions, topologies and dictionaries as typed data: publishing new content means editing a file, not a component.',
      },
    },
    {
      id: 'ci-pipeline',
      kind: 'compute',
      group: BUILD,
      weight: 1.1,
      label: { 'pt-BR': 'Pipeline de integração contínua', en: 'Continuous integration pipeline' },
      description: {
        'pt-BR':
          'Dispara a cada envio ao repositório e executa validação, testes e build antes de qualquer publicação.',
        en: 'Runs on every push to the repository and executes validation, tests and build before any publication.',
      },
    },
    {
      id: 'content-validator',
      kind: 'compute',
      group: BUILD,
      weight: 1.3,
      label: { 'pt-BR': 'Validador de conteúdo', en: 'Content validator' },
      description: {
        'pt-BR':
          'Portão do build: reprova atribuição incompleta, dado interno de cliente, topologia inconsistente ou idioma faltando.',
        en: 'Build gate: it fails on incomplete attribution, internal client data, inconsistent topology or a missing language.',
      },
    },
    {
      id: 'layout-builder',
      kind: 'compute',
      group: BUILD,
      weight: 1.1,
      label: { 'pt-BR': 'Pré-cálculo de layout 3D', en: '3D layout precompute' },
      description: {
        'pt-BR':
          'Resolve as posições de cada grafo em tempo de build a partir de uma semente fixa, para o mesmo conteúdo render igual sempre.',
        en: 'Resolves each graph position at build time from a fixed seed, so the same content always renders the same way.',
      },
    },
    {
      id: 'static-build',
      kind: 'compute',
      group: BUILD,
      weight: 1.2,
      label: { 'pt-BR': 'Geração estática das páginas', en: 'Static page generation' },
      description: {
        'pt-BR':
          'Gera uma página por idioma com todo o texto já no HTML: o conteúdo não depende de execução de script no navegador.',
        en: 'Generates one page per language with all text already in the HTML: content does not depend on script execution in the browser.',
      },
    },
    {
      id: 'static-artifact',
      kind: 'storage',
      group: DELIVERY,
      weight: 1,
      label: { 'pt-BR': 'Artefato estático publicável', en: 'Publishable static artifact' },
      description: {
        'pt-BR':
          'Saída imutável do build, apenas arquivos: é o que torna a hospedagem portável para qualquer CDN com armazenamento de objetos.',
        en: 'Immutable build output, files only: this is what makes hosting portable to any CDN backed by object storage.',
      },
    },
    {
      id: 'edge-cdn',
      kind: 'edge',
      group: DELIVERY,
      weight: 1.3,
      label: { 'pt-BR': 'CDN de borda', en: 'Edge CDN' },
      description: {
        'pt-BR':
          'Distribui o artefato no ponto de presença mais próximo do visitante, sem servidor de aplicação no caminho da leitura.',
        en: 'Distributes the artifact from the point of presence closest to the visitor, with no application server on the read path.',
      },
    },
    {
      id: 'visitor-browser',
      kind: 'client',
      group: VISITOR,
      weight: 1.2,
      label: { 'pt-BR': 'Navegador do visitante', en: 'Visitor browser' },
      description: {
        'pt-BR':
          'Recebe o texto na primeira resposta e só então carrega a camada 3D, que é adicional e nunca condição para ler a página.',
        en: 'Receives the text in the first response and only then loads the 3D layer, which is additive and never required to read the page.',
      },
    },
  ],
  edges: [
    {
      from: 'content-files',
      to: 'repository',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'repository',
      to: 'ci-pipeline',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'ci-pipeline',
      to: 'content-validator',
      protocol: 'internal',
      intensity: 0.9,
      bidirectional: false,
    },
    {
      from: 'content-files',
      to: 'content-validator',
      protocol: 'internal',
      intensity: 0.8,
      bidirectional: false,
    },
    {
      from: 'content-validator',
      to: 'layout-builder',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'layout-builder',
      to: 'static-build',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'content-files',
      to: 'static-build',
      protocol: 'internal',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'static-build',
      to: 'static-artifact',
      protocol: 'internal',
      intensity: 0.85,
      bidirectional: false,
    },
    {
      from: 'static-artifact',
      to: 'edge-cdn',
      protocol: 'https',
      intensity: 0.8,
      bidirectional: false,
    },
    {
      from: 'edge-cdn',
      to: 'visitor-browser',
      protocol: 'https',
      intensity: 1,
      bidirectional: true,
    },
  ],
};
