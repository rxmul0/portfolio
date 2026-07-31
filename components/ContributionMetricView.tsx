/**
 * Metrica_de_Contribuicao renderizada (requisitos 5.1 a 5.4).
 *
 * A regra que este componente existe para garantir: **nunca sair vazio**. No
 * estado `resolved` mostra valor e rotulo; no estado `pending` mostra o rotulo
 * acompanhado de marcacao textual explicita de pendencia. Nao existe terceiro
 * caminho, porque `ContributionMetric` e uniao discriminada e o compilador cobra
 * os dois casos.
 *
 * Por que a pendencia e visivel em vez de o bloco ser omitido: um portfolio que
 * esconde a metrica ate ter o numero acaba nunca tendo a metrica. Deixar
 * "a informar" na tela e um lembrete honesto para o autor e nao engana o leitor.
 *
 * O tamanho da manchete vive no CSS (`.metric-headline`), nao aqui, para que o
 * criterio de "maior fonte do bloco, piso de 1,5x o corpo" seja verificavel num
 * lugar so (requisito 2.5).
 */

import type { ContributionMetric } from '@/lib/types';
import type { Locale } from '@/lib/i18n';

interface MetricLabels {
  readonly pendingMarker: string;
  readonly pendingNote: string;
  readonly pendingAccessibleLabel: string;
}

interface ContributionMetricViewProps {
  readonly metric: ContributionMetric;
  readonly locale: Locale;
  readonly labels: MetricLabels;
  /** `true` no bloco de manchete; `false` nas metricas de apoio. */
  readonly headline?: boolean;
}

export function ContributionMetricView({
  metric,
  locale,
  labels,
  headline = false,
}: ContributionMetricViewProps) {
  const className = headline ? 'metric-headline' : 'metric-support-item';

  if (metric.kind === 'resolved') {
    return (
      <p className={className}>
        <span className="metric-value">{metric.value}</span>
        <span className="metric-headline-label">{metric.label[locale]}</span>
      </p>
    );
  }

  return (
    <p className={`${className} metric-pending`}>
      {/*
       * A marcacao vem antes do rotulo para que leitor de tela anuncie a
       * pendencia junto do numero ausente, e nao depois de o usuario ja ter
       * formado a expectativa de um valor.
       */}
      <span className="metric-pending-marker">{labels.pendingMarker}</span>
      <span className="metric-headline-label">
        {metric.label[locale]}
        <span className="visually-hidden">
          {' — '}
          {labels.pendingAccessibleLabel}
        </span>
      </span>
    </p>
  );
}
