/**
 * Listas autorizadas dos dados do Site (tarefa 2.3).
 *
 * Duas listas fechadas, consumidas pelo Validador_de_Conteudo (tarefa 3):
 *
 * 1. **Citacao autorizada de clientes** (requisito 4.6): o campo `client` de todo
 *    Projeto_Comentado e de toda Mencao_Curta precisa constar aqui. A
 *    autorizacao e do autor do portfolio (DA-12) e cobre **a citacao do nome e
 *    nada alem** — dado interno de ambiente continua proibido e verificado no
 *    build (requisito 8).
 * 2. **Dominios publicos autorizados** (requisito 8.4): allowlist que separa URL
 *    publica legitima de endpoint de ambiente de cliente. Somente dominios que o
 *    portfolio realmente referencia entram aqui; nenhum dominio de cliente.
 *
 * Alterar qualquer uma das listas e decisao editorial, nao ajuste tecnico: uma
 * entrada nova precisa de autorizacao explicita antes de ser publicada.
 */

/**
 * Clientes cuja citacao nominal esta autorizada.
 *
 * Nome proprio: renderizado identico caractere a caractere nas rotas pt-BR e en,
 * sem traducao e sem adaptacao (requisito 4.7). Por isso e lista de string unica,
 * e nao `LocalizedText`.
 */
export const AUTHORIZED_CLIENTS = [
  'GOL Linhas Aéreas',
  'Inspirali',
  'Housi',
  'Alright',
  'CCM Group',
  'Gut Agency',
] as const;

export type AuthorizedClient = (typeof AUTHORIZED_CLIENTS)[number];

/**
 * Dominios publicos que o Site pode referenciar.
 *
 * Registrados sem esquema, sem `www.` e sem caminho: a verificacao compara o
 * componente de host da URL encontrada, aceitando subdominio (requisito 8.4).
 *
 * - `linkedin.com`: perfil profissional do autor.
 * - `github.com`: codigo publico do autor e deste portfolio.
 * - `credly.com`: verificacao publica das certificacoes AWS.
 * - `vercel.app`: dominio do proprio portfolio, que e hospedado na Vercel
 *   (DA-07). Quando um dominio proprio for apontado para o deploy, ele entra
 *   nesta lista ao lado deste — a lista e allowlist, nao dominio unico.
 * - `w3.org`: referencia normativa dos criterios WCAG citados na secao de
 *   acessibilidade.
 * - `nodejs.org`: referencia do runtime declarado na secao de stack.
 */
export const AUTHORIZED_PUBLIC_DOMAINS = [
  'linkedin.com',
  'github.com',
  'credly.com',
  'vercel.app',
  'w3.org',
  'nodejs.org',
] as const;

export type AuthorizedPublicDomain = (typeof AUTHORIZED_PUBLIC_DOMAINS)[number];

/** Verifica se um valor de campo `client` consta da lista de citacao autorizada (4.6). */
export function isAuthorizedClient(client: string): client is AuthorizedClient {
  return (AUTHORIZED_CLIENTS as readonly string[]).includes(client.trim());
}

/**
 * Verifica se o host de uma URL encontrada em campo publicado esta autorizado (8.4).
 *
 * Aceita o dominio exato e qualquer subdominio dele. Porta, caixa e ponto final
 * de FQDN sao normalizados antes da comparacao; host vazio nunca e autorizado.
 */
export function isAuthorizedPublicHost(host: string): boolean {
  const normalized = host.trim().toLowerCase().replace(/\.$/, '').split(':')[0] ?? '';

  if (normalized.length === 0) {
    return false;
  }

  return AUTHORIZED_PUBLIC_DOMAINS.some(
    (domain) => normalized === domain || normalized.endsWith(`.${domain}`),
  );
}
