/**
 * Tiers de qualidade, capacidades de dispositivo e amostras de performance.
 *
 * Principio estrutural: **qualidade e negociada, nao fixa**. O `PerfGovernor`
 * escolhe o tier a partir das capacidades do dispositivo e do que ele mede em
 * tempo real; a cena apenas consome `QualitySettings`. Nenhum componente decide
 * qualidade por conta propria — se decidisse, a degradacao ficaria inconsistente
 * entre views e o orcamento de draw calls deixaria de ser verificavel.
 *
 * Estes tipos existem separados do estado de cena porque respondem a perguntas
 * diferentes: `SceneState` responde "o que mostrar neste ponto da leitura",
 * `QualitySettings` responde "com quanto esforco de GPU posso mostrar".
 */

/**
 * T0 = fallback estatico (poster, sem WebGL), T3 = maximo.
 *
 * T0 nao e erro: e um estado de operacao legitimo. O site e completo em DOM, o 3D
 * e aditivo, e movimento reduzido tambem resolve para um tier sem movimento
 * ambiente.
 */
export type QualityTier = 'T0' | 'T1' | 'T2' | 'T3';

/**
 * Capacidades observadas do dispositivo, coletadas uma vez no boot.
 *
 * Todos os campos sao sinais de capacidade tecnica, nunca de identidade:
 * nenhuma impressao digital de navegador, nenhum identificador persistente.
 * `deviceMemoryGb` e anulavel porque a API nao existe em todo navegador — tratar
 * ausencia como zero levaria a degradar sem motivo.
 */
export interface DeviceCapabilities {
  webgl2: boolean;
  devicePixelRatio: number;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number;
  /** ponteiro grosso (toque): sinal de que orbit por mouse nao se aplica */
  coarsePointer: boolean;
  /** economia de dados solicitada pelo visitante; e preferencia, nao limitacao */
  saveData: boolean;
  maxTextureSize: number;
}

/**
 * Uma amostra de frame. Deliberadamente minima: mais campos convidariam a
 * heuristicas nao deterministicas dentro do governor, que precisa ser testavel
 * por sequencia de amostras.
 */
export interface PerfSample {
  timestampMs: number;
  frameMs: number;
}

/**
 * Configuracao de render resolvida a partir do tier.
 *
 * `maxDrawCalls` e o teto compartilhado pelas views ativas — e o mesmo numero que
 * o `ViewManager` usa para decidir o que renderizar. `shadowMap` mantem a uniao
 * como capacidade do tipo, mas a decisao de projeto e desligar mapas de sombra em
 * todos os tiers: sombra custa passe extra e nao ajuda a legibilidade de um
 * diagrama.
 */
export interface QualitySettings {
  /** faixa de razao de pixels: [minimo, maximo] */
  dpr: [min: number, max: number];
  antialias: boolean;
  bloom: boolean;
  grain: 'animated' | 'static' | 'off';
  shadowMap: false | 'basic' | 'soft';
  maxInstancedPulses: number;
  maxDrawCalls: number;
}
