/**
 * Identidade, contato e links do autor.
 *
 * Fonte unica de grafia e de dado de contato. Existe por um motivo pratico: o
 * nome aparece no heroi, nos metadados e nas assercoes de teste, e quando estava
 * solto em cada lugar a grafia divergiu — o teste fixou "Romulo" sem acento
 * enquanto a pagina renderizava "Rômulo".
 *
 * O acento e parte do nome. Nao remova para facilitar comparacao de string.
 */

export const AUTHOR_NAME = 'Rômulo Rodrigues';

/** Titulo profissional, curto o suficiente para caber no heroi sem quebrar em 3 linhas. */
export const AUTHOR_TITLE = {
  'pt-BR': 'Desenvolvedor Fullstack · Arquiteto de Soluções AWS',
  en: 'Fullstack Developer · AWS Solutions Architect',
} as const;

/** Uma frase de posicionamento. Fica abaixo do titulo, ainda na primeira dobra. */
export const AUTHOR_TAGLINE = {
  'pt-BR':
    'TypeScript, Node e React na frente; AWS e Kubernetes atrás. Trabalho em integrações, migração para nuvem e acessibilidade — hoje em projetos de aviação e educação.',
  en: 'TypeScript, Node and React up front; AWS and Kubernetes behind. I work on integrations, cloud migration and accessibility — currently on aviation and education projects.',
} as const;

export const AUTHOR_LOCATION = {
  'pt-BR': 'São Paulo, SP',
  en: 'São Paulo, Brazil',
} as const;

/* -------------------------------------------------------------------------- */
/* Contato                                                                     */
/* -------------------------------------------------------------------------- */

export const AUTHOR_EMAIL = 'romulorodrigues0910@hotmail.com';

/** Telefone em formato de leitura, para exibicao. */
export const AUTHOR_PHONE_DISPLAY = '(11) 97063-5693';

/**
 * Mesmo numero em formato E.164, sem espaco nem pontuacao.
 *
 * Derivado do numero de exibicao e mantido separado porque o link do WhatsApp
 * exige o formato internacional: `wa.me` ignora silenciosamente um numero
 * pontuado, o que produziria um link que abre e nao encontra o contato — falha
 * que nao aparece em teste de renderizacao.
 */
export const AUTHOR_PHONE_E164 = '5511970635693';

/* -------------------------------------------------------------------------- */
/* Perfis                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Um destino de contato.
 *
 * `label` e `handle` sao campos separados por um motivo concreto: o botao do
 * heroi precisa de texto curto e estavel ("E-mail"), enquanto a secao de contato
 * precisa mostrar o valor real ("romulorodrigues0910@hotmail.com"). Quando isso
 * era um campo unico, o botao do heroi carregava o endereco de e-mail inteiro e
 * ficava tres vezes mais largo que os vizinhos — foi o que deixou a fileira
 * desalinhada.
 */
export interface SocialLink {
  readonly id: string;
  /** Nome da rede. Curto o suficiente para caber num botao. */
  readonly label: string;
  /** Identificador ou valor exibido quando ha espaco para o detalhe. */
  readonly handle: string;
  readonly href: string;
  /** Marca externa: define `target` e `rel` sem inferir a partir da URL. */
  readonly external: boolean;
  /** Texto acessivel, quando o rotulo visivel nao basta. */
  readonly accessibleLabel: {
    readonly 'pt-BR': string;
    readonly en: string;
  };
}

export const AUTHOR_LINKS: readonly SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@rxmul0',
    href: 'https://github.com/rxmul0',
    external: true,
    accessibleLabel: {
      'pt-BR': 'Perfil no GitHub, abre em nova aba',
      en: 'GitHub profile, opens in a new tab',
    },
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/rômulo-rodrigues',
    href: 'https://www.linkedin.com/in/rômulo-rodrigues-99a584371',
    external: true,
    accessibleLabel: {
      'pt-BR': 'Perfil no LinkedIn, abre em nova aba',
      en: 'LinkedIn profile, opens in a new tab',
    },
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: AUTHOR_PHONE_DISPLAY,
    href: `https://wa.me/${AUTHOR_PHONE_E164}`,
    external: true,
    accessibleLabel: {
      'pt-BR': 'Conversar no WhatsApp, abre em nova aba',
      en: 'Chat on WhatsApp, opens in a new tab',
    },
  },
  {
    id: 'email',
    label: 'E-mail',
    handle: AUTHOR_EMAIL,
    href: `mailto:${AUTHOR_EMAIL}`,
    external: false,
    accessibleLabel: {
      'pt-BR': 'Enviar e-mail',
      en: 'Send an email',
    },
  },
  // Instagram fica de fora ate o autor informar a URL. Placeholder inventado
  // levaria a um link quebrado publicado, que e pior que a ausencia do link.
] as const;
