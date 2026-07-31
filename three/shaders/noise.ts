/**
 * Ruido procedural em GLSL, compartilhado pelos shaders do heroi.
 *
 * ## Por que ruido proprio e nao simplex de biblioteca
 *
 * A implementacao classica de simplex noise em GLSL (Ashima/Gustavson) tem
 * qualidade melhor, mas e codigo de terceiros com licenca propria que passaria a
 * viver colado dentro do shader. Value noise com interpolacao suave e algumas
 * oitavas de FBM produz, num deslocamento de vertice, um resultado
 * indistinguivel a olho — e ninguem esta olhando o espectro de frequencia de uma
 * esfera que ondula atras de um titulo.
 *
 * ## Por que e uma string e nao um arquivo `.glsl`
 *
 * Importar `.glsl` exigiria um carregador no Webpack e no Vitest, ou seja, duas
 * configuracoes a manter para ganhar realce de sintaxe. Como string em TypeScript,
 * o trecho e importavel de qualquer lugar sem tocar em build.
 *
 * ## Determinismo
 *
 * `hash31` nao usa nenhuma fonte de aleatoriedade: dada a mesma posicao, o
 * resultado e o mesmo em qualquer GPU, sempre. Isso importa para regressao visual
 * — um heroi que muda de forma a cada carregamento nao pode ser comparado com
 * captura de tela.
 */

/**
 * Funcoes de ruido, para prefixar em qualquer shader.
 *
 * Expõe `fbm(vec3)`, que devolve valores aproximadamente em [0, 1].
 */
export const NOISE_GLSL = /* glsl */ `
// Hash de posicao para escalar. As constantes sao numeros irracionais truncados:
// qualquer valor sem relacao racional entre si serve, o objetivo e apenas destruir
// a correlacao entre coordenadas vizinhas.
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

// Value noise trilinear com suavizacao de Hermite. A curva aplicada em "u" e o que
// remove o aspecto de blocos que a interpolacao linear pura deixaria.
float valueNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

// Tres oitavas. A quarta custaria oito chamadas de hash por vertice e a diferenca
// nao aparece na amplitude de deslocamento usada aqui.
float fbm(vec3 p) {
  float sum = 0.0;
  float amplitude = 0.5;

  for (int octave = 0; octave < 3; octave += 1) {
    sum += amplitude * valueNoise(p);
    // 2.02 em vez de 2.0: a razao exata alinha os maximos das oitavas na mesma
    // posicao e produz um padrao visivelmente repetido.
    p *= 2.02;
    amplitude *= 0.5;
  }

  return sum;
}
`;
