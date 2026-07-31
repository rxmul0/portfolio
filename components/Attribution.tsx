/**
 * Cadeia de Atribuicao: cliente -> papel -> entregue via consultoria (DA-09).
 *
 * Renderizada **antes do titulo do projeto** na ordem do documento e em tamanho
 * de leitura, nunca em nota de pe (requisitos 2.6, 4.2).
 *
 * ## Por que o papel entrou aqui
 *
 * Antes eram duas linhas: a atribuicao e, tres elementos abaixo, o papel. Isso
 * espalhava uma unica informacao — "quem contratou, quem entregou, o que eu fiz
 * lá" — por dois pontos do bloco, e ainda fazia o nome da consultoria aparecer com
 * o mesmo peso visual do cliente. Numa linha só, a hierarquia fica explicita: o
 * cliente e o papel sao o assunto, a consultoria e a procedencia.
 *
 * A cadeia continua completa. O que mudou foi a distribuicao de enfase, nao o
 * conteudo: nenhum elo saiu.
 *
 * O nome do cliente sai identico nas duas rotas, sem traducao (requisito 4.7) —
 * por isso `client` e `deliveredBy` sao strings simples, nao texto localizado.
 */

interface AttributionProps {
  /** Nome do cliente final, ou descricao de setor quando anonimizado. */
  readonly client: string;
  /** Quem entregou o projeto, ex.: "Alest Consultoria". */
  readonly deliveredBy: string;
  /** Expressao de entrega localizada, ex.: "via Alest Consultoria". */
  readonly deliveredViaLabel: string;
  /** Funcao exercida, no idioma corrente. */
  readonly role: string;
}

export function Attribution({
  client,
  deliveredBy,
  deliveredViaLabel,
  role,
}: AttributionProps) {
  /**
   * A expressao do dicionario ja cita a consultoria ("via Alest Consultoria").
   * Quando `deliveredBy` diverge desse texto — caso de um projeto entregue por
   * outra parte — o nome real e acrescentado para que a cadeia continue completa
   * em vez de silenciosamente errada.
   */
  const showsDeliveredBy = !deliveredViaLabel.includes(deliveredBy);

  return (
    <p className="attribution">
      <span className="attribution-client">{client}</span>
      <span className="attribution-role">{role}</span>
      <span className="attribution-via">
        {deliveredViaLabel}
        {showsDeliveredBy ? ` ${deliveredBy}` : ''}
      </span>
    </p>
  );
}
