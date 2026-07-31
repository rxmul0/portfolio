'use client';

/**
 * Cena do heroi: esfera organica sobre plano em perspectiva, que se desfaz na rolagem.
 *
 * ## O que ela e, e o que deliberadamente nao e
 *
 * Nao carrega informacao. Toda informacao do site esta no DOM; se esta cena nunca
 * montar, nada e perdido — por isso o canvas e `aria-hidden` e o pacote entra por
 * importacao dinamica, fora do JavaScript inicial.
 *
 * ## Composicao
 *
 * Dois shaders, um proposito cada. A esfera e o foco e reage ao ponteiro; o plano
 * ancora a base e da escala. Ambos amostram o **mesmo** ruido de `shaders/noise`, o
 * que faz os movimentos parecerem parte do mesmo material em vez de dois efeitos
 * empilhados.
 *
 * Na rolagem os dois se desfazem, em tempos diferentes de proposito: o chao sai
 * antes, deixando a esfera solta no escuro pouco antes de ela romper. Sumir juntos
 * achata a cena no meio da transicao.
 *
 * ## Por que a cena inteira e funcao da rolagem
 *
 * Nao ha animacao com estado: a forma e uma funcao pura do progresso. Voltar a rolar
 * para cima reconstroi tudo sem nada a rebobinar, e rolar rapido nos dois sentidos
 * nao consegue dessincronizar estado nenhum — nao existe estado.
 *
 * ## Movimento reduzido
 *
 * Sem animacao temporal, e o laco entra em modo sob demanda com pintura garantida. A
 * forma permanece deformada e a dissolucao por rolagem continua valendo: ela responde
 * a uma acao direta do visitante, nao e movimento autonomo. Esconder a cena seria
 * remover conteudo visual, e a preferencia pede ausencia de movimento.
 */

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

import { useA11y } from '@/components/A11yProvider';
import { DEFAULT_PALETTE } from '@/content/palette';
import { OrganicOrb } from '@/three/OrganicOrb';
import { PerspectiveGrid } from '@/three/PerspectiveGrid';
import { useHeroInput } from '@/three/useHeroInput';

/**
 * Mantem a cena pintada quando o laco de render esta sob demanda.
 *
 * `frameloop="demand"` nao desenha nada por conta propria: espera alguem chamar
 * `invalidate()`. Sem isso a cena ficava invisivel para quem tem movimento reduzido
 * ativado — nao "parada", **ausente**, que e o oposto do que a preferencia pede.
 *
 * A invalidacao inicial acontece em dois quadros encadeados porque a primeira pode
 * ocorrer antes de o canvas receber a medida final do contentor, e um quadro pintado
 * com tamanho zero fica preto.
 *
 * O laco de amortecimento continua rodando enquanto a rolagem ou o ponteiro nao
 * assentam: sem isso, sob movimento reduzido, a esfera congelaria a meio caminho da
 * dissolucao em vez de chegar ao estado correspondente a posicao atual da pagina.
 */
function OnDemandPainter() {
  const invalidate = useThree((state) => state.invalidate);

  /**
   * Quadros ainda devidos.
   *
   * Invalidar apenas no evento nao basta: o amortecimento de ponteiro e de
   * dissolucao converge ao longo de varios quadros, e depois do ultimo evento de
   * rolagem nao haveria mais quadro nenhum — a esfera congelaria a meio caminho, num
   * estado que nao corresponde a posicao da pagina.
   *
   * Quarenta e cinco quadros equivalem a cerca de 0,75 s em 60 Hz, com folga sobre o
   * tempo de convergencia do coeficiente de amortecimento mais lento em uso.
   */
  const owedFrames = useRef(0);

  useFrame(() => {
    if (owedFrames.current > 0) {
      owedFrames.current -= 1;
      invalidate();
    }
  });

  useEffect(() => {
    const request = () => {
      owedFrames.current = 45;
      invalidate();
    };

    // Dois quadros encadeados no inicio: a primeira pintura pode ocorrer antes de o
    // canvas receber a medida final do contentor, e um quadro com tamanho zero fica
    // preto.
    let raf = requestAnimationFrame(() => {
      invalidate();
      raf = requestAnimationFrame(request);
    });

    window.addEventListener('resize', request, { passive: true });
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('pointermove', request, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', request);
      window.removeEventListener('scroll', request);
      window.removeEventListener('pointermove', request);
    };
  }, [invalidate]);

  return null;
}

export default function HeroScene() {
  const { prefs } = useA11y();
  const input = useHeroInput();
  const reducedMotion = prefs.reducedMotion;

  /**
   * Laco continuo apenas quando faz diferenca.
   *
   * Fora de vista, ou sob movimento reduzido, o modo sob demanda evita manter uma
   * cena de shader a 60 quadros por segundo para ninguem ver — desperdicio que
   * aparece na bateria de quem le o resto da pagina.
   */
  const continuous = !reducedMotion && input.active;

  return (
    <Canvas
      // Canvas decorativo: fora da arvore de acessibilidade e sem foco.
      aria-hidden="true"
      tabIndex={-1}
      camera={{ position: [0, 0.35, 4.2], fov: 42 }}
      // Teto de razao de pixels: em tela de alta densidade, renderizar em 3x
      // triplica o custo de preenchimento sem ganho visivel numa malha em wireframe.
      dpr={[1, 1.6]}
      frameloop={continuous ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <OrganicOrb
        colorHigh={DEFAULT_PALETTE.accent}
        colorLow={DEFAULT_PALETTE.edgeBase}
        input={input}
        reducedMotion={reducedMotion}
      />

      <PerspectiveGrid
        color={DEFAULT_PALETTE.accent}
        input={input}
        reducedMotion={reducedMotion}
      />

      {/*
       * O pintor sob demanda só faz sentido com movimento reduzido **e** o herói em
       * vista. Fora de vista, pintar a cada evento de rolagem gastaria GPU desenhando
       * uma cena que ninguém está olhando — o quadro congelado serve.
       */}
      {reducedMotion && input.active ? <OnDemandPainter /> : null}
    </Canvas>
  );
}
