/**
 * Registro de todas as Topologias do Site.
 *
 * ---------------------------------------------------------------------------
 * CONVENCAO DO MODULO — leia antes de adicionar uma topologia
 * ---------------------------------------------------------------------------
 *
 * 1. **Um arquivo por topologia**, nomeado pelo identificador em kebab-case:
 *    `content/topologies/<id>.ts`. O arquivo exporta uma unica constante
 *    `<camelCase>Topology: Topology` e nada mais.
 *
 * 2. **A chave deste registro e igual ao campo `id` da topologia.** Isso e o que
 *    permite a `TopologyRef` de um Projeto_Comentado ser resolvida por consulta
 *    direta no build, sem varredura (requisito 9.12). O teste de integridade
 *    verifica essa igualdade.
 *
 * 3. **Adicionar topologia = adicionar arquivo + uma linha em `TOPOLOGIES`.**
 *    Nenhum outro ponto do codigo muda: cena, layout e validador percorrem este
 *    registro (requisito 21.2).
 *
 * 4. **`layoutSeed` e um inteiro fixo e unico por topologia**, alocado por faixa
 *    e nunca reutilizado nem recalculado. Alterar a semente muda o layout
 *    publicado, entao ela e tratada como dado estavel, nao como ajuste visual
 *    (requisito 9.2). Faixas em uso:
 *
 *    | Faixa       | Escopo                                  |
 *    |-------------|-----------------------------------------|
 *    | 1001–1099   | cenas proprias do Site (heroi, arquitetura deste site) |
 *    | 2001–2099   | topologias de Projeto_Comentado         |
 *
 *    Alocado: `1001` heroi, `1002` arquitetura deste site, `2001` GOL OSB -> EKS,
 *    `2002` GOL Acessibilidade Web, `2003` Inspirali Painel Academico,
 *    `2004` Alright AWS/FinOps, `2005` Housi HubSpot.
 *
 * 5. **Limites que valem para toda topologia** (verificados no build pelo
 *    Validador_de_Conteudo, tarefa 3.13):
 *    - de 1 a 40 nos (criterio 9.15);
 *    - todo `label` com no maximo **40 caracteres por idioma** (criterio 4.3);
 *    - `label` e `description` preenchidos nos dois idiomas — a `description` e
 *      o texto que o leitor de tela recebe (criterios 7.5, 15.x);
 *    - toda aresta referencia no existente (criterio 9.10) e, em grafo com 2 ou
 *      mais nos, nenhum no fica sem aresta incidente (criterio 9.11);
 *    - rotulo, descricao e `group` nomeiam **categoria de servico ou funcao**,
 *      nunca recurso de ambiente real: sem ARN, identificador de conta,
 *      hostname interno, endpoint de cliente ou numero de contrato (requisito 8).
 */

import type { Topology } from '@/lib/types';

import { alrightFinopsTopology } from './alright-finops';
import { golA11yTopology } from './gol-a11y';
import { golOsbEksTopology } from './gol-osb-eks';
import { heroTopology } from './hero';
import { housiHubspotTopology } from './housi-hubspot';
import { inspiraliPanelTopology } from './inspirali-panel';
import { siteTopology } from './site';

/** Topologias indexadas por identificador. Chave === `topology.id`. */
export const TOPOLOGIES = {
  hero: heroTopology,
  site: siteTopology,
  'gol-osb-eks': golOsbEksTopology,
  'gol-a11y': golA11yTopology,
  'inspirali-panel': inspiraliPanelTopology,
  'alright-finops': alrightFinopsTopology,
  'housi-hubspot': housiHubspotTopology,
} as const satisfies Readonly<Record<string, Topology>>;

/** Identificadores validos de topologia, derivados do registro. */
export type TopologyId = keyof typeof TOPOLOGIES;

/**
 * Todas as topologias em lista, na ordem de declaracao do registro.
 *
 * E o que o Construtor_de_Layout e o Validador_de_Conteudo percorrem: ambos
 * precisam ver o conjunto completo em uma unica execucao (requisitos 9.1, 20.2).
 */
export const ALL_TOPOLOGIES: readonly Topology[] = Object.values(TOPOLOGIES);

export { golA11yTopology } from './gol-a11y';
export { golOsbEksTopology } from './gol-osb-eks';
export { heroTopology } from './hero';
export { siteTopology } from './site';
export { inspiraliPanelTopology } from './inspirali-panel';
export { alrightFinopsTopology } from './alright-finops';
export { housiHubspotTopology } from './housi-hubspot';
