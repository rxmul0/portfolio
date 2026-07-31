import { describe, expect, it, vi } from 'vitest';

import { installTicker, type TickerDeps } from '@/lib/scroll/ticker';

/**
 * Ticker unico.
 *
 * Validates: Requirements 10.12
 *
 * O requisito diz "exatamente 1 laco de requestAnimationFrame". Testar isso
 * diretamente exigiria navegador; testar a **consequencia** nao: um unico
 * callback registrado, executando os participantes na ordem declarada. E a ordem
 * que importa — Lenis antes do progresso, senao a camera fica um quadro atras do
 * texto e o resultado e um tremor que ninguem reproduz sob demanda.
 */

function createDeps(): TickerDeps & {
  readonly callbacks: Array<(t: number) => void>;
  readonly lagSmoothingCalls: number[];
  fire(timeSeconds: number): void;
} {
  const callbacks: Array<(t: number) => void> = [];
  const lagSmoothingCalls: number[] = [];

  return {
    callbacks,
    lagSmoothingCalls,
    add(callback) {
      callbacks.push(callback);
    },
    remove(callback) {
      const index = callbacks.indexOf(callback);
      if (index >= 0) {
        callbacks.splice(index, 1);
      }
    },
    lagSmoothing(value) {
      lagSmoothingCalls.push(value);
    },
    fire(timeSeconds) {
      for (const callback of [...callbacks]) {
        callback(timeSeconds);
      }
    },
  };
}

describe('installTicker', () => {
  it('10.12: registra exatamente um callback, qualquer que seja o numero de participantes', () => {
    const deps = createDeps();

    installTicker(deps, [vi.fn(), vi.fn(), vi.fn()]);

    expect(deps.callbacks).toHaveLength(1);
  });

  it('10.12: executa os participantes na ordem declarada', () => {
    const deps = createDeps();
    const order: string[] = [];

    installTicker(deps, [
      () => order.push('lenis'),
      () => order.push('scrolltrigger'),
      () => order.push('render'),
    ]);

    deps.fire(1);

    expect(order).toEqual(['lenis', 'scrolltrigger', 'render']);
  });

  it('converte o tempo do ticker de segundos para milissegundos', () => {
    const deps = createDeps();
    const seen: number[] = [];

    installTicker(deps, [(timeMs) => seen.push(timeMs)]);

    deps.fire(2.5);

    expect(seen).toEqual([2500]);
  });

  it('desliga a compensacao de atraso do GSAP', () => {
    const deps = createDeps();

    installTicker(deps, [vi.fn()]);

    expect(deps.lagSmoothingCalls).toContain(0);
  });

  it('um participante que lanca nao impede os seguintes', () => {
    const deps = createDeps();
    const after = vi.fn();

    installTicker(deps, [
      () => {
        throw new Error('cena quebrada');
      },
      after,
    ]);

    expect(() => deps.fire(1)).not.toThrow();
    expect(after).toHaveBeenCalledTimes(1);
  });

  it('stop remove o callback e e idempotente', () => {
    const deps = createDeps();

    const handle = installTicker(deps, [vi.fn()]);
    expect(deps.callbacks).toHaveLength(1);

    handle.stop();
    expect(deps.callbacks).toHaveLength(0);

    expect(() => handle.stop()).not.toThrow();
    expect(deps.callbacks).toHaveLength(0);
  });
});
