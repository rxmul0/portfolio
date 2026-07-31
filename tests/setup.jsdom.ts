import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Desmonta as arvores React entre testes para que nenhum caso herde DOM do
// anterior (projeto `component` do vitest.config.ts).
afterEach(() => {
  cleanup();
});
