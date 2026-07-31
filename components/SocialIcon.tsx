/**
 * Icones de rede, em SVG inline.
 *
 * ## Por que inline e nao arquivo, fonte de icone ou pacote
 *
 * Sao quatro glifos de poucos bytes cada. Um arquivo por icone custaria quatro
 * requisicoes; uma fonte de icone custaria um download inteiro e quebraria em
 * `forced-colors`; um pacote de icones traria centenas de exportacoes para usar
 * quatro. Inline, eles saem no HTML da primeira resposta e herdam
 * `currentColor`, entao acompanham a cor do botao no hover sem CSS extra.
 *
 * ## Acessibilidade
 *
 * Todo icone e decorativo: quem chama sempre acompanha de rotulo textual visivel
 * ou de `aria-label` no link. Por isso `aria-hidden` e `focusable="false"` — o
 * segundo existe porque o Internet Explorer e versoes antigas do Edge colocam SVG
 * na ordem de tabulacao sem ele.
 *
 * Os desenhos sao formas geometricas simples derivadas da silhueta publica de
 * cada marca, nao os arquivos de logotipo oficiais: o objetivo e reconhecimento
 * imediato sem redistribuir ativo de marca.
 */

import type { ReactElement, SVGProps } from 'react';

/** Identificadores aceitos; casam com `SocialLink.id` em `content/author.ts`. */
export type SocialIconName = 'github' | 'linkedin' | 'whatsapp' | 'email';

const BASE_PROPS: SVGProps<SVGSVGElement> = {
  'aria-hidden': true,
  focusable: 'false',
  height: 20,
  viewBox: '0 0 24 24',
  width: 20,
};

function GitHubGlyph() {
  return (
    <svg {...BASE_PROPS} fill="currentColor">
      <path d="M12 .5C5.73.5.99 5.24.99 11.52c0 4.86 3.15 8.98 7.52 10.43.55.1.75-.24.75-.53v-1.9c-3.06.67-3.71-1.3-3.71-1.3-.5-1.28-1.22-1.62-1.22-1.62-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.69 2.57 1.2 3.2.92.1-.71.38-1.2.7-1.48-2.44-.28-5.01-1.22-5.01-5.45 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .92-.3 3.01 1.13a10.4 10.4 0 0 1 5.48 0c2.09-1.43 3.01-1.13 3.01-1.13.6 1.52.22 2.64.11 2.92.7.77 1.13 1.76 1.13 2.96 0 4.24-2.58 5.17-5.03 5.44.4.34.75 1.02.75 2.06v3.05c0 .3.2.64.76.53 4.36-1.46 7.5-5.57 7.5-10.43C23.01 5.24 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg {...BASE_PROPS} fill="currentColor">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.55V9h3.57v11.45ZM22.22 0H1.77C.8 0 0 .78 0 1.75v20.5C0 23.22.8 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.75V1.75C24 .78 23.2 0 22.22 0Z" />
    </svg>
  );
}

function WhatsAppGlyph() {
  return (
    <svg {...BASE_PROPS} fill="currentColor">
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.83c0 1.9.53 3.68 1.46 5.2L2 22l5.12-1.6a9.84 9.84 0 0 0 4.92 1.31h.01c5.43 0 9.83-4.4 9.83-9.83C21.88 6.4 17.47 2 12.04 2Zm5.78 14.03c-.24.68-1.4 1.3-1.93 1.35-.53.06-1.03.26-3.51-.73-2.99-1.2-4.87-4.3-5.02-4.5-.14-.2-1.18-1.6-1.18-3.06 0-1.45.75-2.16 1.02-2.46.27-.3.58-.37.78-.37h.56c.18 0 .42-.07.65.5.24.6.8 2.05.87 2.2.07.14.12.31.02.5-.1.2-.15.32-.3.5l-.44.52c-.14.15-.3.31-.13.6.17.3.75 1.25 1.61 2.02 1.11.99 2.04 1.3 2.33 1.45.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.2-.3.4-.24.66-.15.27.1 1.71.81 2 .96.3.15.5.22.57.35.07.13.07.76-.17 1.44Z" />
    </svg>
  );
}

function EmailGlyph() {
  return (
    <svg
      {...BASE_PROPS}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
    >
      <rect height="15" rx="2.5" width="20" x="2" y="4.5" />
      <path d="m3 6.5 8.32 6.05a1.2 1.2 0 0 0 1.36 0L21 6.5" />
    </svg>
  );
}

const GLYPHS: Readonly<Record<SocialIconName, () => ReactElement>> = {
  github: GitHubGlyph,
  linkedin: LinkedInGlyph,
  whatsapp: WhatsAppGlyph,
  email: EmailGlyph,
};

/** Verifica se um identificador arbitrario tem icone. */
export function hasSocialIcon(name: string): name is SocialIconName {
  return name in GLYPHS;
}

export function SocialIcon({ name }: { readonly name: SocialIconName }) {
  const Glyph = GLYPHS[name];
  return <Glyph />;
}
