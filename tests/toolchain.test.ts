import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { LOCALES, alternateLocale, isLocale, type Locale } from '@/lib/i18n';

const arbLocale: fc.Arbitrary<Locale> = fc.constantFrom(...LOCALES);

/**
 * Teste de fumaca da toolchain (tarefa 1.3, requisito 20.5): prova que Vitest
 * roda no ambiente `node` e que fast-check gera casos de verdade. As
 * propriedades P1-P27 do design entram nas tarefas seguintes.
 */
describe('toolchain: vitest + fast-check no ambiente node', () => {
  it('executa uma propriedade sobre entradas geradas', () => {
    fc.assert(
      fc.property(arbLocale, (locale) => {
        expect(isLocale(locale)).toBe(true);
        // Alternar duas vezes volta ao idioma de origem (involução).
        expect(alternateLocale(alternateLocale(locale))).toBe(locale);
      }),
    );
  });

  it('roda sem DOM disponivel', () => {
    expect(typeof globalThis.document).toBe('undefined');
  });
});
