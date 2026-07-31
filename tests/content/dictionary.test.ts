/**
 * Testes do dicionario de interface e das listas autorizadas (tarefa 2.3).
 *
 * A paridade de chaves ja e erro de compilacao (o dicionario `en` e tipado pela
 * forma do pt-BR). Estes testes cobrem o que o tipo nao alcanca: valor vazio
 * (requisito 7.4), presenca dos rotulos que a Atribuicao e o Espelho_DOM exigem,
 * e o comportamento das listas autorizadas (requisitos 4.6, 8.4).
 */

import { describe, expect, it } from 'vitest';

import {
  AUTHORIZED_CLIENTS,
  AUTHORIZED_PUBLIC_DOMAINS,
  isAuthorizedClient,
  isAuthorizedPublicHost,
} from '@/content/authorized';
import { DICTIONARIES, getDictionary } from '@/content/dictionary';
import { LOCALES, type Locale } from '@/lib/i18n';

type DictNode = { readonly [key: string]: string | DictNode };

/** Caminho completo -> valor, para todo nivel de aninhamento (requisitos 7.3, 7.4). */
function flatten(node: DictNode, prefix = ''): ReadonlyArray<readonly [string, string]> {
  return Object.entries(node).flatMap(([key, value]) => {
    const path = prefix === '' ? key : `${prefix}.${key}`;
    return typeof value === 'string'
      ? [[path, value] as const]
      : flatten(value, path);
  });
}

function entriesFor(locale: Locale): ReadonlyArray<readonly [string, string]> {
  return flatten(getDictionary(locale) as unknown as DictNode);
}

describe('dicionario de interface', () => {
  it('expoe exatamente um dicionario por idioma suportado', () => {
    expect(Object.keys(DICTIONARIES).sort()).toEqual([...LOCALES].sort());
  });

  it('tem o mesmo conjunto de caminhos de chave nos dois idiomas', () => {
    const paths = (locale: Locale) =>
      entriesFor(locale)
        .map(([path]) => path)
        .sort();

    expect(paths('en')).toEqual(paths('pt-BR'));
  });

  it.each(LOCALES)('nao tem valor vazio em %s', (locale) => {
    const empty = entriesFor(locale)
      .filter(([, value]) => value.trim().length === 0)
      .map(([path]) => path);

    expect(empty).toEqual([]);
  });

  it.each(LOCALES)('nao usa simbolo monetario em %s', (locale) => {
    const offending = entriesFor(locale)
      .filter(([, value]) => /R\$|US\$|\$|€|£/.test(value))
      .map(([path]) => path);

    expect(offending).toEqual([]);
  });

  it.each(LOCALES)('nao publica URL nem host em %s', (locale) => {
    const offending = entriesFor(locale)
      .filter(([, value]) => /https?:\/\//i.test(value))
      .map(([path]) => path);

    expect(offending).toEqual([]);
  });

  it.each(LOCALES)('cita a consultoria na expressao de entrega em %s', (locale) => {
    expect(getDictionary(locale).attribution.deliveredVia).toContain('Alest Consultoria');
  });

  it.each(LOCALES)('marca a pendencia de metrica com texto explicito em %s', (locale) => {
    const { pendingMarker, pendingNote } = getDictionary(locale).metric;

    expect(pendingMarker.trim().length).toBeGreaterThan(0);
    expect(pendingNote.trim().length).toBeGreaterThan(0);
  });

  it.each(LOCALES)('declara as seccoes na ordem do criterio 6.7 em %s', (locale) => {
    expect(Object.keys(getDictionary(locale).sections)).toEqual([
      'hero',
      'manifesto',
      'projects',
      'mentions',
      'about',
      'stack',
      'a11y',
      'site',
      'cta',
    ]);
  });

  it.each(LOCALES)('tem rotulo de conexao entre nos para o espelho DOM em %s', (locale) => {
    const { connectsTo, nodeKinds, protocols } = getDictionary(locale).topology;

    expect(connectsTo.trim().length).toBeGreaterThan(0);
    expect(Object.keys(nodeKinds)).toHaveLength(11);
    expect(Object.keys(protocols)).toHaveLength(8);
  });
});

describe('listas autorizadas', () => {
  it('declara os 6 clientes autorizados sem repeticao', () => {
    expect(AUTHORIZED_CLIENTS).toEqual([
      'GOL Linhas Aéreas',
      'Inspirali',
      'Housi',
      'Alright',
      'CCM Group',
      'Gut Agency',
    ]);
    expect(new Set(AUTHORIZED_CLIENTS).size).toBe(AUTHORIZED_CLIENTS.length);
  });

  it('aceita cliente autorizado e recusa nao autorizado', () => {
    expect(isAuthorizedClient('Housi')).toBe(true);
    expect(isAuthorizedClient('  GOL Linhas Aéreas  ')).toBe(true);
    expect(isAuthorizedClient('Cliente Nao Autorizado')).toBe(false);
    expect(isAuthorizedClient('')).toBe(false);
  });

  it('declara dominios publicos sem esquema e sem caminho', () => {
    for (const domain of AUTHORIZED_PUBLIC_DOMAINS) {
      expect(domain).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
    }
  });

  it('autoriza dominio publico e subdominio dele', () => {
    expect(isAuthorizedPublicHost('linkedin.com')).toBe(true);
    expect(isAuthorizedPublicHost('www.linkedin.com')).toBe(true);
    expect(isAuthorizedPublicHost('WWW.Credly.COM')).toBe(true);
    expect(isAuthorizedPublicHost('github.com:443')).toBe(true);
  });

  it('autoriza o dominio do proprio portfolio', () => {
    expect(isAuthorizedPublicHost('portfolio-3d.vercel.app')).toBe(true);
  });

  it('recusa host de ambiente e dominio de fora da lista', () => {
    expect(isAuthorizedPublicHost('api.exemplo.internal')).toBe(false);
    expect(isAuthorizedPublicHost('10.0.0.1')).toBe(false);
    expect(isAuthorizedPublicHost('linkedin.com.attacker.test')).toBe(false);
    expect(isAuthorizedPublicHost('  ')).toBe(false);
  });
});
