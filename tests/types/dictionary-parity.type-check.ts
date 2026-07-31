/**
 * Provas de tipo da paridade do dicionario de interface (tarefa 2.3).
 *
 * Verificado por `tsc --noEmit`. Cada `@ts-expect-error` e uma assercao
 * negativa: se o erro deixar de ocorrer, o typecheck falha e a paridade de
 * chaves deixou de ser garantida em tempo de compilacao (requisito 7.3).
 */

import type { UIDictionary } from '@/content/dictionary';
import { DICTIONARIES, getDictionary } from '@/content/dictionary';
import { LOCALES, type Locale } from '@/lib/i18n';

/** Todo idioma suportado tem dicionario: o mapa e total sobre `Locale`. */
export const dictionaries: Readonly<Record<Locale, UIDictionary>> = DICTIONARIES;

/** Acesso a chave folha nao precisa de refinamento, mesmo com `noUncheckedIndexedAccess`. */
export const deliveredVia: string = getDictionary(LOCALES[0]).attribution.deliveredVia;
export const connectsTo: string = getDictionary('en').topology.connectsTo;
export const pendingNote: string = getDictionary('pt-BR').metric.pendingNote;

/** Rotulo de tipo de no: mapa total sobre `NodeKind`. */
export const containerLabel: string = getDictionary('en').topology.nodeKinds.container;

// --- Assercoes negativas: o que o tipo precisa recusar ---

/** Chave faltante em um idioma e erro de compilacao, nao rotulo cru em producao. */
// @ts-expect-error - falta toda a arvore de chaves exigida por `UIDictionary`
export const incompleteDictionary: UIDictionary = {
  skipToContent: 'Skip to content',
};

/** Chave desconhecida tambem reprova: o conjunto de chaves e fechado. */
export const unknownKey: UIDictionary['topology'] = {
  ...getDictionary('en').topology,
  // @ts-expect-error - `topology.connectsFrom` nao existe na forma canonica (pt-BR)
  connectsFrom: 'connects from',
};

/** Nao existe idioma fora de `LOCALES`. */
// @ts-expect-error - 'es' nao e um idioma suportado
export const unsupportedLocale = getDictionary('es');
