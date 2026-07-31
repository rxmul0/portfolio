/**
 * Primitivas espaciais compartilhadas entre a Topologia (posicoes de no) e a
 * cena (posicao e alvo de camera).
 *
 * Vivem em modulo proprio porque nenhum dos dois dominios e dono delas: se
 * ficassem em `topology.ts`, a cena passaria a depender de topologia so para
 * descrever a camera.
 */

/** Ponto ou vetor no espaco normalizado da cena. Sem metodos: e dado, nao objeto. */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * Caixa alinhada aos eixos, usada como limite declarado.
 *
 * Aparece em `ResolvedTopology.bounds` (volume normalizado do grafo) e nos
 * limites de camera da coreografia, que o requisito 10.7 exige que sejam
 * declarados no dado e nao inferidos em runtime.
 */
export interface Vec3Bounds {
  readonly min: Vec3;
  readonly max: Vec3;
}
