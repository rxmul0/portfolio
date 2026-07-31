/**
 * Duracao efetiva de animacao sob preferencia de acessibilidade
 * (requisitos 16.2 a 16.4).
 *
 * Ponto unico por onde toda duracao passa. Nenhum componente deve usar um valor
 * de tempo cru: se cada um decidisse por conta propria, respeitar movimento
 * reduzido dependeria de disciplina em cada arquivo novo, e uma omissao silenciosa
 * quebraria a preferencia do visitante sem quebrar nenhum teste.
 *
 * O teto sob movimento reduzido nao e zero de proposito. 120 ms mantem a
 * transicao curta o suficiente para nao provocar desconforto vestibular e ainda
 * preserva a dica visual de que algo mudou de estado — remover a dica inteira
 * prejudicaria orientacao, que tambem e acessibilidade.
 */

import { REDUCED_MOTION_MAX_MS } from '@/lib/constants';

/** Preferencias lidas do ambiente do visitante. */
export interface A11yPreferences {
  readonly reducedMotion: boolean;
  readonly reducedTransparency: boolean;
  readonly forcedColors: boolean;
  readonly prefersDark: boolean;
}

/** Preferencias conservadoras, usadas antes de o ambiente ser consultado. */
export const DEFAULT_PREFERENCES: A11yPreferences = {
  reducedMotion: false,
  reducedTransparency: false,
  forcedColors: false,
  prefersDark: true,
};

/**
 * Duracao que deve ser efetivamente usada.
 *
 * @returns numero finito e nao negativo. Entrada invalida devolve `0`, porque
 * uma duracao nao numerica em `gsap` produz animacao que nunca conclui — e uma
 * animacao que nunca conclui pode deixar conteudo em estado intermediario.
 */
export function effectiveDuration(
  requestedMs: number,
  prefs: A11yPreferences,
): number {
  if (!Number.isFinite(requestedMs) || requestedMs <= 0) {
    return 0;
  }

  if (prefs.reducedMotion) {
    return Math.min(requestedMs, REDUCED_MOTION_MAX_MS);
  }

  return requestedMs;
}

/**
 * Se movimento decorativo continuo pode rodar.
 *
 * Separado de `effectiveDuration` porque a pergunta e diferente: orbit ambiente
 * e pulso de fluxo nao devem rodar "mais rapido" sob movimento reduzido, devem
 * simplesmente nao rodar (requisito 16.6).
 */
export function allowsAmbientMotion(prefs: A11yPreferences): boolean {
  return !prefs.reducedMotion;
}
