// Telemetria desabilitada tambem por variavel de ambiente, para que nenhum
// ambiente de CI reative a coleta (tarefa 1.2).
process.env.NEXT_TELEMETRY_DISABLED = '1';

/**
 * Idioma padrao usado no redirecionamento da raiz.
 *
 * Duplicado aqui porque `next.config.mjs` nao pode importar de `lib/i18n.ts`
 * (TypeScript nao e transpilado para o arquivo de configuracao). O teste
 * `tests/root-redirect.test.ts` falha se este valor divergir de
 * `DEFAULT_LOCALE`, de modo que a duplicacao nao pode se desalinhar em silencio.
 */
const DEFAULT_LOCALE = 'pt-BR';

/**
 * Configuracao de output: paginas estaticas com uma unica rota dinamica.
 *
 * Todas as paginas de conteudo sao geradas em build time por
 * `generateStaticParams` com `dynamicParams = false`.
 *
 * A excecao e `app/api/contact/route.ts`, que precisa de runtime. Ela existe por
 * um motivo de seguranca, nao de conveniencia: a URL do webhook do Discord e a
 * propria credencial, e chamar o webhook do navegador colocaria essa URL no pacote
 * JavaScript, ao alcance de qualquer visitante. Com a rota no meio, o segredo fica
 * em variavel de ambiente do servidor.
 *
 * Consequencia para o deploy: a saida deixa de ser publicavel em CDN com
 * armazenamento de objeto puro (o que o requisito 21.7 previa) e passa a exigir uma
 * plataforma com funcoes — Vercel, que ja e o destino planejado. Remover o
 * formulario de contato devolveria a portabilidade total.
 * `images.unoptimized` mantem a saida portavel para CDN + object storage sem
 * alteracao de codigo da aplicacao (requisito 21.7); a otimizacao de imagem sob
 * demanda exigiria um servidor Next em runtime.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
  /**
   * Raiz redirecionando para o idioma padrao.
   *
   * Sem isso, `/` nao resolve para nenhuma rota: o segmento `[locale]` e a raiz
   * de rota do Site e `dynamicParams = false` fecha o conjunto, entao uma
   * requisicao a `/` termina em `NoFallbackError` em vez de uma resposta util.
   * Ninguem digita o caminho com idioma; o redirecionamento e o caminho de
   * entrada real do visitante.
   *
   * `permanent: false` (307) de proposito: a escolha do idioma padrao ainda pode
   * mudar, e um 301 ficaria em cache no navegador do visitante.
   */
  async redirects() {
    return [
      {
        source: '/',
        destination: `/${DEFAULT_LOCALE}`,
        permanent: false,
      },
    ];
  },
  eslint: {
    // O lint roda como etapa propria do pipeline (`npm run lint`).
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
