/**
 * Contrato dos dados de stack.
 *
 * Duas invariantes valem teste. A primeira e a unicidade do identificador: o
 * componente do mapa monta `Map` por `id` e usa o mesmo valor como chave de React,
 * entao um `id` repetido nao daria erro — apagaria um no silenciosamente.
 *
 * A segunda e a existencia da nota nos dois idiomas. `LocalizedText` garante que a
 * chave existe; nao garante que a string tem conteudo. Nota vazia produz painel de
 * detalhe em branco justamente no gesto que o mapa convida a fazer.
 */

import { describe, expect, it } from 'vitest';

import {
  SKILL_LEVELS,
  SKILL_LEVEL_LABEL,
  STACK,
  STACK_ITEMS,
  STACK_ITEM_COUNT,
  countByLevel,
} from '@/content/stack';
import { LOCALES } from '@/lib/i18n';

describe('STACK', () => {
  it('não repete identificador de item entre grupos', () => {
    const ids = STACK_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('não repete identificador de grupo', () => {
    const ids = STACK.map((group) => group.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('traz rótulo e nota preenchidos nos dois idiomas', () => {
    for (const item of STACK_ITEMS) {
      expect(item.label.trim()).not.toBe('');

      for (const locale of LOCALES) {
        expect(
          item.note[locale].trim(),
          `${item.id} sem nota em ${locale}`,
        ).not.toBe('');
      }
    }
  });

  it('traz rótulo de grupo preenchido nos dois idiomas', () => {
    for (const group of STACK) {
      for (const locale of LOCALES) {
        expect(group.label[locale].trim()).not.toBe('');
        expect(group.short[locale].trim()).not.toBe('');
      }
    }
  });

  it('mantém o rótulo curto curto de fato', () => {
    // O no de ramo fica no raio interno da teia. Acima de ~14 caracteres a pilula
    // fica mais larga que esse raio e atravessa o nucleo do mapa, cobrindo os nos
    // vizinhos — foi exactamente o que aconteceu com "Nuvem e infraestrutura".
    for (const group of STACK) {
      for (const locale of LOCALES) {
        expect(
          group.short[locale].length,
          `${group.id} (${locale}) longo demais para o nó de ramo`,
        ).toBeLessThanOrEqual(14);
      }
    }
  });

  it('usa apenas níveis com rótulo declarado', () => {
    for (const item of STACK_ITEMS) {
      expect(SKILL_LEVELS).toContain(item.level);
      expect(SKILL_LEVEL_LABEL[item.level]).toBeDefined();
    }
  });

  it('mantém STACK_ITEM_COUNT em acordo com os grupos', () => {
    expect(STACK_ITEM_COUNT).toBe(STACK_ITEMS.length);
    expect(STACK_ITEM_COUNT).toBeGreaterThan(0);
  });

  it('distribui os itens entre os níveis sem perder nenhum', () => {
    const counted = SKILL_LEVELS.reduce(
      (total, level) => total + countByLevel(level),
      0,
    );
    expect(counted).toBe(STACK_ITEM_COUNT);
  });

  it('declara mais domínio do que itens em evolução', () => {
    // Nao e vaidade: um mapa em que a maioria dos nos e "em evolucao" descreve
    // alguem em formacao, e o conteudo publicado nao sustenta essa leitura. Se
    // esta assercao falhar, ou os niveis foram inflados para baixo ou o conteudo
    // dos projetos mudou e precisa de releitura.
    expect(countByLevel('core')).toBeGreaterThan(countByLevel('growing'));
  });
});
