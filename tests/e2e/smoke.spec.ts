import { expect, test } from '@playwright/test';

import { AUTHOR_NAME } from '../../content/author';
import { LOCALES } from '../../lib/i18n';

/**
 * Smoke test da configuracao de E2E (tarefa 1.4).
 *
 * Escopo deliberadamente minimo: provar que os quatro perfis declarados em
 * `playwright.config.ts` — movel 360x640, desktop 1280x720, movimento reduzido
 * emulado e JavaScript desabilitado — conseguem carregar as duas rotas de
 * idioma sobre o build de producao.
 *
 * As verificacoes de conteudo sao das tarefas seguintes: auditoria de
 * acessibilidade com axe-core (13.1), percurso por teclado (13.2), ausencia de
 * movimento sob `prefers-reduced-motion` (13.3) e conteudo completo sem
 * JavaScript (13.4). Nao antecipe nada disso aqui.
 */

for (const locale of LOCALES) {
  test(`a rota /${locale} responde e entrega o heroi no HTML`, async ({
    page,
  }) => {
    const response = await page.goto(`/${locale}`);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    // Nome vindo de `content/author.ts`, e nao literal: escrever a grafia aqui
    // foi o que deixou o teste fixando "Romulo" sem acento enquanto a pagina
    // renderizava "Rômulo".
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      AUTHOR_NAME,
    );
  });
}
