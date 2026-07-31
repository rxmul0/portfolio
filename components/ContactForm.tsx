'use client';

/**
 * Formulario de contato.
 *
 * ## Onde a validacao acontece
 *
 * Nos dois lados, com o mesmo modulo (`lib/contact/validate`). Aqui ela serve o
 * retorno imediato; no servidor ela e a que vale, porque um pedido direto a rota
 * nao passa por este componente. Duas implementacoes das mesmas regras divergem
 * com o tempo, e quem paga e a que protege.
 *
 * `noValidate` no formulario e deliberado: a validacao nativa do navegador mostra
 * mensagens no idioma do sistema operacional, nao no idioma da pagina, e nao
 * respeita os limites declarados em `CONTACT_LIMITS`. Um site bilingue com balao de
 * erro em terceiro idioma e pior que sem balao.
 *
 * ## Quando o erro de um campo aparece
 *
 * Depois de o campo ser tocado, ou depois da primeira tentativa de envio. Validar a
 * cada tecla desde o inicio marca em vermelho um e-mail que a pessoa ainda esta
 * digitando, o que trata o visitante como suspeito.
 *
 * ## O campo isca
 *
 * `company` fica fora da tela por posicionamento, nao por `display: none` — alguns
 * robos ignoram campos ocultos e o objetivo e que eles preencham. `tabIndex={-1}` e
 * `aria-hidden` mantem o campo longe de quem navega por teclado ou leitor de tela.
 */

import { useId, useRef, useState, type FormEvent } from 'react';

import {
  CONTACT_LIMITS,
  EMPTY_CONTACT,
  HONEYPOT_FIELD,
  isContactValid,
  validateContact,
  type ContactDraft,
  type ContactErrors,
  type ContactFieldError,
} from '@/lib/contact/validate';
import type { Locale } from '@/lib/i18n';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/** Motivo da falha, na granularidade que o visitante consegue agir. */
type FailureReason = 'rate_limited' | 'unavailable' | 'network' | 'invalid';

interface ContactFormProps {
  readonly locale: Locale;
}

const TEXT = {
  'pt-BR': {
    name: 'Nome',
    email: 'E-mail',
    message: 'Mensagem',
    messageHint: 'No que você está trabalhando?',
    submit: 'Enviar mensagem',
    sending: 'Enviando…',
    sent: 'Mensagem enviada. Respondo assim que possível.',
    remaining: 'caracteres restantes',
    errors: {
      name: {
        required: 'Diga como devo te chamar.',
        tooShort: 'Nome curto demais.',
        tooLong: `Nome acima de ${CONTACT_LIMITS.name.max} caracteres.`,
        invalidEmail: 'Nome inválido.',
      },
      email: {
        required: 'Preciso de um e-mail para responder.',
        tooShort: 'E-mail curto demais.',
        tooLong: 'E-mail longo demais.',
        invalidEmail: 'Esse endereço não parece completo.',
      },
      message: {
        required: 'Escreva sua mensagem.',
        tooShort: `Conte um pouco mais — mínimo de ${CONTACT_LIMITS.message.min} caracteres.`,
        tooLong: `Mensagem acima de ${CONTACT_LIMITS.message.max} caracteres.`,
        invalidEmail: 'Mensagem inválida.',
      },
    },
    failures: {
      rate_limited: 'Muitas mensagens em pouco tempo. Tente de novo mais tarde.',
      unavailable: 'O envio está indisponível agora. Use o e-mail ou o WhatsApp.',
      network: 'Não consegui enviar. Verifique a conexão e tente de novo.',
      invalid: 'Confira os campos marcados.',
    },
  },
  en: {
    name: 'Name',
    email: 'Email',
    message: 'Message',
    messageHint: 'What are you working on?',
    submit: 'Send message',
    sending: 'Sending…',
    sent: 'Message sent. I will reply as soon as I can.',
    company: 'Company',
    remaining: 'characters left',
    errors: {
      name: {
        required: 'Tell me what to call you.',
        tooShort: 'That name is too short.',
        tooLong: `Name above ${CONTACT_LIMITS.name.max} characters.`,
        invalidEmail: 'Invalid name.',
      },
      email: {
        required: 'I need an email to reply.',
        tooShort: 'That email is too short.',
        tooLong: 'That email is too long.',
        invalidEmail: 'That address looks incomplete.',
      },
      message: {
        required: 'Write your message.',
        tooShort: `Tell me a bit more — at least ${CONTACT_LIMITS.message.min} characters.`,
        tooLong: `Message above ${CONTACT_LIMITS.message.max} characters.`,
        invalidEmail: 'Invalid message.',
      },
    },
    failures: {
      rate_limited: 'Too many messages in a short time. Try again later.',
      unavailable: 'Sending is unavailable right now. Use email or WhatsApp.',
      network: 'I could not send it. Check your connection and try again.',
      invalid: 'Please check the highlighted fields.',
    },
  },
} as const;

/** Traduz o estado da resposta em um motivo acionavel. */
function failureFor(status: number): FailureReason {
  if (status === 429) {
    return 'rate_limited';
  }

  if (status === 400 || status === 413) {
    return 'invalid';
  }

  return 'unavailable';
}

export function ContactForm({ locale }: ContactFormProps) {
  const t = TEXT[locale];

  const [draft, setDraft] = useState<ContactDraft>(EMPTY_CONTACT);
  const [honeypot, setHoneypot] = useState('');
  const [touched, setTouched] = useState<Set<keyof ContactDraft>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [failure, setFailure] = useState<FailureReason | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);
  const baseId = useId();

  const errors: ContactErrors = validateContact(draft);

  /** Se o erro de um campo deve estar visivel agora. */
  const showsError = (field: keyof ContactDraft): boolean =>
    (submitted || touched.has(field)) && errors[field] !== undefined;

  const errorText = (field: keyof ContactDraft): string | null => {
    const reason = errors[field];
    return reason === undefined ? null : t.errors[field][reason];
  };

  const update = (field: keyof ContactDraft, value: string) => {
    setDraft((previous) => ({ ...previous, [field]: value }));

    // Uma tentativa falha nao deve deixar a mensagem de erro na tela enquanto a
    // pessoa corrige: o retorno passa a ser o dos campos.
    if (status === 'failed') {
      setStatus('idle');
      setFailure(null);
    }
  };

  const markTouched = (field: keyof ContactDraft) =>
    setTouched((previous) => new Set(previous).add(field));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!isContactValid(errors)) {
      // Move o foco para o primeiro campo recusado: sem isso, quem usa teclado
      // recebe um erro e continua com o foco no botao, sem saber onde corrigir.
      const firstInvalid = (
        ['name', 'email', 'message'] as const
      ).find((field) => errors[field] !== undefined);

      if (firstInvalid !== undefined) {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
          ?.focus();
      }

      return;
    }

    setStatus('sending');
    setFailure(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...draft, [HONEYPOT_FIELD]: honeypot }),
      });

      if (!response.ok) {
        setStatus('failed');
        setFailure(failureFor(response.status));
        return;
      }

      setStatus('sent');
      setDraft(EMPTY_CONTACT);
      setTouched(new Set());
      setSubmitted(false);
    } catch {
      // Rede indisponivel, pedido abortado ou bloqueio de extensao caem aqui.
      setStatus('failed');
      setFailure('network');
    }
  }

  const remaining = CONTACT_LIMITS.message.max - draft.message.length;

  return (
    <form
      className="form"
      noValidate
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${baseId}-name`}>{t.name}</label>
          <input
            aria-describedby={
              showsError('name') ? `${baseId}-name-error` : undefined
            }
            aria-invalid={showsError('name')}
            autoComplete="name"
            id={`${baseId}-name`}
            maxLength={CONTACT_LIMITS.name.max}
            name="name"
            onBlur={() => markTouched('name')}
            onChange={(event) => update('name', event.target.value)}
            type="text"
            value={draft.name}
          />
          {showsError('name') ? (
            <p className="field-error" id={`${baseId}-name-error`}>
              {errorText('name')}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={`${baseId}-email`}>{t.email}</label>
          <input
            aria-describedby={
              showsError('email') ? `${baseId}-email-error` : undefined
            }
            aria-invalid={showsError('email')}
            autoComplete="email"
            id={`${baseId}-email`}
            maxLength={CONTACT_LIMITS.email.max}
            name="email"
            onBlur={() => markTouched('email')}
            onChange={(event) => update('email', event.target.value)}
            // `type="email"` mantem o teclado certo no celular; a validacao
            // nativa fica desligada pelo `noValidate` do formulario.
            type="email"
            value={draft.email}
          />
          {showsError('email') ? (
            <p className="field-error" id={`${baseId}-email-error`}>
              {errorText('email')}
            </p>
          ) : null}
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${baseId}-message`}>{t.message}</label>
        <textarea
          aria-describedby={
            showsError('message') ? `${baseId}-message-error` : undefined
          }
          aria-invalid={showsError('message')}
          id={`${baseId}-message`}
          maxLength={CONTACT_LIMITS.message.max}
          name="message"
          onBlur={() => markTouched('message')}
          onChange={(event) => update('message', event.target.value)}
          placeholder={t.messageHint}
          rows={5}
          value={draft.message}
        />
        <div className="field-foot">
          {showsError('message') ? (
            <p className="field-error" id={`${baseId}-message-error`}>
              {errorText('message')}
            </p>
          ) : (
            <span />
          )}
          {/*
           * O contador só aparece quando a pessoa se aproxima do teto. Presente o
           * tempo todo, ele vira um número piscando a cada tecla sem informar nada.
           */}
          {remaining < 240 ? (
            <span className="field-count">
              {remaining} {t.remaining}
            </span>
          ) : null}
        </div>
      </div>

      {/*
       * Campo isca. Fora da tela, fora da tabulação, fora da árvore de a11y.
       *
       * Sem `<label>` e com nome opaco: quando o campo se chamava `company` e tinha
       * rótulo "Empresa", o preenchimento automático do navegador o completava e
       * todo envio legítimo era descartado como robô.
       */}
      <div aria-hidden="true" className="field-decoy">
        <input
          autoComplete="off"
          id={`${baseId}-${HONEYPOT_FIELD}`}
          name={HONEYPOT_FIELD}
          onChange={(event) => setHoneypot(event.target.value)}
          tabIndex={-1}
          type="text"
          value={honeypot}
        />
      </div>

      <div className="form-foot">
        <button
          className="submit"
          disabled={status === 'sending'}
          type="submit"
        >
          {status === 'sending' ? t.sending : t.submit}
        </button>

        {/*
         * `role="status"` com `aria-live="polite"`: o resultado é anunciado sem
         * roubar o foco de onde a pessoa está. A região existe no DOM desde o
         * início, senão o navegador não registra a primeira troca.
         */}
        <p
          aria-live="polite"
          className={`form-status form-status-${status}`}
          role="status"
        >
          {status === 'sent' ? t.sent : null}
          {status === 'failed' && failure !== null ? t.failures[failure] : null}
        </p>
      </div>
    </form>
  );
}

/** Reexportado para o teste de paridade de textos de erro. */
export type { ContactFieldError };
