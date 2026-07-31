import { defineConfig, devices } from '@playwright/test';

/**
 * Configuracao de E2E, acessibilidade e movimento reduzido (tarefa 1.4).
 *
 * Quatro perfis, um por condicao que os requisitos exigem verificar:
 *
 * - `mobile-360x640`: perfil de dispositivo movel intermediario. E o perfil de
 *   referencia obrigatorio das medicoes de orcamento (requisito 14.7) e uma das
 *   duas resolucoes de referencia do site (2.1, 2.9).
 * - `desktop-1280x720`: a outra resolucao de referencia.
 * - `reduced-motion`: `prefers-reduced-motion: reduce` emulado, base da
 *   comparacao de quadros exigida por 16.11 (propriedade P27).
 * - `no-javascript`: JavaScript desabilitado, base da verificacao de que todo o
 *   conteudo textual e a cadeia de atribuicao chegam no HTML da primeira
 *   resposta (1.9, 3.10).
 *
 * A auditoria de acessibilidade de 15.15 roda nos perfis com JavaScript ativo,
 * nas duas rotas de idioma; os testes em si sao as tarefas 13.1 a 13.4. Aqui
 * existe apenas um smoke test que prova que os quatro perfis carregam as rotas.
 *
 * Servidor: o site e SSG, entao o E2E roda sobre o build de producao, nunca
 * sobre `next dev` — medir orcamento em modo de desenvolvimento nao teria
 * sentido. Defina `E2E_BASE_URL` para apontar para um servidor ja de pe (ou
 * para uma URL de preview) e o Playwright nao sobe servidor nenhum.
 */

const port = Number(process.env['E2E_PORT'] ?? 3100);
const externalBaseURL = process.env['E2E_BASE_URL'];
const baseURL = externalBaseURL ?? `http://127.0.0.1:${port}`;
const isCI = Boolean(process.env['CI']);

/**
 * URL da checagem de prontidao do servidor.
 *
 * Aponta para uma rota de conteudo real, nao para a raiz: a raiz apenas
 * redireciona para o idioma padrao, e usar um redirecionamento como sinal de
 * "servidor pronto" confunde a causa quando algo quebra na geracao das paginas.
 */
const readyURL = `${baseURL}/pt-BR`;

/** Resolucao de referencia desktop (requisitos 2.1, 2.9). */
const desktopViewport = { width: 1280, height: 720 } as const;

/** Resolucao de referencia movel intermediaria (requisitos 2.1, 2.9, 14.7). */
const mobileViewport = { width: 360, height: 640 } as const;

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 1 : undefined,
  // Nao interativo: `list` no terminal e HTML gravado sem abrir o navegador,
  // porque o mesmo comando roda no pipeline.
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: './test-results',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    // Locale neutro: o idioma vem da rota, nao do navegador.
    locale: 'en-US',
    timezoneId: 'UTC',
  },
  projects: [
    {
      name: 'mobile-360x640',
      use: {
        ...devices['Desktop Chrome'],
        viewport: mobileViewport,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop-1280x720',
      use: {
        ...devices['Desktop Chrome'],
        viewport: desktopViewport,
      },
    },
    {
      name: 'reduced-motion',
      use: {
        ...devices['Desktop Chrome'],
        viewport: desktopViewport,
        // Em @playwright/test 1.62 `reducedMotion` nao e opcao de topo de
        // `use`: a emulacao entra pelas opcoes de contexto do navegador.
        contextOptions: { reducedMotion: 'reduce' },
      },
    },
    {
      name: 'no-javascript',
      use: {
        ...devices['Desktop Chrome'],
        viewport: desktopViewport,
        javaScriptEnabled: false,
      },
    },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: `npm run build && npm run start -- --port ${port} --hostname 127.0.0.1`,
        url: readyURL,
        reuseExistingServer: !isCI,
        timeout: 300_000,
        stdout: 'pipe',
        stderr: 'pipe',
      },
});
