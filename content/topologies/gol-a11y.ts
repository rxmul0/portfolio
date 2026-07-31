/**
 * Topologia do Projeto_Comentado 2 (cena P2): conformidade WCAG 2.2 AA nos
 * canais digitais da GOL Linhas Aereas, frente de Aquisicao Web, entregue pela
 * Alest Consultoria.
 *
 * Aqui o grafo nao descreve infraestrutura: descreve a **arvore de criterios**
 * por camada de cobertura, que e a forma real do trabalho. Da frente avaliada
 * desce o assessment; do assessment descem os quatro principios do WCAG; de cada
 * principio descem os grupos de criterio verificados; e de cada grupo sai o
 * artefato que a correcao gera — user story de remediacao ou especificacao no
 * Figma — antes da validacao manual com tecnologia assistiva.
 *
 * A camada final existe por honestidade tecnica, nao por completude do diagrama:
 * verificacao automatizada cobre parte dos criterios, nunca a totalidade, e o
 * proprio Site declara essa ressalva (requisito 15.16, DA-05). Um grafo que
 * terminasse no artefato afirmaria uma conformidade que ninguem pode afirmar.
 *
 * **Sobre `kind`:** a uniao de categorias e a mesma dos grafos de nuvem, porque
 * e ela que define geometria e cor na cena (limite de 8 geometrias base,
 * criterio 14.9). Aqui as categorias sao lidas por *posicao na arvore*:
 * `gateway` para principio (agrupa e distribui), `container` para grupo de
 * criterio (unidade verificada), `storage` para artefato produzido e
 * `observability` para a etapa de validacao. Nenhuma delas nomeia recurso de
 * ambiente — nao ha ambiente nenhum neste grafo.
 *
 * Nenhum criterio individual e citado por numero de escopo do cliente, nenhum
 * resultado de auditoria e quantificado aqui: o dado de cobertura vive na
 * Metrica_de_Contribuicao do projeto, nao no rotulo do no (DA-10).
 *
 * 18 nos: a arvore inteira em quatro camadas, dentro do teto de legibilidade
 * (criterios 9.5, 9.15).
 */

import type { Topology } from '@/lib/types';

/** Camadas de cobertura. Rotulos de etapa e de principio, nao de ambiente. */
const SCOPE = 'Escopo avaliado';
const ASSESSMENT = 'Assessment';
const PRINCIPLES = 'Principios WCAG';
const CRITERIA = 'Grupos de criterio';
const OUTPUT = 'Artefatos de correcao';

export const golA11yTopology: Topology = {
  id: 'gol-a11y',
  layoutSeed: 2002,
  nodes: [
    {
      id: 'web-acquisition',
      kind: 'client',
      group: SCOPE,
      weight: 1.4,
      label: { 'pt-BR': 'Frente de Aquisição Web', en: 'Web acquisition track' },
      description: {
        'pt-BR':
          'Escopo avaliado: as jornadas de aquisição nos canais digitais, onde a barreira de acessibilidade custa mais ao visitante.',
        en: 'Scope under review: the acquisition journeys across the digital channels, where an accessibility barrier costs the visitor the most.',
      },
    },
    {
      id: 'assessment',
      kind: 'compute',
      group: ASSESSMENT,
      weight: 1.3,
      label: { 'pt-BR': 'Assessment de conformidade', en: 'Conformance assessment' },
      description: {
        'pt-BR':
          'Avaliação critério a critério contra o WCAG 2.2 no nível AA: é o que transforma percepção de problema em lista verificável.',
        en: 'Criterion-by-criterion evaluation against WCAG 2.2 at level AA: what turns a sense of trouble into a verifiable list.',
      },
    },
    {
      id: 'perceivable',
      kind: 'gateway',
      group: PRINCIPLES,
      weight: 1.1,
      label: { 'pt-BR': 'Perceptível', en: 'Perceivable' },
      description: {
        'pt-BR':
          'Primeiro princípio: a informação precisa chegar por mais de um canal sensorial, nunca só por cor, forma ou imagem.',
        en: 'First principle: information must reach the user through more than one sensory channel, never by colour, shape or image alone.',
      },
    },
    {
      id: 'operable',
      kind: 'gateway',
      group: PRINCIPLES,
      weight: 1.1,
      label: { 'pt-BR': 'Operável', en: 'Operable' },
      description: {
        'pt-BR':
          'Segundo princípio: todo controle tem que ser alcançável e ativável sem depender de mouse ou de gesto preciso.',
        en: 'Second principle: every control must be reachable and operable without depending on a mouse or a precise gesture.',
      },
    },
    {
      id: 'understandable',
      kind: 'gateway',
      group: PRINCIPLES,
      weight: 1.1,
      label: { 'pt-BR': 'Compreensível', en: 'Understandable' },
      description: {
        'pt-BR':
          'Terceiro princípio: rótulo, instrução e mensagem de erro precisam dizer o que fazer, e a interface não pode mudar sem aviso.',
        en: 'Third principle: label, instruction and error message must say what to do, and the interface must not change without warning.',
      },
    },
    {
      id: 'robust',
      kind: 'gateway',
      group: PRINCIPLES,
      weight: 1.1,
      label: { 'pt-BR': 'Robusto', en: 'Robust' },
      description: {
        'pt-BR':
          'Quarto princípio: a marcação precisa expor nome, função e estado de forma que qualquer tecnologia assistiva leia sem adivinhar.',
        en: 'Fourth principle: markup must expose name, role and state so that any assistive technology can read it without guessing.',
      },
    },
    {
      id: 'contrast',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Contraste e uso de cor', en: 'Contrast and use of colour' },
      description: {
        'pt-BR':
          'Verificação de contraste de texto e de componente, e de qualquer informação que dependa apenas de cor para ser entendida.',
        en: 'Checks text and component contrast, plus any information that relies on colour alone to be understood.',
      },
    },
    {
      id: 'text-alternatives',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Alternativas textuais', en: 'Text alternatives' },
      description: {
        'pt-BR':
          'Verificação de texto alternativo em imagem, ícone e elemento decorativo, para o conteúdo existir também fora do visual.',
        en: 'Checks alternative text on images, icons and decorative elements, so content also exists outside the visual layer.',
      },
    },
    {
      id: 'keyboard',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Navegação por teclado', en: 'Keyboard navigation' },
      description: {
        'pt-BR':
          'Percurso completo da jornada só com teclado, incluindo saída de componentes que capturam o foco.',
        en: 'Full journey walked with the keyboard alone, including escaping components that trap focus.',
      },
    },
    {
      id: 'focus-order',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Foco visível e ordem de foco', en: 'Visible focus and focus order' },
      description: {
        'pt-BR':
          'Verificação de indicador de foco perceptível e de ordem de foco coerente com a ordem de leitura do documento.',
        en: 'Checks a perceivable focus indicator and a focus order consistent with the reading order of the document.',
      },
    },
    {
      id: 'target-size',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Tamanho de alvo e arraste', en: 'Target size and dragging' },
      description: {
        'pt-BR':
          'Critérios introduzidos na versão 2.2: área mínima de alvo e alternativa para qualquer interação que exija arrastar.',
        en: 'Criteria introduced in version 2.2: minimum target area and an alternative for any interaction that requires dragging.',
      },
    },
    {
      id: 'labels-errors',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Rótulos e mensagens de erro', en: 'Labels and error messages' },
      description: {
        'pt-BR':
          'Verificação de rótulo programático em campo de formulário e de mensagem de erro que identifica o campo e diz como corrigir.',
        en: 'Checks programmatic labels on form fields and error messages that identify the field and say how to fix it.',
      },
    },
    {
      id: 'predictable',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Comportamento previsível', en: 'Predictable behaviour' },
      description: {
        'pt-BR':
          'Verificação de mudança de contexto sem solicitação do usuário e de consistência de navegação entre telas da jornada.',
        en: 'Checks context changes made without user request and navigation consistency across the screens of the journey.',
      },
    },
    {
      id: 'name-role-value',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Nome, função e valor', en: 'Name, role and value' },
      description: {
        'pt-BR':
          'Verificação de semântica de componente: nome acessível, função correta e estado exposto de forma programática.',
        en: 'Checks component semantics: accessible name, correct role and state exposed programmatically.',
      },
    },
    {
      id: 'status-messages',
      kind: 'container',
      group: CRITERIA,
      weight: 0.9,
      label: { 'pt-BR': 'Mensagens de status', en: 'Status messages' },
      description: {
        'pt-BR':
          'Verificação de aviso de sucesso, carregamento e erro anunciado à tecnologia assistiva sem roubar o foco do usuário.',
        en: 'Checks success, loading and error notices announced to assistive technology without stealing user focus.',
      },
    },
    {
      id: 'figma-spec',
      kind: 'storage',
      group: OUTPUT,
      weight: 1,
      label: { 'pt-BR': 'Especificação no Figma', en: 'Figma specification' },
      description: {
        'pt-BR':
          'Correção que é decisão de interface entra como especificação no Figma, para o time implementar o estado acessível já desenhado.',
        en: 'Any fix that is an interface decision lands as a Figma specification, so the team implements an accessible state already designed.',
      },
    },
    {
      id: 'user-stories',
      kind: 'storage',
      group: OUTPUT,
      weight: 1.2,
      label: { 'pt-BR': 'User stories de correção', en: 'Remediation user stories' },
      description: {
        'pt-BR':
          'Cada achado do assessment vira user story com critério de aceite verificável: é assim que a conformidade entra no fluxo do time.',
        en: 'Each assessment finding becomes a user story with verifiable acceptance criteria: this is how conformance enters the team flow.',
      },
    },
    {
      id: 'manual-validation',
      kind: 'observability',
      group: OUTPUT,
      weight: 1.1,
      label: { 'pt-BR': 'Validação manual assistida', en: 'Manual assistive validation' },
      description: {
        'pt-BR':
          'Última camada: teste com leitor de tela real, teclado e zoom. Verificação automatizada cobre parte dos critérios, nunca todos.',
        en: 'Final layer: testing with a real screen reader, keyboard and zoom. Automated checks cover part of the criteria, never all of them.',
      },
    },
  ],
  edges: [
    {
      from: 'web-acquisition',
      to: 'assessment',
      protocol: 'internal',
      intensity: 0.9,
      bidirectional: false,
    },
    {
      from: 'assessment',
      to: 'perceivable',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'assessment',
      to: 'operable',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'assessment',
      to: 'understandable',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'assessment',
      to: 'robust',
      protocol: 'internal',
      intensity: 0.7,
      bidirectional: false,
    },
    {
      from: 'perceivable',
      to: 'contrast',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'perceivable',
      to: 'text-alternatives',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'operable',
      to: 'keyboard',
      protocol: 'internal',
      intensity: 0.6,
      bidirectional: false,
    },
    {
      from: 'operable',
      to: 'focus-order',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'operable',
      to: 'target-size',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'understandable',
      to: 'labels-errors',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'understandable',
      to: 'predictable',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'robust',
      to: 'name-role-value',
      protocol: 'internal',
      intensity: 0.55,
      bidirectional: false,
    },
    {
      from: 'robust',
      to: 'status-messages',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'contrast',
      to: 'figma-spec',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'focus-order',
      to: 'figma-spec',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'target-size',
      to: 'figma-spec',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'text-alternatives',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'keyboard',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'labels-errors',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'predictable',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'name-role-value',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.45,
      bidirectional: false,
    },
    {
      from: 'status-messages',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.4,
      bidirectional: false,
    },
    {
      from: 'figma-spec',
      to: 'user-stories',
      protocol: 'internal',
      intensity: 0.5,
      bidirectional: false,
    },
    {
      from: 'user-stories',
      to: 'manual-validation',
      protocol: 'internal',
      intensity: 0.65,
      bidirectional: false,
    },
  ],
};
