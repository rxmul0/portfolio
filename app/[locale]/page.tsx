import { notFound } from 'next/navigation';

import { Attribution } from '@/components/Attribution';
import { CertificationBadge } from '@/components/CertificationBadge';
import { ContactForm } from '@/components/ContactForm';
import { ContributionMetricView } from '@/components/ContributionMetricView';
import { HeroCanvas } from '@/components/HeroCanvas';
import { Reveal } from '@/components/Reveal';
import { SkillWeb } from '@/components/SkillWeb';
import { SocialLinkList } from '@/components/SocialLinkList';
import { TopologyMirror } from '@/components/TopologyMirror';
import {
  AUTHOR_LOCATION,
  AUTHOR_NAME,
  AUTHOR_TAGLINE,
  AUTHOR_TITLE,
} from '@/content/author';
import { AWS_CERTIFICATION_COUNT, CERTIFICATIONS } from '@/content/certifications';
import { getDictionary } from '@/content/dictionary';
import { EXPERIENCE } from '@/content/experience';
import { DEFAULT_PALETTE } from '@/content/palette';
import { PROJECTS, PROJECT_COUNT, hasScene } from '@/content/projects';
import { STACK_ITEM_COUNT } from '@/content/stack';
import { TOPOLOGIES } from '@/content/topologies';
import { LOCALES, alternateLocale, isLocale, type Locale } from '@/lib/i18n';
import type { ProjectPeriod } from '@/lib/types';

/**
 * Pagina unica de conteudo por idioma.
 *
 * ## Escopo
 *
 * Portfolio de desenvolvedor, direto: quem sou, o que entreguei, onde trabalhei,
 * com o que trabalho, o que sou certificado, como falar comigo. A animacao e
 * acabamento, nao conteudo.
 *
 * O diagrama 3D aparece em **um** projeto — o de migracao para Kubernetes, onde a
 * arquitetura e a propria historia. Nos outros, o diagrama seria enfeite e a lista
 * de nos do espelho DOM viraria ruido.
 *
 * ## Sem JavaScript
 *
 * Todo o conteudo desta pagina chega no HTML da primeira resposta. Os componentes
 * de animacao aplicam o estado inicial por efeito, nunca na marcacao: sem
 * JavaScript, o visitante ve a pagina completa e parada.
 */

export const dynamicParams = false;

export function generateStaticParams(): Array<{ locale: Locale }> {
  return LOCALES.map((locale) => ({ locale }));
}

interface LocalePageProps {
  params: Promise<{ locale: string }>;
}

/** Formata `AAAA-MM` como `mm/AAAA`, com rotulo localizado para cargo atual. */
function formatPeriod(period: ProjectPeriod, presentLabel: string): string {
  const format = (value: string): string => {
    const [year, month] = value.split('-');
    return `${month}/${year}`;
  };

  const end = period.end === 'present' ? presentLabel : format(period.end);
  return `${format(period.start)} — ${end}`;
}

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const t = getDictionary(locale);
  const other = alternateLocale(locale);
  const isPtBR = locale === 'pt-BR';

  const heading = {
    projects: isPtBR ? 'Projetos' : 'Projects',
    experience: isPtBR ? 'Experiência' : 'Experience',
    stack: 'Stack',
    certifications: isPtBR ? 'Certificações' : 'Certifications',
    contact: isPtBR ? 'Contato' : 'Contact',
    verify: isPtBR ? 'verificar' : 'verify',
    present: isPtBR ? 'atual' : 'present',
    consultancy: isPtBR
      ? 'Projetos de clientes entregues pelo time da Alest Consultoria. Abaixo, o que eu fiz em cada um.'
      : 'Client projects delivered by the Alest Consultoria team. Below, what I did on each.',
    certificationsIntro: isPtBR
      ? `${AWS_CERTIFICATION_COUNT} certificações AWS, incluindo Professional e Specialty, e uma Salesforce.`
      : `${AWS_CERTIFICATION_COUNT} AWS certifications, including Professional and Specialty, plus one Salesforce.`,
    stackIntro: isPtBR
      ? `${STACK_ITEM_COUNT} ferramentas, agrupadas por camada e marcadas pelo nível de domínio. Passe o cursor num nó para ver onde eu usei.`
      : `${STACK_ITEM_COUNT} tools, grouped by layer and marked by depth. Hover a node to see where I used it.`,
  };

  return (
    <>
      <a className="skip-link" href="#conteudo">
        {t.skipToContent}
      </a>

      <header className="wrap topbar">
        <span className="topbar-mark">RR</span>
        <nav className="topbar-nav" aria-label={t.navigation.label}>
          <a href="#projetos">{heading.projects}</a>
          <a href="#experiencia">{heading.experience}</a>
          <a href="#stack">{heading.stack}</a>
          <a href="#certificacoes">{heading.certifications}</a>
          <a href="#contato">{heading.contact}</a>
          <a href={`/${other}`} hrefLang={other} className="topbar-lang">
            {t.actions.languageSwitch}
          </a>
        </nav>
      </header>

      <main id="conteudo">
        {/* ----------------------------------------------------------------- */}
        {/* Herói                                                             */}
        {/* ----------------------------------------------------------------- */}
        <section className="hero" aria-labelledby="heroi-titulo">
          {/* A cena fica atrás do texto e é decorativa. */}
          <div className="hero-canvas">
            <HeroCanvas />
          </div>

          <div className="wrap hero-content">
            <p className="hero-location">{AUTHOR_LOCATION[locale]}</p>

            <h1 className="hero-name" id="heroi-titulo">
              {AUTHOR_NAME}
            </h1>

            <p className="hero-title">{AUTHOR_TITLE[locale]}</p>
            <p className="hero-tagline">{AUTHOR_TAGLINE[locale]}</p>

            <div className="hero-links">
              <SocialLinkList locale={locale} variant="pill" />
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Projetos                                                          */}
        {/* ----------------------------------------------------------------- */}
        <section className="wrap section" id="projetos" aria-labelledby="projetos-titulo">
          <h2 className="section-title" id="projetos-titulo">
            {heading.projects}
          </h2>
          <p className="prose section-intro">{heading.consultancy}</p>

          {PROJECTS.map((project, index) => {
            const titleId = `${project.id}-title`;
            const mirrorId = `${project.id}-topology`;
            const showsScene = hasScene(project.id);

            return (
              <Reveal
                as="article"
                key={project.id}
                className="project"
                index={index}
                groupSize={PROJECT_COUNT}
                totalMs={700}
              >
                <p className="project-counter">
                  {String(project.order).padStart(2, '0')} /{' '}
                  {String(PROJECT_COUNT).padStart(2, '0')}
                </p>

                <Attribution
                  client={project.client}
                  deliveredBy={project.deliveredBy}
                  deliveredViaLabel={t.attribution.deliveredVia}
                  role={project.role[locale]}
                />

                <h3 className="project-title" id={titleId}>
                  {project.title[locale]}
                </h3>

                {/*
                 * A metrica de contribuicao so aparece quando existe numero.
                 * Enquanto esta `pending`, uma manchete no maior tamanho de fonte
                 * do bloco anunciando "pendente" era o elemento mais chamativo da
                 * pagina sem dizer nada — chamava atencao para a ausencia do dado
                 * em vez de para o trabalho. O requisito de marcar pendencia vale
                 * para metrica exibida; nao exibir e a leitura correta aqui.
                 */}
                {project.contributionMetric.kind === 'pending' ? null : (
                  <ContributionMetricView
                    metric={project.contributionMetric}
                    locale={locale}
                    labels={t.metric}
                    headline
                  />
                )}

                <p className="prose project-summary">
                  {project.summary[locale]}
                </p>

                <ul className="contribution">
                  {project.myContribution.map((item, itemIndex) => (
                    <li key={`${project.id}-c-${itemIndex}`}>{item[locale]}</li>
                  ))}
                </ul>

                {showsScene ? (
                  <details className="topology-details">
                    {/*
                     * Recolhido por padrao. A lista de nos e a forma acessivel do
                     * diagrama, nao leitura obrigatoria: deixa-la aberta foi o que
                     * inflou a pagina na versao anterior. Continua alcancavel por
                     * teclado e presente no HTML, entao nada se perde para leitor
                     * de tela.
                     */}
                    <summary id={mirrorId}>{t.topology.mirrorTitle}</summary>
                    <TopologyMirror
                      topology={TOPOLOGIES[project.topology as keyof typeof TOPOLOGIES]}
                      locale={locale}
                      labels={t.topology}
                      nodeColors={DEFAULT_PALETTE.nodeByKind}
                      labelledBy={mirrorId}
                    />
                  </details>
                ) : null}

                <ul className="tags">
                  {project.stack.map((item) => (
                    <li key={`${project.id}-${item}`}>{item}</li>
                  ))}
                </ul>

                <p className="project-period">
                  {formatPeriod(project.period, heading.present)}
                </p>
              </Reveal>
            );
          })}
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Experiência                                                       */}
        {/* ----------------------------------------------------------------- */}
        <section
          className="wrap section"
          id="experiencia"
          aria-labelledby="experiencia-titulo"
        >
          <h2 className="section-title" id="experiencia-titulo">
            {heading.experience}
          </h2>

          <ol className="timeline">
            {EXPERIENCE.map((entry, index) => (
              <Reveal
                as="li"
                key={entry.id}
                className="timeline-item"
                index={index}
                groupSize={EXPERIENCE.length}
                totalMs={500}
              >
                <p className="timeline-period">
                  {formatPeriod(entry.period, heading.present)} ·{' '}
                  {entry.employmentType[locale]}
                </p>
                <h3 className="timeline-role">{entry.role[locale]}</h3>
                <p className="timeline-company">
                  {entry.company} · {entry.location[locale]} ·{' '}
                  {entry.arrangement[locale]}
                </p>
                {/*
                 * Parágrafo corrido, e não lista de tópicos: é a transcrição do
                 * perfil profissional, e reformatar em bullets mudaria a ênfase do
                 * texto que o autor escreveu.
                 */}
                <p className="prose timeline-description">
                  {entry.description[locale]}
                </p>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Stack                                                             */}
        {/* ----------------------------------------------------------------- */}
        <section className="wrap section" id="stack" aria-labelledby="stack-titulo">
          <h2 className="section-title" id="stack-titulo">
            {heading.stack}
          </h2>
          <p className="prose section-intro">{heading.stackIntro}</p>

          <SkillWeb locale={locale} />
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Certificações                                                     */}
        {/* ----------------------------------------------------------------- */}
        <section
          className="wrap section"
          id="certificacoes"
          aria-labelledby="certificacoes-titulo"
        >
          <h2 className="section-title" id="certificacoes-titulo">
            {heading.certifications}
          </h2>
          <p className="prose section-intro">{heading.certificationsIntro}</p>

          <div className="cert-grid">
            {CERTIFICATIONS.map((certification, index) => (
              <Reveal
                key={certification.id}
                index={index}
                groupSize={CERTIFICATIONS.length}
                totalMs={700}
              >
                <CertificationBadge
                  certification={certification}
                  index={index}
                  locale={locale}
                  verifyLabel={heading.verify}
                />
              </Reveal>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Contato                                                           */}
        {/* ----------------------------------------------------------------- */}
        <section className="wrap section" id="contato" aria-labelledby="contato-titulo">
          <h2 className="section-title" id="contato-titulo">
            {heading.contact}
          </h2>
          <p className="prose section-intro">
            {isPtBR
              ? 'Aberto a oportunidades em desenvolvimento fullstack e arquitetura de nuvem.'
              : 'Open to fullstack development and cloud architecture opportunities.'}
          </p>

          <div className="contact-layout">
            <ContactForm locale={locale} />

            <div className="contact-aside">
              <p className="contact-aside-label">
                {isPtBR ? 'ou fale direto' : 'or reach out directly'}
              </p>
              <SocialLinkList locale={locale} variant="card" />
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <p>
          {AUTHOR_NAME} · {AUTHOR_LOCATION[locale]}
        </p>
        <p className="footer-note">{t.a11y.reducedMotionNote}</p>
      </footer>
    </>
  );
}
