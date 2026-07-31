/**
 * Ticker unico (requisito 10.12).
 *
 * Lenis, GSAP e o laco de render do canvas compartilham **um** callback de
 * `requestAnimationFrame`, nesta ordem.
 *
 * Por que isso e um requisito e nao um detalhe: dois `requestAnimationFrame`
 * concorrentes nao tem ordem garantida entre si. Se o Lenis atualizar a posicao
 * de scroll depois de a cena ter lido o progresso do quadro, a camera fica um
 * quadro atras do texto. O sintoma e um tremor sutil que ninguem consegue
 * reproduzir sob demanda e que some quando se tenta filmar — a causa e sempre
 * ordem de laco.
 *
 * A ordem escolhida segue o fluxo do dado: scroll suavizado (Lenis) alimenta o
 * progresso das seccoes (ScrollTrigger), que alimenta o estado da cena, que o
 * renderizador consome.
 */

/** Assinatura minima de quem participa do ticker. */
export type TickerParticipant = (timeMs: number) => void;

export interface TickerHandle {
  /** Remove o callback do ticker. Chamar duas vezes e seguro. */
  stop(): void;
  /** Quantidade de participantes registrados; usado em teste e diagnostico. */
  readonly size: number;
}

/** Dependencias injetadas, para que o ticker seja testavel sem navegador. */
export interface TickerDeps {
  /** `gsap.ticker.add`, ou equivalente. Recebe tempo em segundos. */
  add(callback: (timeSeconds: number) => void): void;
  remove(callback: (timeSeconds: number) => void): void;
  /**
   * Desliga a compensacao de atraso do GSAP.
   *
   * Com `lagSmoothing` ativo, o GSAP finge que o tempo nao passou apos um travamento
   * longo. Isso e desejavel para animacao independente, mas aqui produziria
   * divergencia entre o tempo do scroll e o tempo da cena justamente no momento
   * em que o dispositivo esta sob carga — quando a sincronia mais importa.
   */
  lagSmoothing(value: number): void;
}

/**
 * Instala os participantes em um unico callback.
 *
 * @param participants executados em ordem, a cada quadro, com tempo em
 * milissegundos. A ordem do array e a ordem de execucao.
 */
export function installTicker(
  deps: TickerDeps,
  participants: readonly TickerParticipant[],
): TickerHandle {
  deps.lagSmoothing(0);

  const tick = (timeSeconds: number): void => {
    const timeMs = timeSeconds * 1000;

    for (const participant of participants) {
      // Um participante que lanca nao pode derrubar os demais: se a cena falhar,
      // o scroll precisa continuar funcionando, porque scroll travado deixa a
      // pagina inutilizavel enquanto uma cena quebrada apenas deixa de animar.
      try {
        participant(timeMs);
      } catch {
        // Silencioso de proposito: um erro por quadro geraria milhares de linhas
        // de log e esconderia a causa. O SceneErrorBoundary por view reporta.
      }
    }
  };

  deps.add(tick);

  let stopped = false;

  return {
    get size() {
      return participants.length;
    },
    stop() {
      if (stopped) {
        return;
      }
      stopped = true;
      deps.remove(tick);
    },
  };
}
