import { describe, expect, it } from 'vitest';

import {
  alrightFinopsTopology,
  housiHubspotTopology,
  inspiraliPanelTopology,
} from '@/content/topologies';
import type { Topology } from '@/lib/types';

const LOCALES = ['pt-BR', 'en'] as const;
const CASES: readonly Topology[] = [
  inspiraliPanelTopology,
  alrightFinopsTopology,
  housiHubspotTopology,
];

describe.each(CASES.map((t) => [t.id, t] as const))('%s', (_id, topology) => {
  it('tem de 1 a 40 nos e identificadores unicos', () => {
    expect(topology.nodes.length).toBeGreaterThanOrEqual(1);
    expect(topology.nodes.length).toBeLessThanOrEqual(40);
    expect(new Set(topology.nodes.map((n) => n.id)).size).toBe(topology.nodes.length);
  });

  it('so tem aresta entre nos existentes', () => {
    const ids = new Set(topology.nodes.map((n) => n.id));
    for (const edge of topology.edges) {
      expect(ids.has(edge.from), `from ${edge.from}`).toBe(true);
      expect(ids.has(edge.to), `to ${edge.to}`).toBe(true);
      expect(edge.from).not.toBe(edge.to);
      expect(edge.intensity).toBeGreaterThanOrEqual(0);
      expect(edge.intensity).toBeLessThanOrEqual(1);
    }
  });

  it('nao tem no orfao', () => {
    const touched = new Set(topology.edges.flatMap((e) => [e.from, e.to]));
    const orphans = topology.nodes.map((n) => n.id).filter((id) => !touched.has(id));
    expect(orphans).toEqual([]);
  });

  it('tem rotulo e descricao bilingues, rotulo com no maximo 40 caracteres', () => {
    for (const node of topology.nodes) {
      for (const locale of LOCALES) {
        expect(node.label[locale].trim().length).toBeGreaterThan(0);
        expect(node.label[locale].length, `${node.id}/${locale}`).toBeLessThanOrEqual(40);
        expect(node.description[locale].trim().length).toBeGreaterThan(0);
      }
      expect(node.weight).toBeGreaterThanOrEqual(0.5);
      expect(node.weight).toBeLessThanOrEqual(2);
    }
  });

  it('tem layoutSeed inteiro fixo', () => {
    expect(Number.isInteger(topology.layoutSeed)).toBe(true);
  });

  it('nao publica dado interno', () => {
    const text = topology.nodes
      .flatMap((n) => LOCALES.flatMap((l) => [n.label[l], n.description[l], n.group ?? '']))
      .join('\n');
    expect(text).not.toMatch(/arn:/i);
    expect(text).not.toMatch(/\d{12}/);
    expect(text).not.toMatch(/https?:\/\//i);
    expect(text).not.toMatch(/\b(?:10|127|192\.168)\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b/);
    expect(text).not.toMatch(/\b[\w-]+\.(?:internal|local|corp|intranet)\b/i);
  });
});

it('todas as sementes sao unicas no registro estendido', () => {
  const seeds = CASES.map((t) => t.layoutSeed);
  expect(new Set(seeds).size).toBe(seeds.length);
});
