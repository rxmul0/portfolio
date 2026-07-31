/**
 * Marca do site: o glifo de convergencia.
 *
 * ## O conceito
 *
 * Tres tracos entram pela esquerda em alturas diferentes, convergem num no solido e
 * saem como um unico traco a direita. E a forma mais curta de desenhar o que ele faz
 * profissionalmente: sistemas dispersos atravessando um ponto de integracao e saindo
 * como um contrato so.
 *
 * ## Por que nao o monograma
 *
 * A primeira versao era "RR". Monograma de iniciais e a escolha padrao justamente
 * porque nao exige decisao nenhuma: nao diz nada sobre a pessoa alem do nome, que ja
 * esta escrito ao lado em corpo 5rem no heroi. Um glifo com ideia usa o mesmo espaco
 * para acrescentar informacao em vez de repetir.
 *
 * ## Por que um componente, e nao apenas o arquivo do favicon
 *
 * O mesmo desenho aparece na barra superior e na aba do navegador. Com duas copias,
 * ajustar a curvatura em um lugar deixaria o outro atras — e ninguem percebe que o
 * favicon divergiu do logo, porque os dois nunca aparecem juntos na mesma tela.
 *
 * O arquivo `app/icon.svg` e a excecao inevitavel: a convencao do Next exige um
 * arquivo estatico, que nao pode importar deste modulo. O comentario la registra a
 * dependencia.
 */

interface MarkProps {
  /** Lado do glifo em pixels. */
  readonly size?: number;
  /** Rotulo acessivel. Ausente quando um texto vizinho ja nomeia o link. */
  readonly label?: string;
}

export function Mark({ size = 30, label }: MarkProps) {
  const decorative = label === undefined;

  return (
    <svg
      className="mark"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      // Decorativo quando ha texto ao lado; nomeado quando esta sozinho. Marcar como
      // imagem sem rotulo, ou como decorativo tendo de ser lido, sao os dois erros
      // comuns aqui.
      {...(decorative
        ? { 'aria-hidden': true, focusable: 'false' as const }
        : { role: 'img', 'aria-label': label })}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth={2.4}
      >
        {/*
         * Os dois fluxos externos entram retos e só curvam perto do nó. Curvar desde
         * a borda faria três arcos paralelos, que leem como onda; o trecho reto no
         * início é o que dá a leitura de convergência.
         */}
        <path d="M4 8 H9 C13 8 12.5 16 16.4 16" />
        <path d="M4 16 H16.4" />
        <path d="M4 24 H9 C13 24 12.5 16 16.4 16" />

        {/* Saída única. Mais longa que as entradas: assimetria dá direção ao glifo. */}
        <path d="M22 16 H28" />
      </g>

      {/* O nó. Sólido, e o único elemento preenchido: é onde o olho pousa. */}
      <circle cx="19.2" cy="16" r="2.9" fill="currentColor" />
    </svg>
  );
}
