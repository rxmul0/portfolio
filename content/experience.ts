/**
 * Trajetoria profissional.
 *
 * ## Fonte do texto
 *
 * As descricoes abaixo sao as **do perfil do LinkedIn do autor**, transcritas sem
 * reescrita. Isso e deliberado: o perfil e o registro que ele controla e que um
 * recrutador vai comparar com o portfolio. Divergencia entre os dois — ainda que
 * so de enfase — levanta a pergunta de qual dos dois esta certo, e essa e a pior
 * pergunta que um portfolio pode provocar.
 *
 * A versao em ingles e traducao fiel do mesmo texto, nao uma segunda redacao.
 *
 * ## Duas correcoes de dado
 *
 * A primeira versao deste arquivo tinha dois valores que eu havia presumido:
 *
 * - `arrangement` estava como "Hibrido". O perfil diz **"No local"**. Presencial.
 * - o cargo estava abreviado como "Jr."; o titulo real e "Desenvolvedor Fullstack
 *   Junior", escrito por extenso.
 *
 * Nenhum dos dois foi informado por ele na epoca — eram invencao minha. Ficam
 * registrados aqui como aviso: campo de perfil profissional nao se estima.
 *
 * Datas em `AAAA-MM` para ordenacao e formatacao previsiveis. `present` distingue
 * cargo atual de data futura inventada.
 */

import type { LocalizedText, ProjectPeriod } from '@/lib/types';

export interface ExperienceEntry {
  readonly id: string;
  readonly role: LocalizedText;
  readonly company: string;
  readonly location: LocalizedText;
  /** Modalidade de trabalho, como consta no perfil. */
  readonly arrangement: LocalizedText;
  /** Vinculo: tempo integral, estagio. */
  readonly employmentType: LocalizedText;
  readonly period: ProjectPeriod;
  /** Descricao do cargo, transcrita do perfil profissional. */
  readonly description: LocalizedText;
}

const COMPANY = 'Alest Consultoria';

const LOCATION: LocalizedText = {
  'pt-BR': 'São Paulo, Brasil',
  en: 'São Paulo, Brazil',
};

const ON_SITE: LocalizedText = {
  'pt-BR': 'No local',
  en: 'On-site',
};

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    id: 'alest-jr',
    role: {
      'pt-BR': 'Desenvolvedor Fullstack Junior',
      en: 'Junior Fullstack Developer',
    },
    company: COMPANY,
    location: LOCATION,
    arrangement: ON_SITE,
    employmentType: { 'pt-BR': 'Tempo integral', en: 'Full-time' },
    period: { start: '2026-01', end: 'present' },
    description: {
      'pt-BR':
        'Desenvolvimento de aplicações web utilizando Angular, React.js e TypeScript, criando interfaces modernas, responsivas e performáticas. Construção e integração de APIs RESTful, com foco em escalabilidade, organização de código e boas práticas de desenvolvimento. Utilização de serviços AWS para deploy, hospedagem e infraestrutura em nuvem.',
      en: 'Web application development with Angular, React.js and TypeScript, building modern, responsive and performant interfaces. Building and integrating RESTful APIs with a focus on scalability, code organisation and development best practices. Use of AWS services for deployment, hosting and cloud infrastructure.',
    },
  },
  {
    id: 'alest-intern',
    role: {
      'pt-BR': 'Estagiário de desenvolvimento',
      en: 'Software Development Intern',
    },
    company: COMPANY,
    location: LOCATION,
    arrangement: ON_SITE,
    employmentType: { 'pt-BR': 'Estágio', en: 'Internship' },
    period: { start: '2025-08', end: '2026-01' },
    description: {
      'pt-BR':
        'Typescript e Python, desenvolvimento de integrações e produtos, especialmente para plataformas de parceiros. Google Cloud Platform (GCP), uso de bancos de dados SQL e NoSQL. Além disso desenvolvimento low-code para otimizar processos.',
      en: 'TypeScript and Python, building integrations and products, particularly for partner platforms. Google Cloud Platform (GCP), working with SQL and NoSQL databases. Also low-code development to streamline processes.',
    },
  },
] as const;
