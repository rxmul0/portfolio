'use client';

/**
 * Revelacao por entrada no viewport, com escalonamento.
 *
 * ## A regra que este componente nunca quebra
 *
 * O estado final e o **estado padrao do documento**. O estado inicial (deslocado
 * e transparente) e aplicado por JavaScript, no efeito, e nunca no HTML. A
 * consequencia importa: sem JavaScript, sem WebGL ou com o pacote falhando, o
 * conteudo aparece normalmente. Um portfolio que esconde o proprio texto quando a
 * animacao falha nao tem conteudo — tem promessa de conteudo.
 *
 * ## Por que IntersectionObserver e nao scroll listener
 *
 * O observador roda fora da thread de layout e nao dispara a cada pixel. Um
 * listener de scroll fazendo `getBoundingClientRect` por elemento e a causa mais
 * comum de travamento em pagina longa — e esta pagina tem varias seccoes.
 *
 * ## Movimento reduzido
 *
 * Nao ha animacao alguma: o efeito nem aplica o estado inicial. O elemento nasce
 * e permanece no estado final.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { useA11y } from '@/components/A11yProvider';
import { CASCADE_MAX_TOTAL_MS } from '@/lib/constants';
import { staggerDelays } from '@/lib/cascade/stagger';

interface RevealProps {
  readonly children: ReactNode;
  /**
   * Posicao do elemento no grupo, para escalonamento. Elementos com o mesmo
   * `groupSize` e indices diferentes entram em sequencia.
   */
  readonly index?: number;
  readonly groupSize?: number;
  /** Duracao total do grupo; limitada pelo teto do projeto. */
  readonly totalMs?: number;
  readonly as?: 'div' | 'li' | 'article' | 'section' | 'span';
  readonly className?: string;
}

export function Reveal({
  children,
  index = 0,
  groupSize = 1,
  totalMs = 600,
  as: Tag = 'div',
  className,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const { prefs } = useA11y();

  /**
   * Comeca `true` de proposito.
   *
   * A primeira renderizacao no cliente precisa casar com o HTML do build, que
   * mostra o conteudo. Marcar como revelado desde o inicio evita divergencia de
   * hidratacao; o efeito rebaixa para o estado inicial logo depois, antes da
   * pintura, quando ha motivo para animar.
   */
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const element = ref.current;

    if (!element || prefs.reducedMotion) {
      return;
    }

    if (typeof IntersectionObserver !== 'function') {
      // Navegador sem suporte: mantem o conteudo visivel em vez de nunca revelar.
      return;
    }

    // Se o elemento ja esta na tela no carregamento, nao vale esconder para
    // depois mostrar: isso produz um piscar que chama atencao para si.
    const rect = element.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.85;

    if (alreadyVisible) {
      return;
    }

    setRevealed(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
          }
        }
      },
      // Margem negativa na base: revela quando o elemento entra de fato na
      // leitura, nao no instante em que toca a borda da tela.
      { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [prefs.reducedMotion]);

  const delays = staggerDelays(Math.max(groupSize, 1), {
    totalMs: Math.min(totalMs, CASCADE_MAX_TOTAL_MS),
    ease: 'easeOut',
    from: 'start',
  });

  const delayMs = delays[Math.min(index, delays.length - 1)] ?? 0;

  return (
    <Tag
      ref={ref as never}
      className={[className, 'reveal', revealed ? 'is-revealed' : '']
        .filter(Boolean)
        .join(' ')}
      style={{ ['--reveal-delay' as string]: `${delayMs}ms` }}
    >
      {children}
    </Tag>
  );
}
