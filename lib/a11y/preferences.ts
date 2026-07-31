/**
 * Leitura das preferencias de acessibilidade do ambiente (requisitos 16.1, 16.9, 16.10).
 *
 * A dependencia de `matchMedia` e injetada em vez de acessada por global. Isso
 * nao e cerimonia de testabilidade: e o que permite verificar por teste que a
 * mudanca de preferencia **durante** a navegacao e aplicada imediatamente, sem
 * recarga — comportamento que o requisito 16.9 exige e que seria impossivel
 * afirmar com `window.matchMedia` cravado no modulo.
 *
 * Em servidor nao existe `matchMedia`. A funcao devolve o padrao conservador em
 * vez de lancar, porque o HTML e gerado em build time e precisa sair completo.
 */

import { DEFAULT_PREFERENCES, type A11yPreferences } from './duration';

export type { A11yPreferences };
export { DEFAULT_PREFERENCES };

/** Subconjunto de `MediaQueryList` que este modulo consome. */
export interface MediaQueryLike {
  readonly matches: boolean;
  addEventListener?(type: 'change', listener: () => void): void;
  removeEventListener?(type: 'change', listener: () => void): void;
  /** Fallback para Safari antigo, que so implementa a API depreciada. */
  addListener?(listener: () => void): void;
  removeListener?(listener: () => void): void;
}

export type MatchMediaLike = (query: string) => MediaQueryLike;

/**
 * Consultas de midia observadas, uma por preferencia.
 *
 * `prefers-color-scheme` e lido mas hoje nao altera a paleta: o site e escuro em
 * qualquer caso. Fica registrado porque o tipo `A11yPreferences` o declara e
 * porque uma variante clara e evolucao plausivel.
 */
const QUERIES = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  reducedTransparency: '(prefers-reduced-transparency: reduce)',
  forcedColors: '(forced-colors: active)',
  prefersDark: '(prefers-color-scheme: dark)',
} as const satisfies Record<keyof A11yPreferences, string>;

/** Estado atual das preferencias. */
export function readPreferences(
  matchMedia: MatchMediaLike | undefined,
): A11yPreferences {
  if (typeof matchMedia !== 'function') {
    return DEFAULT_PREFERENCES;
  }

  return {
    reducedMotion: safeMatches(matchMedia, QUERIES.reducedMotion, false),
    reducedTransparency: safeMatches(
      matchMedia,
      QUERIES.reducedTransparency,
      false,
    ),
    forcedColors: safeMatches(matchMedia, QUERIES.forcedColors, false),
    prefersDark: safeMatches(matchMedia, QUERIES.prefersDark, true),
  };
}

/**
 * Observa mudancas em todas as consultas e reporta o conjunto atualizado.
 *
 * @returns funcao de cancelamento; chamar duas vezes e seguro.
 */
export function subscribePreferences(
  matchMedia: MatchMediaLike | undefined,
  onChange: (prefs: A11yPreferences) => void,
): () => void {
  if (typeof matchMedia !== 'function') {
    return () => undefined;
  }

  const disposers: Array<() => void> = [];

  for (const query of Object.values(QUERIES)) {
    let list: MediaQueryLike;

    try {
      list = matchMedia(query);
    } catch {
      // Navegador que nao reconhece a consulta: ignora essa preferencia em vez
      // de derrubar a assinatura das outras.
      continue;
    }

    const handler = () => onChange(readPreferences(matchMedia));

    if (typeof list.addEventListener === 'function') {
      list.addEventListener('change', handler);
      disposers.push(() => list.removeEventListener?.('change', handler));
    } else if (typeof list.addListener === 'function') {
      list.addListener(handler);
      disposers.push(() => list.removeListener?.(handler));
    }
  }

  let disposed = false;

  return () => {
    if (disposed) {
      return;
    }
    disposed = true;
    for (const dispose of disposers) {
      dispose();
    }
  };
}

function safeMatches(
  matchMedia: MatchMediaLike,
  query: string,
  fallback: boolean,
): boolean {
  try {
    return matchMedia(query).matches;
  } catch {
    return fallback;
  }
}
