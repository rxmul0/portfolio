/**
 * Espelho_DOM da Topologia (requisitos 15.2 a 15.5).
 *
 * Esta e a forma acessivel do conteudo que o canvas 3D desenha. O canvas e
 * `aria-hidden` e decorativo; toda informacao do grafo — nome, categoria,
 * descricao e conexoes de saida com protocolo — existe aqui como texto.
 *
 * Duas consequencias de projeto que valem registro:
 *
 * 1. **Este componente e renderizado no servidor e nao depende de WebGL.** Se o
 *    canvas nunca montar, a arquitetura continua legivel. E o que sustenta a
 *    afirmacao de que o DOM e a fonte de verdade, e nao o contrario.
 *
 * 2. **A ordem segue `revealOrder`**, a mesma ordem em que a cena revela os nos
 *    (requisito 15.5). Assim quem le por teclado percorre o caminho do request —
 *    cliente, borda, computacao, dados — em vez de uma ordem arbitraria de
 *    declaracao.
 *
 * Nesta etapa os nos sao itens de lista, nao botoes: mover a camera por foco
 * pertence a tarefa 10.3, quando a cena existir. Transformar em botao antes disso
 * criaria controle que nao faz nada, o que e pior para leitor de tela do que
 * texto simples.
 */

import type { Locale } from '@/lib/i18n';
import type { EdgeProtocol, NodeKind, Topology } from '@/lib/types';

interface TopologyLabels {
  readonly mirrorLabel: string;
  readonly diagramNote: string;
  readonly connectsTo: string;
  readonly noConnections: string;
  readonly nodeKinds: Readonly<Record<NodeKind, string>>;
  readonly protocols: Readonly<Record<EdgeProtocol, string>>;
}

interface TopologyMirrorProps {
  readonly topology: Topology;
  readonly locale: Locale;
  readonly labels: TopologyLabels;
  readonly nodeColors: Readonly<Record<NodeKind, string>>;
  /** Identificador do titulo da secao que descreve este espelho. */
  readonly labelledBy: string;
}

export function TopologyMirror({
  topology,
  locale,
  labels,
  nodeColors,
  labelledBy,
}: TopologyMirrorProps) {
  /**
   * Ordem de leitura.
   *
   * `Topology` autoral ainda nao tem `revealOrder` — ele e produzido pelo
   * Construtor_de_Layout no build (tarefa 7.16). Enquanto isso a ordem de
   * declaracao dos nos e usada, que ja segue o caminho do request nos arquivos
   * de conteudo. Quando o layout resolvido entrar, esta linha passa a consumir
   * `revealOrder` sem mudar o resto do componente.
   */
  const orderedNodes = topology.nodes;

  return (
    <div>
      <p className="prose">{labels.diagramNote}</p>

      <ol className="topology-mirror" aria-labelledby={labelledBy}>
        {orderedNodes.map((node) => {
          const outgoing = topology.edges.filter(
            (edge) => edge.from === node.id,
          );

          return (
            <li
              key={node.id}
              className="topology-node"
              style={{ ['--node-color' as string]: nodeColors[node.kind] }}
            >
              <p>
                <span className="topology-node-name">{node.label[locale]}</span>
                <span className="topology-node-kind">
                  {labels.nodeKinds[node.kind]}
                </span>
              </p>

              <p className="topology-node-description">
                {node.description[locale]}
              </p>

              <p className="topology-node-description">
                {outgoing.length === 0
                  ? labels.noConnections
                  : `${labels.connectsTo}: ${outgoing
                      .map((edge) => {
                        const target = topology.nodes.find(
                          (candidate) => candidate.id === edge.to,
                        );
                        // O rotulo do destino, e nao o identificador: o leitor de
                        // tela recebe "conecta a Cluster EKS", nao "eks-ingress".
                        const targetLabel = target?.label[locale] ?? edge.to;
                        return `${targetLabel} (${labels.protocols[edge.protocol]})`;
                      })
                      .join(', ')}`}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
