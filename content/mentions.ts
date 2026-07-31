/**
 * As 2 Mencoes_Curtas (tarefa 2.5).
 *
 * Existem para mostrar amplitude de atuacao sem consumir orcamento de cena: uma
 * linha por participacao, sem Topologia e sem View (DA-11, requisito 6.2). O
 * tipo `ShortMention` nao tem campo de topologia, entao a ausencia e estrutural
 * e nao depende de disciplina de quem edita (requisito 6.9).
 *
 * Valem as mesmas regras de escrita dos Projetos_Comentados: atribuicao
 * completa, `contribution` em primeira pessoa do singular com verbo de acao, e
 * nenhum resultado de negocio do cliente.
 *
 * Nao entram na numeracao do acervo: `ShortMention` nao tem `order`, logo nao
 * incrementa o `TT` do contador (requisito 6.6).
 */

import type { ShortMention } from '@/lib/types';

/** Quem entregou; igual ao dos Projetos_Comentados. */
const DELIVERED_BY = 'Alest Consultoria';

export const SHORT_MENTIONS: readonly ShortMention[] = [
  {
    id: 'ccm-group-monday',
    client: 'CCM Group',
    deliveredBy: DELIVERED_BY,
    role: {
      'pt-BR': 'Consultor de implementação',
      en: 'Implementation consultant',
    },
    contribution: {
      'pt-BR':
        'Implementei a gestão de projetos e de portfólio no monday.com para uma agência de eventos.',
      en: 'Implemented project and portfolio management on monday.com for an events agency.',
    },
  },
  {
    id: 'gut-agency',
    client: 'Gut Agency',
    deliveredBy: DELIVERED_BY,
    role: {
      'pt-BR': 'Desenvolvedor',
      en: 'Developer',
    },
    contribution: {
      'pt-BR':
        'Atuei no suporte técnico e nos ajustes de integração solicitados pelo cliente.',
      en: 'Worked on technical support and the integration adjustments requested by the client.',
    },
  },
] as const;

/** Quantidade de mencoes publicadas; fixada em 2 pelo criterio 6.2. */
export const SHORT_MENTION_COUNT = SHORT_MENTIONS.length;
