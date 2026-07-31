'use client';

/**
 * Esfera organica: o foco visual do heroi.
 *
 * ## Como a forma acontece
 *
 * A geometria e um icosaedro subdividido — nao uma `sphereGeometry`. A esfera UV
 * concentra vertices nos polos e os rareia no equador, entao o deslocamento por
 * ruido apareceria com resolucao desigual, com artefato visivel exatamente no topo.
 * O icosaedro tem distribuicao praticamente uniforme.
 *
 * O deslocamento roda no **vertex shader**. Fazer o mesmo em JavaScript exigiria
 * reescrever o buffer de posicoes a cada quadro e reenviar para a GPU: com 5 mil
 * vertices isso e trabalho de CPU e trafego de barramento por quadro, para um
 * resultado identico.
 *
 * ## Reacao ao ponteiro
 *
 * O ponteiro nao empurra a malha diretamente. Ele desloca a **posicao de amostragem
 * do ruido**, o que faz a superficie parecer fluir na direcao do cursor em vez de
 * afundar sob ele. Amassar a esfera na direcao do mouse foi a primeira tentativa e
 * lia como um balao sendo apertado, nao como algo vivo.
 *
 * ## Dissolucao por rolagem
 *
 * Conforme a pagina desce, a esfera se desfaz; ao voltar, se reconstroi. Nao existe
 * animacao com estado por tras disso: a forma e uma **funcao pura do progresso de
 * rolagem**. Essa e a propriedade que torna o efeito reversivel sem custo — nao ha
 * o que rebobinar, nem estado que possa ficar dessincronizado se o visitante rolar
 * rapido para os dois lados.
 *
 * A direcao de espalhamento de cada vertice vem do hash da propria posicao dele.
 * Duas consequencias: nao e preciso enviar um atributo extra de direcao para a GPU, e
 * cada vertice sempre voa para o mesmo lugar, entao a reconstrucao devolve a esfera
 * exatamente como estava.
 *
 * ## Movimento reduzido
 *
 * `uTime` fica parado, mas a forma continua deformada e a dissolucao por rolagem
 * continua valendo — ela responde a uma acao direta do visitante, nao e movimento
 * autonomo. Uma esfera lisa e imovel seria perder o visual em vez de remover a
 * animacao.
 */

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, MathUtils, ShaderMaterial, Vector2 } from 'three';

import { NOISE_GLSL } from '@/three/shaders/noise';
import type { HeroInput } from '@/three/useHeroInput';

const VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uDissolve;
uniform float uScatter;
uniform vec2 uPointer;

varying float vRelief;
varying vec3 vNormalView;
varying vec3 vPositionView;

${NOISE_GLSL}

void main() {
  // Amostra na direcao radial: o ruido acompanha a superficie da esfera em vez de
  // atravessar o volume, o que manteria o relevo estatico enquanto a malha gira.
  vec3 direction = normalize(position);

  // O ponteiro empurra a janela de amostragem, nao os vertices.
  vec3 samplePoint = direction * uFrequency
    + vec3(uPointer * 0.9, uTime * 0.18);

  float noise = fbm(samplePoint);

  // Centrado em zero para o relevo crescer e afundar em relacao ao raio original,
  // em vez de apenas inflar a esfera.
  float relief = (noise - 0.5) * 2.0 * uAmplitude;

  // A superficie fervilha antes de romper: o relevo cresce na primeira metade da
  // dissolucao. Sem isso a esfera se parte ainda lisa, o que parece corte e nao
  // desintegracao.
  relief *= 1.0 + uDissolve * 1.6;

  vec3 displaced = position + normal * relief;

  // Direcao de fuga derivada do hash da posicao. Tres amostras com deslocamentos
  // sem relacao entre si para os eixos nao ficarem correlacionados, o que faria os
  // vertices voarem todos na mesma diagonal.
  vec3 scatter = normalize(vec3(
    hash31(position * 3.1) - 0.5,
    hash31(position * 5.7 + vec3(1.3)) - 0.5,
    hash31(position * 7.3 + vec3(2.9)) - 0.5
  ));

  // Quadratico: quase nada no comeco da rolagem, ruptura franca no fim. Linear
  // faria a esfera se desmanchar antes de o visitante perceber que rolou.
  float burst = uDissolve * uDissolve;

  displaced += scatter * burst * uScatter;

  // Encolhe um pouco junto: perda de coesao, nao apenas explosao para fora.
  displaced *= 1.0 - uDissolve * 0.14;

  vRelief = relief / max(uAmplitude, 0.0001);
  vNormalView = normalize(normalMatrix * normal);

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vPositionView = viewPosition.xyz;

  gl_Position = projectionMatrix * viewPosition;
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColorLow;
uniform vec3 uColorHigh;
uniform float uOpacity;
uniform float uDissolve;

varying float vRelief;
varying vec3 vNormalView;
varying vec3 vPositionView;

void main() {
  // Fresnel: as bordas voltadas para longe da camera acendem. E o que da leitura de
  // volume num objeto em wireframe, que de outra forma pareceria plano.
  vec3 viewDirection = normalize(-vPositionView);
  float facing = abs(dot(normalize(vNormalView), viewDirection));
  float fresnel = pow(1.0 - facing, 2.2);

  // A cor segue o relevo: cristas no tom de acento, vales recuando para o fundo.
  float height = clamp(vRelief * 0.5 + 0.5, 0.0, 1.0);
  vec3 color = mix(uColorLow, uColorHigh, height);

  // O fresnel entra na opacidade, e nao na cor: somar brilho estouraria o acento
  // para branco e o heroi perderia a identidade da paleta.
  float alpha = uOpacity * (0.25 + fresnel * 0.95);

  // O desaparecimento fica para o fim: com queda linear, a esfera some antes de a
  // ruptura ser vista, e o efeito de desintegracao se perde.
  alpha *= 1.0 - smoothstep(0.35, 1.0, uDissolve);

  gl_FragColor = vec4(color, alpha);
}
`;

interface OrganicOrbProps {
  readonly input: HeroInput;
  readonly reducedMotion: boolean;
  /** Cor dos vales. */
  readonly colorLow: string;
  /** Cor das cristas. */
  readonly colorHigh: string;
  /**
   * Subdivisao do icosaedro.
   *
   * 4 rende 5 120 triangulos, que e o teto confortavel para GPU integrada de
   * celular. Cada nivel a mais quadruplica a contagem.
   */
  readonly detail?: number;
}

export function OrganicOrb({
  input,
  reducedMotion,
  colorLow,
  colorHigh,
  detail = 4,
}: OrganicOrbProps) {
  const materialRef = useRef<ShaderMaterial>(null);

  /**
   * Ponteiro suavizado.
   *
   * A posicao crua salta, e o ruido amplifica salto em tremor visivel na malha. A
   * interpolacao acontece aqui, fora do shader, porque a GPU nao tem memoria entre
   * quadros.
   */
  const smoothPointer = useRef(new Vector2(0, 0));
  const smoothDissolve = useRef(0);

  /**
   * Uniformes criados uma vez.
   *
   * Recriar o objeto a cada renderizacao faria o `ShaderMaterial` recompilar o
   * programa — travamento perceptivel, e a cada movimento do ponteiro.
   */
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.28 },
      uFrequency: { value: 1.9 },
      uDissolve: { value: 0 },
      uScatter: { value: 2.1 },
      uPointer: { value: new Vector2(0, 0) },
      uColorLow: { value: new Color(colorLow) },
      uColorHigh: { value: new Color(colorHigh) },
      uOpacity: { value: 0.9 },
    }),
    [colorLow, colorHigh],
  );

  useFrame((state, delta) => {
    const material = materialRef.current;

    if (!material) {
      return;
    }

    const target = input.pointer.current;

    // `damp` com base em delta, e nao um fator fixo por quadro: em 144 Hz um fator
    // fixo converge mais que o dobro mais rapido que em 60 Hz, e o efeito ficaria
    // preso ao monitor de quem visita.
    smoothPointer.current.x = MathUtils.damp(
      smoothPointer.current.x,
      target.x,
      3.2,
      delta,
    );
    smoothPointer.current.y = MathUtils.damp(
      smoothPointer.current.y,
      target.y,
      3.2,
      delta,
    );

    // A dissolucao tambem e amortecida: a rolagem por roda do mouse chega em
    // degraus, e ligada direto ao shader ela faria a esfera pular entre estados.
    smoothDissolve.current = MathUtils.damp(
      smoothDissolve.current,
      input.scroll.current,
      4.5,
      delta,
    );

    material.uniforms.uPointer!.value = smoothPointer.current;
    material.uniforms.uDissolve!.value = smoothDissolve.current;

    if (!reducedMotion) {
      material.uniforms.uTime!.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh>
      <icosahedronGeometry args={[1.25, detail]} />
      <shaderMaterial
        depthWrite={false}
        fragmentShader={FRAGMENT_SHADER}
        ref={materialRef}
        transparent
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        // Wireframe em vez de superficie solida: sem luz na cena, uma malha solida
        // sairia como silhueta chapada. A grade revela a deformacao.
        wireframe
      />
    </mesh>
  );
}
