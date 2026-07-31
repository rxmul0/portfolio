import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { alternateLocale, type Locale } from '@/lib/i18n';

function LocaleBadge({ locale }: { locale: Locale }) {
  return (
    <p>
      {locale} / {alternateLocale(locale)}
    </p>
  );
}

/**
 * Teste de fumaca do ambiente `jsdom` (tarefa 1.3, requisito 20.5): prova que
 * `@testing-library/react` renderiza um componente React 19 e que o texto
 * acessivel e consultavel. Os testes reais de render (cadeia de atribuicao,
 * P18) entram nas tarefas 5.x.
 */
describe('toolchain: @testing-library/react no ambiente jsdom', () => {
  it('renderiza um componente e expoe o texto acessivel', () => {
    render(<LocaleBadge locale="pt-BR" />);

    expect(screen.getByText('pt-BR / en')).toBeDefined();
  });

  it('tem DOM disponivel', () => {
    expect(typeof globalThis.document).toBe('object');
  });
});
