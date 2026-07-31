import { expect, test } from '@playwright/test';

import { DEFAULT_LOCALE, LOCALES } from '../../lib/i18n';

/**
 * Contrato de roteamento do Site.
 *
 * Existe por causa de uma regressao real: sem o redirecionamento da raiz, uma
 * requisicao a `/` nao resolvia para nenhuma rota e o servidor de producao
 * respondia com `NoFallbackError` em vez de algo util. Como a checagem de
 * prontidao do proprio Playwright batia na raiz, a suite de E2E inteira ficava
 * impedida de rodar — a falha se disfarcava de problema de configuracao de
 * teste.
 *
 * Os casos abaixo fixam as tres respostas que importam: raiz redireciona,
 * idioma valido responde, idioma invalido devolve 404 em vez de erro interno.
 *
 * Roda apenas num perfil: e contrato de servidor, nao de viewport, e repetir em
 * quatro perfis so gastaria tempo de pipeline.
 */

test.describe('contrato de roteamento', () => {
  test.skip(
    ({ javaScriptEnabled }) => javaScriptEnabled === false,
    'contrato de servidor, independente de JavaScript',
  );

  test('a raiz redireciona para o idioma padrao', async ({ page }) => {
    const response = await page.goto('/', { waitUntil: 'commit' });

    // O status final e 200 apos seguir o redirecionamento; o que importa e o
    // destino, porque e nele que o visitante que digitou o dominio termina.
    expect(response?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(`/${DEFAULT_LOCALE}`);
    await expect(page.locator('html')).toHaveAttribute('lang', DEFAULT_LOCALE);
  });

  test('a raiz usa redirecionamento temporario', async ({ request }) => {
    const response = await request.get('/', { maxRedirects: 0 });

    // 307 e nao 301: a escolha do idioma padrao ainda pode mudar e um
    // redirecionamento permanente ficaria preso no cache do navegador.
    expect(response.status()).toBe(307);
    expect(response.headers()['location']).toContain(`/${DEFAULT_LOCALE}`);
  });

  /**
   * Variantes de caixa (`/PT-BR`) ficam fora de proposito.
   *
   * O resultado depende da plataforma: o sistema de arquivos do Windows e
   * case-insensitive e casa o caminho com o HTML pre-renderizado de `pt-BR`,
   * devolvendo 200; em Linux, onde o site e publicado, o mesmo caminho devolve
   * 404. Afirmar qualquer um dos dois transformaria o teste num detector de
   * sistema operacional em vez de um contrato do Site.
   *
   * Os caminhos abaixo sao inequivocos em qualquer plataforma.
   */
  for (const path of ['/xx', '/fr-FR', '/pt']) {
    test(`o caminho ${path} responde 404, nao erro interno`, async ({
      request,
    }) => {
      const response = await request.get(path);

      expect(response.status()).toBe(404);
      expect(response.status()).not.toBe(500);
    });
  }

  for (const locale of LOCALES) {
    test(`o idioma ${locale} responde 200 sem redirecionamento`, async ({
      request,
    }) => {
      const response = await request.get(`/${locale}`, { maxRedirects: 0 });

      expect(response.status()).toBe(200);
    });
  }
});
