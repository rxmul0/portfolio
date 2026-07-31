'use client';

/**
 * Plano em perspectiva sob a esfera: ancora a cena e da nocao de chao.
 *
 * ## Por que existe
 *
 * A esfera sozinha flutua em preto sem referencia de escala nem de profundidade. O
 * plano inclinado resolve as duas coisas com uma malha barata — e o mesmo truque
 * de um grid de horizonte, que o olho le como espaco imediatamente.
 *
 * ## O que o shader faz
 *
 * Deslocamento vertical por FBM, mais atenuacao radial: a onda tem amplitude cheia
 * perto do centro e desaparece nas bordas. Sem a atenuacao, a grade termina num
 * recorte reto que denuncia a extensao do plano e destroi a ilusao de continuidade.
 *
 * A opacidade cai com a distancia no fragment shader, o que substitui neblina de
 * cena. `fog` exigiria material com iluminacao e mais uniformes para o mesmo efeito.
 *
 * ## Reacao ao ponteiro e ao scroll
 *
 * O ponteiro desloca a amostragem do ruido, como na esfera, para os dois se moverem
 * de forma coerente. O scroll levanta a amplitude: descer a pagina agita a
 * superficie, o que da continuidade entre o heroi e o resto do documento sem
 * precisar de biblioteca de scroll ligada a cena.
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
uniform vec2 uPointer;

varying float vFade;
varying float vHeight;

${NOISE_GLSL}

void main() {
  vec3 p = position;

  // O plano nasce no XY e e rotacionado na cena; por isso a onda vai no z local.
  vec2 samplePoint = p.xy * uFrequency + uPointer * 0.6 + vec2(0.0, uTime * 0.25);

  float noise = fbm(vec3(samplePoint, uTime * 0.08));

  // Atenuacao radial: 1 no centro, 0 na borda. Curva suave em vez de divisao
  // linear, para a transicao nao ter quina no ponto em que zera.
  float distanceFromCenter = length(p.xy) / 9.0;
  float falloff = 1.0 - smoothstep(0.15, 1.0, distanceFromCenter);

  float height = (noise - 0.5) * 2.0 * uAmplitude * falloff;
  p.z += height;

  vHeight = height / max(uAmplitude, 0.0001);
  vFade = falloff;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uDissolve;

varying float vFade;
varying float vHeight;

void main() {
  // As cristas ficam mais visiveis que os vales: sem isso a grade tem densidade
  // uniforme e a onda desaparece na leitura.
  float crest = clamp(vHeight * 0.5 + 0.5, 0.0, 1.0);
  float alpha = uOpacity * vFade * (0.35 + crest * 0.65);

  // O chao desaparece antes da esfera, e nao junto: sumir os dois no mesmo ritmo
  // achata a cena no meio da transicao. Perdendo o chao primeiro, a esfera fica
  // solta no escuro pouco antes de se desfazer.
  alpha *= 1.0 - smoothstep(0.1, 0.75, uDissolve);

  gl_FragColor = vec4(uColor, alpha);
}
`;

interface PerspectiveGridProps {
  readonly input: HeroInput;
  readonly reducedMotion: boolean;
  readonly color: string;
}

/** Amplitude em repouso e no fim da rolagem, em unidades de cena. */
const AMPLITUDE_AT_REST = 0.34;
const AMPLITUDE_AT_SCROLL_END = 0.95;

export function PerspectiveGrid({
  input,
  reducedMotion,
  color,
}: PerspectiveGridProps) {
  const materialRef = useRef<ShaderMaterial>(null);
  const smoothPointer = useRef(new Vector2(0, 0));
  const amplitude = useRef(AMPLITUDE_AT_REST);
  const smoothDissolve = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: AMPLITUDE_AT_REST },
      uFrequency: { value: 0.42 },
      uDissolve: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uColor: { value: new Color(color) },
      uOpacity: { value: 0.5 },
    }),
    [color],
  );

  useFrame((state, delta) => {
    const material = materialRef.current;

    if (!material) {
      return;
    }

    const target = input.pointer.current;

    smoothPointer.current.x = MathUtils.damp(
      smoothPointer.current.x,
      target.x,
      2.4,
      delta,
    );
    smoothPointer.current.y = MathUtils.damp(
      smoothPointer.current.y,
      target.y,
      2.4,
      delta,
    );

    material.uniforms.uPointer!.value = smoothPointer.current;

    const scroll = input.scroll.current;

    // A amplitude tambem e amortecida: ligada direto ao scroll, ela pularia junto
    // com a rolagem por roda do mouse, que chega em degraus e nao continuamente.
    const amplitudeTarget = MathUtils.lerp(
      AMPLITUDE_AT_REST,
      AMPLITUDE_AT_SCROLL_END,
      scroll,
    );

    amplitude.current = MathUtils.damp(
      amplitude.current,
      amplitudeTarget,
      2.6,
      delta,
    );
    material.uniforms.uAmplitude!.value = amplitude.current;

    smoothDissolve.current = MathUtils.damp(
      smoothDissolve.current,
      scroll,
      4.5,
      delta,
    );
    material.uniforms.uDissolve!.value = smoothDissolve.current;

    if (!reducedMotion) {
      material.uniforms.uTime!.value = state.clock.elapsedTime;
    }
  });

  return (
    // Inclinado para tras e recuado: a grade sai de baixo da esfera e corre para o
    // horizonte, em vez de aparecer como um retangulo atras dela.
    <mesh position={[0, -1.55, -1.2]} rotation={[-Math.PI / 2.35, 0, 0]}>
      <planeGeometry args={[18, 18, 56, 56]} />
      <shaderMaterial
        depthWrite={false}
        fragmentShader={FRAGMENT_SHADER}
        ref={materialRef}
        transparent
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        wireframe
      />
    </mesh>
  );
}
