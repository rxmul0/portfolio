/**
 * Contrato dos dados de certificacao.
 *
 * ## O que estes testes cobrem que o build nao cobre
 *
 * `badgeImage` e uma string. Um erro de digitacao no caminho compila, passa pelo
 * `next build` sem aviso e publica uma imagem quebrada exatamente na secao que
 * carrega a prova das credenciais. O unico jeito de detectar isso antes da
 * publicacao e conferir o arquivo no disco.
 *
 * O restante fixa as invariantes que a apresentacao assume: ordenacao estavel,
 * identificadores unicos e link de verificacao coerente com o identificador da
 * credencial.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  AWS_CERTIFICATION_COUNT,
  CERTIFICATIONS,
} from '@/content/certifications';

/** Raiz de arquivos estaticos servidos na URL `/`. */
const PUBLIC_DIR = join(process.cwd(), 'public');

describe('CERTIFICATIONS', () => {
  it('aponta cada selo para um arquivo existente em public/', () => {
    for (const certification of CERTIFICATIONS) {
      // O caminho comeca com "/" porque e uma URL; no disco ele e relativo a
      // `public/`, entao a barra inicial precisa sair antes do join.
      const relative = certification.badgeImage.replace(/^\//, '');
      const absolute = join(PUBLIC_DIR, relative);

      expect(
        existsSync(absolute),
        `${certification.id}: arquivo ausente em ${certification.badgeImage}`,
      ).toBe(true);
    }
  });

  it('serve os selos da raiz do site, nunca de um dominio externo', () => {
    for (const certification of CERTIFICATIONS) {
      expect(certification.badgeImage.startsWith('/')).toBe(true);
    }
  });

  it('nao repete identificador', () => {
    const ids = CERTIFICATIONS.map((certification) => certification.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('deriva o link de verificacao do identificador da credencial', () => {
    for (const certification of CERTIFICATIONS) {
      if (certification.credlyUrl === undefined) {
        continue;
      }

      // Sem identificador nao existe URL derivavel: um `credlyUrl` solto seria
      // endereco digitado a mao, que e o que se quer evitar.
      expect(certification.credentialId).toBeDefined();
      expect(certification.credlyUrl).toContain(certification.credentialId);
      expect(certification.credlyUrl.startsWith('https://')).toBe(true);
    }
  });

  it('ordena da credencial de maior nivel para a de menor', () => {
    const levels = CERTIFICATIONS.map((certification) => certification.level);
    expect(levels).toEqual([
      'professional',
      'specialty',
      'associate',
      'specialist',
    ]);
  });

  it('conta apenas as credenciais AWS em AWS_CERTIFICATION_COUNT', () => {
    expect(AWS_CERTIFICATION_COUNT).toBe(3);
    expect(AWS_CERTIFICATION_COUNT).toBeLessThan(CERTIFICATIONS.length);
  });

  it('mantem a sigla curta o suficiente para o rotulo compacto', () => {
    for (const certification of CERTIFICATIONS) {
      expect(certification.abbreviation.length).toBeLessThanOrEqual(4);
    }
  });
});
