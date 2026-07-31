/**
 * Validacao da mensagem de contato.
 *
 * ## Por que e um modulo puro compartilhado
 *
 * As mesmas regras rodam nos dois lados: no navegador para dar retorno imediato, e
 * no servidor porque validacao de cliente nao e validacao — e conveniencia. Um
 * `curl` para a rota nao passa pelo formulario. Ter duas implementacoes das mesmas
 * regras significa que elas vao divergir, e a que protege e a do servidor.
 *
 * Nada aqui toca em rede, DOM ou variavel de ambiente, entao o comportamento e
 * verificavel por teste sem montar nada.
 */

/** Campos que o visitante preenche. */
export interface ContactDraft {
  readonly name: string;
  readonly email: string;
  readonly message: string;
}

/** Motivo da recusa de um campo. O texto exibido vive no dicionario. */
export type ContactFieldError =
  | 'required'
  | 'tooShort'
  | 'tooLong'
  | 'invalidEmail';

export type ContactErrors = Partial<
  Record<keyof ContactDraft, ContactFieldError>
>;

/**
 * Limites de tamanho.
 *
 * O teto da mensagem e 2000 porque e o limite de `content` de uma mensagem do
 * Discord. Aceitar mais no formulario produziria uma mensagem truncada do outro
 * lado, ou seja, uma recusa silenciosa depois de o visitante ver "enviado".
 *
 * O teto do e-mail e 254, o maximo de um endereco valido pela RFC 5321.
 */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  email: { min: 3, max: 254 },
  message: { min: 20, max: 2000 },
} as const;

/**
 * Verificacao de e-mail deliberadamente conservadora.
 *
 * Nao tenta implementar a RFC 5322: a expressao completa tem centenas de
 * caracteres, e nenhuma expressao decide se um endereco existe. O objetivo e
 * barrar erro de digitacao obvio — sem arroba, sem dominio, com espaco — e deixar
 * passar o resto, porque um falso negativo aqui e um contato perdido.
 */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

/**
 * Colapsa espaco em branco e remove as pontas.
 *
 * Aplicado antes da validacao **e** antes do envio. Sem isso, uma mensagem de
 * cinquenta espacos passaria pelo teste de tamanho minimo, e um nome com quebras
 * de linha estragaria a formatacao no Discord.
 */
export function normalizeContact(draft: ContactDraft): ContactDraft {
  return {
    name: draft.name.replace(/\s+/g, ' ').trim(),
    email: draft.email.trim(),
    // A mensagem preserva paragrafos: colapsar tudo destruiria o texto que a
    // pessoa escreveu. Apenas normaliza espaco horizontal e limita a sequencia de
    // linhas vazias.
    message: draft.message
      .replace(/[^\S\n]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  };
}

/** Erros do rascunho, ja normalizado internamente. */
export function validateContact(draft: ContactDraft): ContactErrors {
  const normalized = normalizeContact(draft);
  const errors: {
    name?: ContactFieldError;
    email?: ContactFieldError;
    message?: ContactFieldError;
  } = {};

  if (normalized.name === '') {
    errors.name = 'required';
  } else if (normalized.name.length < CONTACT_LIMITS.name.min) {
    errors.name = 'tooShort';
  } else if (normalized.name.length > CONTACT_LIMITS.name.max) {
    errors.name = 'tooLong';
  }

  if (normalized.email === '') {
    errors.email = 'required';
  } else if (normalized.email.length > CONTACT_LIMITS.email.max) {
    // Tamanho antes da forma: uma cadeia de 10 000 caracteres nao deve nem chegar
    // a expressao regular.
    errors.email = 'tooLong';
  } else if (!EMAIL_SHAPE.test(normalized.email)) {
    errors.email = 'invalidEmail';
  }

  if (normalized.message === '') {
    errors.message = 'required';
  } else if (normalized.message.length < CONTACT_LIMITS.message.min) {
    errors.message = 'tooShort';
  } else if (normalized.message.length > CONTACT_LIMITS.message.max) {
    errors.message = 'tooLong';
  }

  return errors;
}

/** Se o rascunho pode ser enviado. */
export function isContactValid(errors: ContactErrors): boolean {
  return Object.keys(errors).length === 0;
}

/** Rascunho vazio, para o estado inicial do formulario. */
export const EMPTY_CONTACT: ContactDraft = {
  name: '',
  email: '',
  message: '',
};

/**
 * Nome do campo isca anti-robo.
 *
 * ## Por que o nome e opaco, e por que vive aqui
 *
 * A primeira versao chamava a isca de `company`. O preenchimento automatico do
 * navegador reconhece esse nome e o completava sozinho — entao **todo envio
 * legitimo** era classificado como robo. A rota respondia 202, o formulario dizia
 * "enviado" e nada chegava ao destino. Falha silenciosa perfeita: o unico sintoma
 * era a ausencia da mensagem.
 *
 * A licao e que o nome da isca nao pode ser semantico. `ref_9x` nao significa nada
 * para nenhum heuristico de preenchimento automatico.
 *
 * Fica neste modulo, e nao no formulario nem na rota, porque os dois lados
 * precisam concordar. Com o nome declarado duas vezes, renomear em um lado
 * reintroduz exatamente o defeito acima.
 */
export const HONEYPOT_FIELD = 'ref_9x';

/**
 * Extrai um rascunho de um corpo de requisicao desconhecido.
 *
 * O servidor recebe JSON arbitrario. Campo ausente vira string vazia e campo de
 * outro tipo tambem: assim a validacao decide sobre o valor em vez de o
 * manipulador ter de lidar com `undefined` e `number` no meio do caminho.
 */
export function draftFromUnknown(value: unknown): ContactDraft {
  const source = typeof value === 'object' && value !== null ? value : {};

  const read = (key: string): string => {
    const raw = (source as Record<string, unknown>)[key];
    return typeof raw === 'string' ? raw : '';
  };

  return {
    name: read('name'),
    email: read('email'),
    message: read('message'),
  };
}
