/**
 * Certificacoes.
 *
 * E a secao com o material visual mais forte do portfolio e o diferencial mais
 * concreto: tres AWS, sendo uma Professional e uma Specialty, conquistadas no
 * periodo de estagio. Por isso ela ganha animacao propria em vez de virar lista.
 *
 * ## Sobre os selos
 *
 * A primeira versao desenhava um emblema em CSS para evitar a questao de uso de
 * marca. Na pratica o desenho nao se sustenta: o visitante reconhece o selo
 * oficial da AWS de imediato e nao reconhece um circulo azul com "SAP" dentro. O
 * selo emitido pelo Credly e o artefato que carrega a credibilidade, entao ele e
 * o que aparece.
 *
 * Os arquivos em `public/badges/` sao os PNG baixados do proprio perfil do autor
 * no Credly — imagem de credencial emitida a ele, exibida por ele. O
 * `sf-agentforce.png` foi reamostrado de 1893px para 400px porque nenhum lugar da
 * pagina exibe o selo acima de 176px e os 213 KB originais nao pagavam nada.
 *
 * ## Datas
 *
 * `year` vem dos metadados Open Badges embutidos no proprio PNG (campo
 * `validFrom`), nao de memoria. `credentialId` e o identificador Credly, tambem
 * lido dos metadados; `credlyUrl` e derivado dele pela convencao publica de URL
 * do Credly e **precisa de conferencia por clique**: se o emblema nao estiver
 * marcado como publico no perfil, a pagina responde 404.
 */

import type { LocalizedText } from '@/lib/types';

/** Familia da certificacao; define a cor do emblema e o agrupamento visual. */
export type CertificationVendor = 'aws' | 'salesforce';

/**
 * Nivel, na nomenclatura de cada fornecedor.
 *
 * Serve a ordenacao: Professional e Specialty vem antes de Associate, porque e a
 * ordem em que pesam para quem le.
 */
export type CertificationLevel =
  | 'professional'
  | 'specialty'
  | 'associate'
  | 'specialist';

export interface Certification {
  readonly id: string;
  readonly vendor: CertificationVendor;
  readonly level: CertificationLevel;
  /** Nome oficial, identico nos dois idiomas: e nome proprio de produto. */
  readonly name: string;
  /** Sigla curta, usada em rotulo compacto. Ate 4 caracteres. */
  readonly abbreviation: string;
  /** O que a certificacao demonstra, em uma frase. */
  readonly summary: LocalizedText;
  /** Ano de emissao, lido do campo `validFrom` do badge. */
  readonly year: number;
  /** Caminho do selo oficial servido de `public/`. */
  readonly badgeImage: string;
  /** Identificador Credly da credencial, extraido dos metadados do PNG. */
  readonly credentialId?: string;
  /** Verificacao publica. Ausente quando nao ha identificador conhecido. */
  readonly credlyUrl?: string;
}

/**
 * Pagina publica de um emblema Credly.
 *
 * Fica em funcao, e nao repetida quatro vezes, para que a convencao de URL exista
 * num lugar so — se o Credly mudar o formato, muda aqui.
 */
function credlyPublicUrl(credentialId: string): string {
  return `https://www.credly.com/badges/${credentialId}/public_url`;
}

/**
 * Peso de ordenacao por nivel. Professional primeiro: e a mais dificil das que
 * ele tem e a que abre mais porta em processo seletivo.
 */
const LEVEL_WEIGHT: Readonly<Record<CertificationLevel, number>> = {
  professional: 0,
  specialty: 1,
  associate: 2,
  specialist: 3,
};

const ENTRIES: readonly Certification[] = [
  {
    id: 'aws-sap',
    vendor: 'aws',
    level: 'professional',
    name: 'AWS Certified Solutions Architect – Professional',
    abbreviation: 'SAP',
    summary: {
      'pt-BR':
        'Desenho de arquitetura em nuvem de alta escala, com governança e trade-off de custo explícito.',
      en: 'Designing large-scale cloud architecture with governance and explicit cost trade-offs.',
    },
    year: 2026,
    badgeImage: '/badges/aws-sap.png',
    credentialId: '80d6e8d8-eba9-4d20-aa83-72f2b44d38c8',
    credlyUrl: credlyPublicUrl('80d6e8d8-eba9-4d20-aa83-72f2b44d38c8'),
  },
  {
    id: 'aws-mls',
    vendor: 'aws',
    level: 'specialty',
    name: 'AWS Certified Machine Learning – Specialty',
    abbreviation: 'MLS',
    summary: {
      'pt-BR':
        'Modelagem, treino e operação de soluções de aprendizado de máquina em produção.',
      en: 'Modelling, training and operating machine learning solutions in production.',
    },
    year: 2026,
    badgeImage: '/badges/aws-mls.png',
    credentialId: 'df6d544b-ab31-4b80-a07a-dd89bb74b364',
    credlyUrl: credlyPublicUrl('df6d544b-ab31-4b80-a07a-dd89bb74b364'),
  },
  {
    id: 'aws-saa',
    vendor: 'aws',
    level: 'associate',
    name: 'AWS Certified Solutions Architect – Associate',
    abbreviation: 'SAA',
    summary: {
      'pt-BR':
        'Infraestrutura resiliente e segura na AWS, do dimensionamento ao controle de acesso.',
      en: 'Resilient, secure AWS infrastructure, from sizing to access control.',
    },
    // Estava 2025 por estimativa; o metadado do badge diz 2026-01-23.
    year: 2026,
    badgeImage: '/badges/aws-saa.png',
    credentialId: 'b33d91a5-84ed-47ea-98f4-5a29c68f4cf9',
    credlyUrl: credlyPublicUrl('b33d91a5-84ed-47ea-98f4-5a29c68f4cf9'),
  },
  {
    id: 'sf-agentforce',
    vendor: 'salesforce',
    level: 'specialist',
    name: 'Salesforce Certified Agentforce Specialist',
    abbreviation: 'AGF',
    summary: {
      'pt-BR':
        'Configuração e implantação de agentes autônomos no ecossistema Salesforce.',
      en: 'Configuring and deploying autonomous agents in the Salesforce ecosystem.',
    },
    year: 2025,
    badgeImage: '/badges/sf-agentforce.png',
    // Sem identificador: o PNG deste emblema nao trouxe metadado Open Badges.
    // Renderiza sem link de verificacao em vez de apontar para uma URL adivinhada.
  },
];

/** Certificacoes ordenadas por peso de nivel e, em empate, por ano decrescente. */
export const CERTIFICATIONS: readonly Certification[] = [...ENTRIES].sort(
  (a, b) =>
    LEVEL_WEIGHT[a.level] - LEVEL_WEIGHT[b.level] || b.year - a.year,
);

export const AWS_CERTIFICATION_COUNT = CERTIFICATIONS.filter(
  (certification) => certification.vendor === 'aws',
).length;
