'use client';

/**
 * Mapa de habilidades: teia navegavel com um no por ferramenta.
 *
 * ## Por que os nos sao botoes HTML e nao elementos SVG
 *
 * O SVG desenha apenas os fios — aneis, raios e arestas — e e inteiramente
 * decorativo. Os nos vivem em `<button>` posicionados por `left`/`top` sobre o
 * desenho. A troca de um `<g role="button" tabindex="0">` por um botao de verdade
 * resolve de graca tres coisas que no SVG dariam trabalho: foco visivel nativo,
 * area de clique com o tamanho do rotulo e texto que o leitor de tela lê sem
 * `aria-label` duplicando o conteudo.
 *
 * ## Estado
 *
 * Um unico no ativo. Hover e foco convergem para o mesmo estado, entao teclado e
 * mouse produzem exatamente a mesma leitura — nao existe informacao alcancavel só
 * pelo ponteiro.
 *
 * O painel de detalhe usa `aria-live="polite"`: quem navega por teclado ouve a
 * nota da ferramenta ao chegar nela, sem que o foco saia do mapa.
 *
 * ## Sem JavaScript
 *
 * Todo no e todo rotulo estao no HTML da primeira resposta. Sem script, a teia
 * aparece completa e legivel; o que se perde e apenas o destaque e o painel de
 * detalhe, que sao acabamento. Nada de conteudo depende de hidratacao.
 *
 * ## Telas estreitas
 *
 * Abaixo de 52rem o mapa sai e entra a lista agrupada. Nao e uma escolha de
 * estilo: vinte e dois rotulos radiais em 360 pixels de largura colidem
 * independentemente do raio, e uma teia ilegivel e pior que uma lista boa. A troca
 * e por media query, nao por JavaScript, entao acontece antes da primeira pintura.
 */

import { useCallback, useMemo, useState } from 'react';

import {
  SKILL_LEVELS,
  SKILL_LEVEL_LABEL,
  STACK,
  STACK_ITEMS,
  countByLevel,
  type SkillItem,
} from '@/content/stack';
import type { Locale } from '@/lib/i18n';
import { layoutSkillWeb, toPercent } from '@/lib/skills/layout';

interface SkillWebProps {
  readonly locale: Locale;
}

/**
 * Fracao da moldura ocupada pelos nos.
 *
 * A folga restante e o que impede a pilula do no mais externo de ser cortada pela
 * borda do contentor. Vinte por cento de cada lado acomoda o rotulo mais longo
 * ("GitHub Actions") sem sobrar vazio no meio.
 */
const NODE_SPREAD = 0.78;

/*
 * A folga restante de cada lado nao e estetica: o rotulo mais longo
 * ("GitHub Actions") ocupa cerca de 6rem com a pilula compacta, e como o no fica
 * centrado nela metade disso avanca para fora do raio.
 */

/** Raio util do layout. Numero redondo: o viewBox e derivado dele. */
const LAYOUT_RADIUS = 100;

/**
 * Meia-largura do viewBox.
 *
 * Derivada do espalhamento para que uma unidade do layout meça o mesmo no SVG e
 * na posicao dos botoes. Se as duas escalas divergirem, os fios deixam de encostar
 * nos nos e o defeito e sutil o bastante para passar despercebido.
 */
const VIEW_EXTENT = Math.round((LAYOUT_RADIUS / NODE_SPREAD) * 1000) / 1000;

/** Layout calculado uma vez no modulo: nao depende de estado nem de props. */
const LAYOUT = layoutSkillWeb(
  STACK.map((group) => ({
    id: group.id,
    itemIds: group.items.map((item) => item.id),
  })),
  {
    radius: LAYOUT_RADIUS,
    // Ramos afastados do nucleo: em 0.42 a pilula do ramo encostava no circulo
    // central e as duas leituras se confundiam.
    branchRadiusRatio: 0.5,
    // Diferenca maior entre os dois aneis de folha. Com 1 e 0.76 os rotulos
    // intercalados ainda se tocavam nos setores de cinco itens.
    leafRadiusRatios: [1, 0.7],
  },
);

const SKILL_BY_ID = new Map<string, SkillItem>(
  STACK_ITEMS.map((item) => [item.id, item]),
);

const GROUP_BY_ID = new Map(STACK.map((group) => [group.id, group]));

/** Ramo de cada folha. Evita varrer o layout a cada renderizacao. */
const BRANCH_OF_SKILL = new Map(
  LAYOUT.skills.map((skill) => [skill.id, skill.branchId]),
);

/** Ponto de cada ramo, para desenhar a aresta ramo -> folha sem busca linear. */
const BRANCH_POINT = new Map(
  LAYOUT.branches.map((branch) => [branch.id, branch.point]),
);

/** Posicao absoluta de um ponto do layout, em porcentagem da moldura. */
function nodeStyle(point: { x: number; y: number }) {
  return {
    left: `${toPercent(point.x, VIEW_EXTENT).toFixed(3)}%`,
    top: `${toPercent(point.y, VIEW_EXTENT).toFixed(3)}%`,
  };
}

type Active =
  | { readonly kind: 'skill'; readonly id: string }
  | { readonly kind: 'branch'; readonly id: string }
  | null;

export function SkillWeb({ locale }: SkillWebProps) {
  const [active, setActive] = useState<Active>(null);

  const isPtBR = locale === 'pt-BR';

  const text = useMemo(
    () => ({
      mapLabel: isPtBR
        ? 'Mapa de habilidades: passe o cursor ou navegue por teclado para ver o detalhe de cada ferramenta.'
        : 'Skill map: hover or use the keyboard to see the detail of each tool.',
      idle: isPtBR
        ? 'Escolha uma ferramenta no mapa para ver onde eu usei.'
        : 'Pick a tool on the map to see where I used it.',
      branchIdle: isPtBR ? 'ferramentas neste ramo' : 'tools in this branch',
      listLabel: isPtBR ? 'Stack agrupada' : 'Stack by group',
    }),
    [isPtBR],
  );

  /**
   * Qual ramo esta em evidencia.
   *
   * Focar uma folha tambem acende o ramo dela: o visitante precisa saber a que
   * camada a ferramenta pertence, e essa e a informacao que o mapa carrega e a
   * lista nao.
   */
  const activeBranchId =
    active === null
      ? null
      : active.kind === 'branch'
        ? active.id
        : BRANCH_OF_SKILL.get(active.id) ?? null;

  const clear = useCallback(() => setActive(null), []);

  const detail = (() => {
    if (active === null) {
      return { title: null, body: text.idle, level: null };
    }

    if (active.kind === 'branch') {
      const group = GROUP_BY_ID.get(active.id);
      return {
        title: group?.label[locale] ?? null,
        body: `${group?.items.length ?? 0} ${text.branchIdle}`,
        level: null,
      };
    }

    const item = SKILL_BY_ID.get(active.id);
    return {
      title: item?.label ?? null,
      body: item?.note[locale] ?? text.idle,
      level: item?.level ?? null,
    };
  })();

  return (
    <div className="web">
      <div
        className="web-map"
        data-active-branch={activeBranchId ?? undefined}
        onPointerLeave={clear}
      >
        {/*
         * Os fios. `aria-hidden` porque a informacao que eles carregam — qual
         * ferramenta pertence a qual camada — ja esta no agrupamento textual dos
         * botoes e no painel de detalhe.
         */}
        <svg
          aria-hidden="true"
          className="web-lines"
          viewBox={`${-VIEW_EXTENT} ${-VIEW_EXTENT} ${VIEW_EXTENT * 2} ${VIEW_EXTENT * 2}`}
        >
          {LAYOUT.ringRadii.map((radius) => (
            <circle className="web-ring" cx={0} cy={0} key={radius} r={radius} />
          ))}

          {/* Fios radiais: centro até cada folha. */}
          {LAYOUT.skills.map((skill) => (
            <line
              className="web-radial"
              key={`radial-${skill.id}`}
              x1={0}
              x2={skill.point.x}
              y1={0}
              y2={skill.point.y}
            />
          ))}

          {/*
           * Seda da teia: polígono fechado ligando folhas consecutivas. Com os
           * raios alternados ele sai em zigue-zague, que é justamente o que faz o
           * desenho parecer teia em vez de roda de bicicleta.
           */}
          <polygon
            className="web-silk"
            points={LAYOUT.skills
              .map((skill) => `${skill.point.x},${skill.point.y}`)
              .join(' ')}
          />

          {/* Arestas de estrutura: centro → ramo → folha. */}
          {LAYOUT.branches.map((branch) => (
            <line
              className="web-edge"
              key={`edge-${branch.id}`}
              x1={0}
              x2={branch.point.x}
              y1={0}
              y2={branch.point.y}
            />
          ))}

          {LAYOUT.skills.map((skill) => {
            const origin = BRANCH_POINT.get(skill.branchId);

            if (origin === undefined) {
              return null;
            }

            return (
              <line
                className="web-edge"
                key={`edge-${skill.id}`}
                x1={origin.x}
                x2={skill.point.x}
                y1={origin.y}
                y2={skill.point.y}
              />
            );
          })}
        </svg>

        <span className="web-core" aria-hidden="true">
          RR
        </span>

        <ul className="web-nodes" aria-label={text.mapLabel}>
          {LAYOUT.branches.map((branch) => {
            const group = GROUP_BY_ID.get(branch.id);

            if (group === undefined) {
              return null;
            }

            return (
              <li key={branch.id} style={nodeStyle(branch.point)}>
                <button
                  className="web-branch"
                  onFocus={() => setActive({ kind: 'branch', id: branch.id })}
                  onPointerEnter={() =>
                    setActive({ kind: 'branch', id: branch.id })
                  }
                  type="button"
                >
                  {group.short[locale]}
                </button>
              </li>
            );
          })}

          {LAYOUT.skills.map((skill) => {
            const item = SKILL_BY_ID.get(skill.id);

            if (item === undefined) {
              return null;
            }

            return (
              <li key={skill.id} style={nodeStyle(skill.point)}>
                <button
                  className={`web-node web-node-${item.level}`}
                  data-branch={skill.branchId}
                  onFocus={() => setActive({ kind: 'skill', id: skill.id })}
                  onPointerEnter={() =>
                    setActive({ kind: 'skill', id: skill.id })
                  }
                  type="button"
                >
                  <span className="web-node-dot" aria-hidden="true" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="web-side">
        {/*
         * `aria-live` no contentor, e nao no texto: a regiao precisa existir no
         * DOM desde o inicio para que o navegador registre as trocas seguintes.
         */}
        <div aria-live="polite" className="web-detail">
          {detail.title === null ? (
            <p className="web-detail-idle">{detail.body}</p>
          ) : (
            <>
              <p className="web-detail-title">
                {detail.title}
                {detail.level === null ? null : (
                  <span className={`web-chip web-chip-${detail.level}`}>
                    {SKILL_LEVEL_LABEL[detail.level][locale]}
                  </span>
                )}
              </p>
              <p className="web-detail-note">{detail.body}</p>
            </>
          )}
        </div>

        <ul className="web-legend">
          {SKILL_LEVELS.map((level) => (
            <li key={level}>
              <span className={`web-legend-dot web-node-${level}`} aria-hidden="true" />
              {SKILL_LEVEL_LABEL[level][locale]}
              <span className="web-legend-count">{countByLevel(level)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/*
       * Alternativa para tela estreita. Fora do fluxo em telas largas, onde o mapa
       * ja carrega o mesmo conteudo — nunca as duas ao mesmo tempo, para o leitor
       * de tela nao ouvir a stack duas vezes.
       */}
      <div className="web-list">
        <h3 className="visually-hidden">{text.listLabel}</h3>
        {STACK.map((group) => (
          <div className="web-list-group" key={group.id}>
            <p className="stack-label">{group.label[locale]}</p>
            <ul className="tags">
              {group.items.map((item) => (
                <li className={`tag-${item.level}`} key={item.id}>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
