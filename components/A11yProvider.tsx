'use client';

/**
 * Provider das preferencias de acessibilidade (requisitos 16.1, 16.9, 16.10).
 *
 * Duas decisoes que importam:
 *
 * 1. **O valor inicial e o padrao conservador, nao o lido do ambiente.** A
 *    primeira renderizacao no cliente precisa casar com o HTML gerado no build,
 *    senao o React acusa divergencia de hidratacao. A leitura real acontece no
 *    efeito, logo depois — e como o site nao esconde nada por padrao, ler um
 *    quadro depois nao causa salto de conteudo.
 *
 * 2. **A assinatura de mudanca fica ativa durante toda a sessao.** Trocar a
 *    preferencia no sistema operacional com a aba aberta aplica na hora, sem
 *    recarga (requisito 16.9). Ler uma vez no boot seria mais simples e estaria
 *    errado.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { effectiveDuration, type A11yPreferences } from '@/lib/a11y/duration';
import {
  DEFAULT_PREFERENCES,
  readPreferences,
  subscribePreferences,
} from '@/lib/a11y/preferences';

interface A11yContextValue {
  readonly prefs: A11yPreferences;
  /** Duracao a ser usada, ja respeitando a preferencia. */
  effectiveDuration(requestedMs: number): number;
  /** Se movimento decorativo continuo pode rodar. */
  allowsAmbientMotion(): boolean;
}

const A11yContext = createContext<A11yContextValue>({
  prefs: DEFAULT_PREFERENCES,
  effectiveDuration: (requestedMs) =>
    effectiveDuration(requestedMs, DEFAULT_PREFERENCES),
  allowsAmbientMotion: () => true,
});

export function A11yProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    const matchMedia =
      typeof window === 'undefined' ? undefined : window.matchMedia.bind(window);

    setPrefs(readPreferences(matchMedia));

    return subscribePreferences(matchMedia, setPrefs);
  }, []);

  const value = useMemo<A11yContextValue>(
    () => ({
      prefs,
      effectiveDuration: (requestedMs) => effectiveDuration(requestedMs, prefs),
      allowsAmbientMotion: () => !prefs.reducedMotion,
    }),
    [prefs],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y(): A11yContextValue {
  return useContext(A11yContext);
}
