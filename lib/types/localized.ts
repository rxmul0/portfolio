/**
 * Primitiva de texto bilingue.
 *
 * Fica em modulo proprio porque tanto conteudo (projeto, mencao) quanto
 * topologia (rotulo, descricao de no) dependem dela — se morasse em um dos dois,
 * criaria dependencia circular entre os dominios.
 */

import type { Locale } from '@/lib/i18n';

export type { Locale };

/**
 * Texto obrigatorio nos dois idiomas.
 *
 * `Record<Locale, string>` e deliberado: como o mapa e total, esquecer um idioma
 * e erro de compilacao, nao rotulo cru em producao (requisito 7.2/7.5). O
 * Validador_de_Conteudo cobre o que o tipo nao alcanca: string presente mas vazia.
 */
export type LocalizedText = Record<Locale, string>;
