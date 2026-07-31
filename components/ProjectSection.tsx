/**
 * Bloco de um Projeto_Comentado.
 *
 * A ordem do documento e o contrato central deste componente e segue os
 * requisitos 2.5, 2.6 e 3.1:
 *
 *   contador -> Atribuicao -> titulo -> papel -> metrica de manchete
 *   -> contribuicao individual -> topologia -> metadados
 *
 * A Atribuicao vem antes do titulo de proposito. Quem le de cima para baixo
 * descobre de quem era o projeto e quem entregou **antes** de ler a promessa do
 * titulo. Inverter essa ordem e o que faz trabalho de consultoria parecer
 * trabalho proprio (DA-09).
 *
 * Nao existe rota de detalhe: tudo que o bloco tem para dizer esta visivel sem
 * clique e sem expansao (DA-11, requisito 2.2).
 */

import type { Locale } from '@/lib/i18n';
import type { NodeKind, Palette, ProjectEntry, Topology } from '@/lib/types';

import { Attribution } from './Attribution';
import { ContributionMetricView } from './ContributionMetricView';
import { TopologyMirror } from './TopologyMirror';

/** Subconjunto do dicionario que o bloco consome. */
interface ProjectSectionLabels {
  readonly attribution: {
    readonly deliveredVia: string;
    readonly roleLabel: string;
    readonly contributionListLabel: string;
  };
  readonly metric: {
    readonly pendingMarker: string;
    readonly pendingNote: string;
    readonly pendingAccessibleLabel: string;
    readonly supportingLabel: string;
  };
  readonly meta: {
    readonly periodLabel: string;
    readonly periodPresent: string;
    readonly periodSeparator: string;
    readonly sectorLabel: string;
    readonly stackLabel: string;
  };
  readonly topology: {
    readonly mirrorLabel: string;
    readonly mirrorTitle: string;
    readonly diagramNote: string;
    readonly connectsTo: string;
    readonly noConnections: string;
    readonly nodeKinds: Readonly<Record<NodeKind, string>>;
    readonly protocols: Readonly<
      Record<
        'https' | 'soap' | 'rest' | 'grpc' | 'sqs' | 'sns' | 'jdbc' | 'internal',
        string
      >
    >;
  };
}

interface ProjectSectionProps {
  readonly project: ProjectEntry;
  readonly topology: Topology;
  readonly total: number;
  readonly locale: Locale;
  readonly labels: ProjectSectionLabels;
  readonly palette: Palette;
}

/** Formata `AAAA-MM` para leitura, mantendo `present` como texto localizado. */
function formatPeriod(
  period: ProjectEntry['period'],
  presentLabel: string,
  separator: string,
): string {
  const end = period.end === 'present' ? presentLabel : period.end;
  return `${period.start} ${separator} ${end}`;
}

export function ProjectSection({
  project,
  topology,
  total,
  locale,
  labels,
  palette,
}: ProjectSectionProps) {
  const titleId = `${project.id}-title`;
  const mirrorTitleId = `${project.id}-topology`;

  // Dois digitos por posicao, com zero a esquerda para 1 a 9 (requisito 6.3).
  const counter = `${String(project.order).padStart(2, '0')} / ${String(
    total,
  ).padStart(2, '0')}`;

  return (
    <article className="project" aria-labelledby={titleId}>
      <p className="project-counter">{counter}</p>

      {/*
       * O papel entrou na linha de Atribuicao. Antes era um paragrafo proprio
       * abaixo do titulo, o que separava em dois pontos do bloco a mesma
       * informacao: quem contratou, quem entregou e o que ele fez ali.
       */}
      <Attribution
        client={project.client}
        deliveredBy={project.deliveredBy}
        deliveredViaLabel={labels.attribution.deliveredVia}
        role={project.role[locale]}
      />

      <h3 className="project-title" id={titleId}>
        {project.title[locale]}
      </h3>

      <ContributionMetricView
        metric={project.contributionMetric}
        locale={locale}
        labels={labels.metric}
        headline
      />

      <p className="prose" style={{ marginTop: 'var(--space-m)' }}>
        {project.summary[locale]}
      </p>

      <h4 className="visually-hidden">
        {labels.attribution.contributionListLabel}
      </h4>
      <ul className="contribution">
        {project.myContribution.map((item, index) => (
          // O indice basta como chave: a lista e estatica, vem de arquivo de
          // conteudo e nunca e reordenada em runtime.
          <li key={`${project.id}-contribution-${index}`}>{item[locale]}</li>
        ))}
      </ul>

      {project.supportingMetrics.length > 0 && (
        <>
          <h4 className="visually-hidden">{labels.metric.supportingLabel}</h4>
          <div className="metric-support">
            {project.supportingMetrics.map((metric, index) => (
              <ContributionMetricView
                key={`${project.id}-support-${index}`}
                metric={metric}
                locale={locale}
                labels={labels.metric}
              />
            ))}
          </div>
        </>
      )}

      <h4 className="visually-hidden" id={mirrorTitleId}>
        {labels.topology.mirrorTitle}
      </h4>
      <TopologyMirror
        topology={topology}
        locale={locale}
        labels={labels.topology}
        nodeColors={palette.nodeByKind}
        labelledBy={mirrorTitleId}
      />

      <dl className="meta">
        <div>
          <dt>{labels.meta.sectorLabel}</dt>
          <dd>{project.sector[locale]}</dd>
        </div>
        <div>
          <dt>{labels.meta.periodLabel}</dt>
          <dd>
            {formatPeriod(
              project.period,
              labels.meta.periodPresent,
              labels.meta.periodSeparator,
            )}
          </dd>
        </div>
        <div>
          <dt>{labels.meta.stackLabel}</dt>
          <dd>{project.stack.join(' · ')}</dd>
        </div>
      </dl>
    </article>
  );
}
