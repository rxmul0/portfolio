'use client';

/**
 * Rolagem suavizada e ticker unico (requisitos 10.9 a 10.12, 16.6).
 *
 * O que este componente **nao** faz e mais importante que o que faz:
 *
 * - Nao sequestra a rolagem. Sem ancoragem obrigatoria de seccao, sem bloqueio
 *   durante animacao, sem reposicionamento por iniciativa propria. Roda, barra,
 *   trackpad e teclas de pagina continuam com o comportamento padrao.
 * - Nao roda sob movimento reduzido. Nesse caso o Lenis simplesmente nao e
 *   instanciado e a rolagem nativa do navegador assume, que e exatamente o que a
 *   preferencia pede.
 * - Nao anima nada por conta propria. Ele apenas alimenta o progresso; quem
 *   deriva estado de cena e o SceneStore.
 *
 * O import do Lenis e dinamico para manter a biblioteca fora do JavaScript
 * inicial: quem navega com movimento reduzido nunca baixa esse pacote.
 */

import { useEffect, type ReactNode } from 'react';

import { useA11y } from '@/components/A11yProvider';
import { LENIS_MAX_INERTIA_MS } from '@/lib/constants';

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { prefs } = useA11y();

  useEffect(() => {
    // Preferencia do visitante prevalece: rolagem nativa, sem biblioteca.
    if (prefs.reducedMotion) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      try {
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
          await Promise.all([
            import('lenis'),
            import('gsap'),
            import('gsap/ScrollTrigger'),
          ]);

        if (cancelled) {
          return;
        }

        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          // Convertido para segundos: a inercia precisa terminar dentro do teto
          // do projeto, medido do ultimo evento de entrada.
          duration: LENIS_MAX_INERTIA_MS / 1000,
          // Sem snap e sem orientacao travada: o visitante para onde quiser.
          smoothWheel: true,
          syncTouch: false,
        });

        const { installTicker } = await import('@/lib/scroll/ticker');

        const handle = installTicker(
          {
            add: (callback) => gsap.ticker.add(callback),
            remove: (callback) => gsap.ticker.remove(callback),
            lagSmoothing: (value) => gsap.ticker.lagSmoothing(value),
          },
          [
            // Ordem deliberada: scroll suavizado primeiro, progresso depois.
            (timeMs) => lenis.raf(timeMs),
            () => ScrollTrigger.update(),
          ],
        );

        cleanup = () => {
          handle.stop();
          lenis.destroy();
        };
      } catch {
        // Falha de carregamento do pacote de rolagem nao pode remover conteudo:
        // a rolagem nativa continua funcionando e a pagina segue utilizavel.
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [prefs.reducedMotion]);

  return <>{children}</>;
}
