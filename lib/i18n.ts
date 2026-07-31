/**
 * Idiomas suportados pelo Site.
 *
 * A lista e fechada e ordenada: `pt-BR` primeiro (idioma padrao do autor), `en`
 * em seguida. Cada entrada gera exatamente uma rota estatica de pagina de
 * conteudo (requisitos 1.1, 2.3, 7.1).
 */
export const LOCALES = ['pt-BR', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

/** Idioma usado quando nenhum idioma foi escolhido explicitamente. */
export const DEFAULT_LOCALE: Locale = 'pt-BR';

/** Refina uma string arbitraria de rota para um idioma suportado. */
export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Idioma equivalente no outro par bilingue, usado pela alternancia de idioma. */
export function alternateLocale(locale: Locale): Locale {
  return locale === 'pt-BR' ? 'en' : 'pt-BR';
}
