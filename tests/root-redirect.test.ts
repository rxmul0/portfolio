import { describe, expect, it } from 'vitest';

import nextConfig from '../next.config.mjs';
import { DEFAULT_LOCALE, LOCALES } from '../lib/i18n';

/**
 * O redirecionamento da raiz vive em `next.config.mjs`, que nao pode importar de
 * `lib/i18n.ts`. Esta suite existe para que a duplicacao do idioma padrao nao se
 * desalinhe em silencio: se alguem trocar `DEFAULT_LOCALE` e esquecer o arquivo
 * de configuracao, o teste falha em vez de o visitante cair numa rota inexistente.
 */
describe('redirecionamento da raiz', () => {
  it('declara exatamente um redirecionamento, de / para o idioma padrao', async () => {
    expect(typeof nextConfig.redirects).toBe('function');

    const redirects = await nextConfig.redirects!();

    expect(redirects).toHaveLength(1);
    expect(redirects[0]).toMatchObject({
      source: '/',
      destination: `/${DEFAULT_LOCALE}`,
    });
  });

  it('aponta para um idioma suportado', async () => {
    const redirects = await nextConfig.redirects!();
    const destination = redirects[0]?.destination ?? '';

    expect(LOCALES.map((locale) => `/${locale}`)).toContain(destination);
  });

  it('usa redirecionamento temporario, para nao fixar o idioma no cache do navegador', async () => {
    const redirects = await nextConfig.redirects!();

    expect(redirects[0]?.permanent).toBe(false);
  });
});
