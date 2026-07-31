'use client';

/**
 * Entradas da cena do heroi: ponteiro, rolagem e visibilidade.
 *
 * ## Por que o ponteiro nao vem do React Three Fiber
 *
 * `state.pointer` e alimentado por eventos registrados no proprio elemento
 * `<canvas>`. O contentor da cena tem `pointer-events: none` — necessario, senao o
 * canvas cobre o heroi e rouba clique e selecao de texto do nome e dos botoes. A
 * consequencia era que o canvas nunca recebia evento nenhum e `state.pointer`
 * ficava travado na origem: **a cena nao reagia ao cursor em lugar algum**. O que
 * parecia reacao era so a animacao temporal.
 *
 * Escutar em `window` resolve os dois lados: o texto continua selecionavel e a
 * superficie responde ao cursor em toda a area do heroi, inclusive por cima do
 * nome, onde antes nao havia nada.
 *
 * ## Por que rolagem e ponteiro vivem em `ref` e nao em estado
 *
 * Os dois mudam dezenas de vezes por segundo e sao lidos dentro de `useFrame`, que
 * roda por quadro de qualquer forma. Em `useState`, cada movimento do mouse
 * dispararia uma renderizacao do React cujo unico efeito seria passar um numero
 * adiante — trabalho descartado. Em `ref`, o valor chega ao shader sem passar pela
 * reconciliacao.
 *
 * `active` e a excecao: e booleano, muda poucas vezes por visita e precisa
 * re-renderizar para trocar o modo do laco de render.
 */

import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Vector2 } from 'three';

export interface HeroInput {
  /** Posicao do ponteiro normalizada em [-1, 1], origem no centro da janela. */
  readonly pointer: MutableRefObject<Vector2>;
  /** Progresso de rolagem do heroi em [0, 1]. */
  readonly scroll: MutableRefObject<number>;
  /**
   * Se o heroi ainda esta em vista.
   *
   * Quando sai, o laco de render entra em modo sob demanda: manter uma cena de
   * shader a 60 quadros por segundo para ninguem ver e o tipo de desperdicio que
   * derruba bateria de notebook durante a leitura do resto da pagina.
   */
  readonly active: boolean;
}

/**
 * Altura, em fracoes de janela, em que a rolagem completa o efeito.
 *
 * Uma janela: o efeito acompanha a saida do heroi e termina quando ele sai de
 * vista. Amarrar ao documento inteiro tornaria a mudanca imperceptivel.
 */
const SCROLL_SPAN_IN_VIEWPORTS = 1;

/**
 * Margem antes de considerar o heroi fora de vista.
 *
 * Vinte por cento alem da janela: desligar exatamente na borda produziria religa e
 * desliga a cada pequeno movimento de rolagem em torno do limite.
 */
const ACTIVE_MARGIN = 1.2;

export function useHeroInput(): HeroInput {
  const pointer = useRef(new Vector2(0, 0));
  const scroll = useRef(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      // Mesma convencao do React Three Fiber: X cresce para a direita, Y cresce
      // para cima. Sem inverter Y, o relevo sobe quando o cursor desce.
      pointer.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      );
    };

    let frame = 0;

    const readScroll = () => {
      frame = 0;
      const span = window.innerHeight * SCROLL_SPAN_IN_VIEWPORTS;
      scroll.current =
        span <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / span));

      const stillVisible = window.scrollY < window.innerHeight * ACTIVE_MARGIN;

      // Só chama `setActive` na transicao: chamar com o mesmo valor a cada evento
      // de rolagem faria o React reconciliar de graca.
      setActive((previous) =>
        previous === stillVisible ? previous : stillVisible,
      );
    };

    const onScroll = () => {
      // Coalesce por quadro: o evento de rolagem pode disparar varias vezes entre
      // duas pinturas, e ler `scrollY` mais de uma vez por quadro nao acrescenta
      // informacao.
      if (frame === 0) {
        frame = requestAnimationFrame(readScroll);
      }
    };

    readScroll();

    // `passive: true` promete que nenhum destes chama `preventDefault`, o que
    // permite ao navegador manter a rolagem no fio de composicao.
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frame !== 0) {
        cancelAnimationFrame(frame);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return { pointer, scroll, active };
}
