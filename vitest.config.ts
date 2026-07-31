import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

/**
 * Dois ambientes de teste, escolhidos por padrao de caminho (tarefa 1.3,
 * requisito 20.5):
 *
 * - projeto `logic` (`environment: 'node'`): todo arquivo `*.test.ts`. E onde
 *   moram os testes de logica pura e as propriedades fast-check (P1-P27). Sem
 *   DOM: se um desses testes tocar `document`, ele falha, o que mantem a logica
 *   de cena, cascata e governanca de performance realmente independente de
 *   navegador.
 * - projeto `component` (`environment: 'jsdom'`): todo arquivo `*.test.tsx`.
 *   Cobre `@testing-library/react` (cadeia de atribuicao, P18) e os testes de
 *   arvore de cena com `@react-three/test-renderer` (tarefas 9.x, P23-P27).
 *
 * A convencao e a extensao do arquivo, nao a pasta: testes de logica pura sobre
 * um componente continuam em `.test.ts`.
 *
 * Decisao de dependencias (tarefa 1.3): `@react-three/test-renderer@9.1.0` exige
 * `react ^19`, `@react-three/fiber >=9` e `three >=0.156`. Por isso `three` e
 * `@react-three/fiber` ja entram agora — como dependencias de runtime, porque e
 * o que a camada 3D da tarefa 9 vai usar em producao (design, DA-02). Nao houve
 * conflito de peer dependencies com React 19.1.0, logo nada foi adiado.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': rootDir,
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'logic',
          environment: 'node',
          include: ['**/*.test.ts'],
          exclude: ['**/node_modules/**', '.next/**', 'out/**', 'coverage/**'],
        },
      },
      {
        extends: true,
        test: {
          name: 'component',
          environment: 'jsdom',
          include: ['**/*.test.tsx'],
          exclude: ['**/node_modules/**', '.next/**', 'out/**', 'coverage/**'],
          setupFiles: ['./tests/setup.jsdom.ts'],
        },
      },
    ],
  },
});
