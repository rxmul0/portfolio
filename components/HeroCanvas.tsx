'use client';

/**
 * Fronteira de carregamento da cena do heroi.
 *
 * Existe separado de `HeroScene` por um motivo estrutural: e aqui que o pacote de
 * WebGL fica atras de `dynamic` com `ssr: false`. Sem essa fronteira, `three` e
 * `@react-three/fiber` entrariam no JavaScript inicial de todas as rotas e o
 * orcamento de 150 KB iria embora antes de o visitante ver qualquer coisa.
 *
 * Tres caminhos de degradacao, todos terminando em pagina utilizavel:
 *
 * 1. **Sem WebGL** — a cena nao e montada e a regiao mantem o fundo estatico.
 * 2. **Movimento reduzido** — a cena monta, mas em pose parada.
 * 3. **Falha ou lentidao no carregamento do pacote** — o `loading` permanece.
 *
 * Em nenhum deles o texto do heroi e afetado: ele e HTML irmao, nao filho deste
 * componente.
 */

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

/** Se o navegador oferece contexto WebGL utilizavel. */
function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ?? canvas.getContext('webgl'),
    );
  } catch {
    return false;
  }
}

const HeroScene = dynamic(() => import('@/three/HeroScene'), {
  ssr: false,
  loading: () => null,
});

export function HeroCanvas() {
  /**
   * Comeca `false` e nao `null`.
   *
   * A deteccao exige `document`, que nao existe no build. Comecar em `false`
   * garante que o HTML estatico nunca contenha marcacao de canvas — a montagem
   * acontece no efeito, apos a primeira pintura do texto do heroi.
   */
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    setCanRender(detectWebGL());
  }, []);

  if (!canRender) {
    return null;
  }

  return <HeroScene />;
}
