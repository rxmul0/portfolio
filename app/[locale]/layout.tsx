import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { A11yProvider } from '@/components/A11yProvider';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { LOCALES, isLocale, type Locale } from '@/lib/i18n';
import '@/styles/globals.css';

/**
 * Layout raiz por idioma.
 *
 * Este e o unico layout que emite `<html>` e `<body>`: o segmento `[locale]` e a
 * raiz de rota do Site, de modo que o atributo `lang` sempre corresponde ao
 * idioma da rota (requisito 1.11). O `hreflang` autorreferente e reciproco entra
 * na tarefa 5.1.
 *
 * Nenhum modulo de WebGL e importado aqui: o canvas compartilhado entra por
 * importacao dinamica na tarefa 9.1.
 */

/** Fecha o conjunto de rotas: qualquer idioma fora da lista resulta em 404. */
export const dynamicParams = false;

/** Gera exatamente uma rota estatica por idioma (requisitos 1.1, 2.3, 7.1). */
export function generateStaticParams(): Array<{ locale: Locale }> {
  return LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Romulo Rodrigues',
  description:
    'Desenvolvedor fullstack e arquiteto de solucoes AWS atuando na Alest Consultoria.',
};

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body>
        {/*
         * Os providers sao componentes de cliente, mas nao envolvem o conteudo em
         * nada que dependa de JavaScript: eles renderizam apenas `children`. Sem
         * JavaScript, o HTML entregue e identico (requisito 1.9).
         */}
        <A11yProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </A11yProvider>
      </body>
    </html>
  );
}
