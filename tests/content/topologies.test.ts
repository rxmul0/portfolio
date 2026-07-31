import { describe, expect, it } from 'vitest';

import { ALL_TOPOLOGIES, TOPOLOGIES, heroTopology, siteTopology } from '@/content/topologies';
import { LOCALES } from '@/lib/i18n';
import type { Topology } from '@/lib/types';

/**
 * Guarda de dados das Topologias autorais (tarefa 2.6).
 *
 * O Validador_de_Conteudo da tarefa 3 e o portao oficial de build; este arquivo
 * cobre as mesmas restricoes rigidas agora, para que um erro de digitacao em um
 * grafo apareca no teste em vez de esperar o validador existir (criterios 4.3,
 * 9.10, 9.11, 9.15).
 */

const MAX_NODES = 40;
const MAX_LABEL_CHARS = 40;

/** Padroes de Dado_Interno que nenhum texto de topologia pode conter (requisito 8). */
const INTERNAL_DATA_PATTERNS: readonly RegExp[] = [
  /arn:/i,
  /\b\d{12}\b/,
  /\.(internal|local)\b/i,
  /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/,
  /https?:\/\//i,
  /\b(?:prd-|prod_|hml-|dev-)/i,
];

function localizedValues(topology: Topology): readonly string[] {
  return topology.nodes.flatMap((node) =>
    LOCALES.flatMap((locale) => [node.label[locale], node.description[locale]]),
  );
}

describe.each(ALL_TOPOLOGIES.map((topology) => [topology.id, topology] as const))(
  'topologia %s',
  (_id, topology) => {
    it('esta registrada sob a chave igual ao seu id', () => {
      expect(TOPOLOGIES[topology.id as keyof typeof TOPOLOGIES]).toBe(topology);
    });

    it('tem de 1 a 40 nos, com identificadores unicos', () => {
      expect(topology.nodes.length).toBeGreaterThanOrEqual(1);
      expect(topology.nodes.length).toBeLessThanOrEqual(MAX_NODES);

      const ids = topology.nodes.map((node) => node.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('declara layoutSeed inteiro fixo', () => {
      expect(Number.isInteger(topology.layoutSeed)).toBe(true);
      expect(topology.layoutSeed).toBeGreaterThan(0);
    });

    it('preenche label e description nos dois idiomas', () => {
      for (const node of topology.nodes) {
        for (const locale of LOCALES) {
          expect(node.label[locale].trim(), `${node.id}.label.${locale}`).not.toBe('');
          expect(node.description[locale].trim(), `${node.id}.description.${locale}`).not.toBe('');
        }
      }
    });

    it('mantem todo label em no maximo 40 caracteres por idioma', () => {
      for (const node of topology.nodes) {
        for (const locale of LOCALES) {
          expect(
            node.label[locale].length,
            `${node.id}.label.${locale}: "${node.label[locale]}"`,
          ).toBeLessThanOrEqual(MAX_LABEL_CHARS);
        }
      }
    });

    it('mantem weight no intervalo visual de 0,5 a 2', () => {
      for (const node of topology.nodes) {
        expect(node.weight).toBeGreaterThanOrEqual(0.5);
        expect(node.weight).toBeLessThanOrEqual(2);
      }
    });

    it('referencia somente nos existentes em toda aresta', () => {
      const ids = new Set(topology.nodes.map((node) => node.id));

      for (const edge of topology.edges) {
        expect(ids.has(edge.from), `aresta de origem inexistente: ${edge.from}`).toBe(true);
        expect(ids.has(edge.to), `aresta de destino inexistente: ${edge.to}`).toBe(true);
        expect(edge.from).not.toBe(edge.to);
        expect(edge.intensity).toBeGreaterThanOrEqual(0);
        expect(edge.intensity).toBeLessThanOrEqual(1);
      }
    });

    it('nao deixa no orfao quando ha 2 ou mais nos', () => {
      if (topology.nodes.length < 2) {
        return;
      }

      const incident = new Set(topology.edges.flatMap((edge) => [edge.from, edge.to]));
      const orphans = topology.nodes.map((node) => node.id).filter((id) => !incident.has(id));

      expect(orphans).toEqual([]);
    });

    it('nao publica dado interno em nenhum texto de no', () => {
      for (const value of localizedValues(topology)) {
        for (const pattern of INTERNAL_DATA_PATTERNS) {
          expect(pattern.test(value), `padrao ${pattern} encontrado em "${value}"`).toBe(false);
        }
      }
    });
  },
);

describe('registro de topologias', () => {
  it('expoe o heroi e a arquitetura deste site com sementes distintas', () => {
    expect(ALL_TOPOLOGIES).toContain(heroTopology);
    expect(ALL_TOPOLOGIES).toContain(siteTopology);

    const seeds = ALL_TOPOLOGIES.map((topology) => topology.layoutSeed);
    expect(new Set(seeds).size).toBe(seeds.length);
  });
});
