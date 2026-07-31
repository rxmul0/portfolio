/**
 * Geometria do mapa de habilidades.
 *
 * ## O defeito que estes testes existem para pegar
 *
 * Um no fora da moldura nao quebra nada: ele simplesmente desaparece atras da
 * borda do contentor, e a falha aparece como "faltou uma ferramenta no mapa" — a
 * pior forma de bug, porque ninguem sabe procurar o que nao esta la. Um `radius`
 * mal escolhido ou uma folga negativa produz exatamente isso.
 *
 * O outro defeito coberto e a colisao de rotulos, que nao da erro nenhum e so
 * aparece a olho: a separacao angular minima entre folhas vizinhas e a grandeza
 * que a governa, entao ela e verificada aqui em vez de na inspecao visual.
 */

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { STACK } from '@/content/stack';
import {
  layoutSkillWeb,
  polar,
  sideOf,
  toPercent,
  type WebBranchInput,
} from '@/lib/skills/layout';

/** Distancia da origem. */
function magnitude(point: { x: number; y: number }): number {
  return Math.hypot(point.x, point.y);
}

/** Ramos reais publicados na pagina. */
const REAL_BRANCHES: readonly WebBranchInput[] = STACK.map((group) => ({
  id: group.id,
  itemIds: group.items.map((item) => item.id),
}));

/**
 * Gerador de conjuntos de ramos plausiveis.
 *
 * Identificadores unicos entre ramos e entre itens, porque o componente os usa
 * como chave de React e como chave de mapa: identificador repetido produziria no
 * sobrescrito, que e um modo de falha diferente e nao e o que se quer medir aqui.
 */
const branchesArbitrary = fc
  .array(fc.integer({ min: 1, max: 8 }), { minLength: 1, maxLength: 8 })
  .map((counts) =>
    counts.map((count, branchIndex) => ({
      id: `b${branchIndex}`,
      itemIds: Array.from(
        { length: count },
        (_unused, itemIndex) => `b${branchIndex}-i${itemIndex}`,
      ),
    })),
  );

describe('polar', () => {
  it('coloca o angulo zero na direita e -90 no topo', () => {
    const right = polar(0, 10);
    expect(right.x).toBeCloseTo(10);
    expect(right.y).toBeCloseTo(0);

    const top = polar(-90, 10);
    expect(top.x).toBeCloseTo(0);
    expect(top.y).toBeCloseTo(-10);
  });
});

describe('sideOf', () => {
  it('classifica os quadrantes', () => {
    expect(sideOf(0)).toBe('right');
    expect(sideOf(45)).toBe('right');
    expect(sideOf(135)).toBe('left');
    expect(sideOf(180)).toBe('left');
    expect(sideOf(225)).toBe('left');
    expect(sideOf(315)).toBe('right');
  });

  it('responde igual para representações equivalentes do mesmo ângulo', () => {
    // Este caso pegou um defeito real: a versao que olhava o sinal de `cos`
    // devolvia `right` para -90 e `left` para 270, porque em 90 e 270 graus o
    // cosseno calculado e um residuo de ~1e-16 cujo sinal depende da entrada.
    fc.assert(
      fc.property(
        fc.integer({ min: -720, max: 720 }),
        fc.integer({ min: -2, max: 2 }),
        (degrees, turns) => {
          expect(sideOf(degrees)).toBe(sideOf(degrees + turns * 360));
        },
      ),
    );
  });
});

describe('toPercent', () => {
  it('mapeia o centro em 50% e as bordas em 0% e 100%', () => {
    expect(toPercent(0, 100)).toBe(50);
    expect(toPercent(-100, 100)).toBe(0);
    expect(toPercent(100, 100)).toBe(100);
  });
});

describe('layoutSkillWeb', () => {
  it('preserva todos os itens, uma vez cada', () => {
    const layout = layoutSkillWeb(REAL_BRANCHES);
    const expected = REAL_BRANCHES.flatMap((branch) => branch.itemIds);

    expect(layout.skills.map((skill) => skill.id)).toEqual(expected);
    expect(layout.branches).toHaveLength(REAL_BRANCHES.length);
  });

  it('liga cada folha ao ramo de origem', () => {
    const layout = layoutSkillWeb(REAL_BRANCHES);

    for (const branch of REAL_BRANCHES) {
      for (const itemId of branch.itemIds) {
        const skill = layout.skills.find((candidate) => candidate.id === itemId);
        expect(skill?.branchId).toBe(branch.id);
      }
    }
  });

  it('dá a cada ramo um setor proporcional ao número de itens', () => {
    const layout = layoutSkillWeb(REAL_BRANCHES);
    const total = REAL_BRANCHES.reduce(
      (sum, branch) => sum + branch.itemIds.length,
      0,
    );

    layout.branches.forEach((branch, index) => {
      const width = branch.endAngleDeg - branch.startAngleDeg;
      const expected = (360 * (REAL_BRANCHES[index]?.itemIds.length ?? 0)) / total;
      expect(width).toBeCloseTo(expected);
    });
  });

  it('alterna os raios das folhas para intercalar os rótulos', () => {
    const layout = layoutSkillWeb(REAL_BRANCHES, { radius: 100 });
    const radii = layout.skills.map((skill) => magnitude(skill.point));

    // Vizinhos consecutivos nunca no mesmo anel: e isso que dobra o espaco
    // horizontal disponivel para cada rotulo.
    for (let index = 1; index < radii.length; index += 1) {
      expect(radii[index]).not.toBeCloseTo(radii[index - 1] ?? 0);
    }
  });

  describe('propriedades', () => {
    it('mantém todo nó dentro do raio útil', () => {
      fc.assert(
        fc.property(
          branchesArbitrary,
          fc.integer({ min: 10, max: 500 }),
          (branches, radius) => {
            const layout = layoutSkillWeb(branches, { radius });

            for (const point of [
              ...layout.branches.map((branch) => branch.point),
              ...layout.skills.map((skill) => skill.point),
            ]) {
              // O no do anel externo fica exatamente sobre o raio, e as
              // coordenadas sao arredondadas em tres casas para nao quebrar a
              // hidratacao — o arredondamento pode empurrar a magnitude alguns
              // decimos de milesimo para fora.
              expect(magnitude(point)).toBeLessThanOrEqual(radius + 0.01);
            }
          },
        ),
      );
    });

    it('cobre a volta inteira sem sobrepor setores', () => {
      fc.assert(
        fc.property(branchesArbitrary, (branches) => {
          const layout = layoutSkillWeb(branches);

          layout.branches.forEach((branch, index) => {
            if (index === 0) {
              return;
            }

            const previous = layout.branches[index - 1];
            // O setor comeca exatamente onde o anterior terminou: nem vao, nem
            // sobreposicao.
            expect(branch.startAngleDeg).toBeCloseTo(previous?.endAngleDeg ?? 0);
          });

          const first = layout.branches[0];
          const last = layout.branches[layout.branches.length - 1];
          expect(
            (last?.endAngleDeg ?? 0) - (first?.startAngleDeg ?? 0),
          ).toBeCloseTo(360);
        }),
      );
    });

    it('mantém cada folha dentro do setor do próprio ramo', () => {
      fc.assert(
        fc.property(branchesArbitrary, (branches) => {
          const layout = layoutSkillWeb(branches);
          const sectors = new Map(
            layout.branches.map((branch) => [
              branch.id,
              { start: branch.startAngleDeg, end: branch.endAngleDeg },
            ]),
          );

          for (const skill of layout.skills) {
            const sector = sectors.get(skill.branchId);
            expect(sector).toBeDefined();
            expect(skill.angleDeg).toBeGreaterThanOrEqual(
              (sector?.start ?? 0) - 1e-9,
            );
            expect(skill.angleDeg).toBeLessThanOrEqual((sector?.end ?? 0) + 1e-9);
          }
        }),
      );
    });

    it('não empilha duas folhas no mesmo ângulo', () => {
      fc.assert(
        fc.property(branchesArbitrary, (branches) => {
          const layout = layoutSkillWeb(branches);
          const angles = layout.skills.map((skill) => skill.angleDeg);

          for (let index = 1; index < angles.length; index += 1) {
            expect(angles[index]).toBeGreaterThan(angles[index - 1] ?? 0);
          }
        }),
      );
    });
  });
});
