/**
 * Ponto unico de acesso aos dicionarios de interface (tarefa 2.3).
 *
 * O mapa e `Record<Locale, UIDictionary>`: idioma novo em `LOCALES` sem
 * dicionario correspondente reprova o typecheck, e o Validador_de_Conteudo
 * percorre este mapa para checar chave vazia e paridade em uma unica execucao
 * (requisitos 7.3, 7.4, 7.8).
 */

import type { Locale } from '@/lib/i18n';

import { enDictionary } from './en';
import { ptBRDictionary, type UIDictionary } from './pt-BR';

export type { DictionaryShape, UIDictionary } from './pt-BR';

export const DICTIONARIES: Readonly<Record<Locale, UIDictionary>> = {
  'pt-BR': ptBRDictionary,
  en: enDictionary,
};

/** Dicionario do idioma da rota. Total por construcao: nunca devolve `undefined`. */
export function getDictionary(locale: Locale): UIDictionary {
  return DICTIONARIES[locale];
}
