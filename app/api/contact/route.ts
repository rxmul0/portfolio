/**
 * Recebe a mensagem de contato e repassa ao Discord.
 *
 * ## Por que existe um servidor no meio, em vez de o navegador chamar o webhook
 *
 * A URL de um webhook do Discord **e** a credencial. Quem tem a URL publica no
 * canal, sem autenticacao adicional. Se o `fetch` saisse do navegador, a URL
 * estaria no pacote JavaScript — legivel com dois cliques no depurador — e
 * qualquer pessoa poderia inundar o canal. Nao existe escopo, nem limite por
 * origem, nem revogacao parcial: a unica reacao possivel seria apagar o webhook e
 * criar outro.
 *
 * Com a rota no meio, o segredo fica em variavel de ambiente do servidor e nunca
 * atravessa a fronteira. O custo e que esta rota precisa de runtime — o resto do
 * site continua estatico, mas o deploy passa a exigir uma plataforma com funcoes,
 * como a Vercel, em vez de qualquer CDN com armazenamento de objeto.
 *
 * ## O que esta rota protege
 *
 * - **Corpo grande**: le como texto e mede antes de fazer `parse`. Um JSON de
 *   dezenas de megabytes nao deve chegar ao analisador.
 * - **Injecao de mencao**: `allowed_mentions: { parse: [] }` neutraliza
 *   `@everyone` escrito no corpo da mensagem. Sem isso, o formulario seria um
 *   megafone para o servidor do Discord inteiro.
 * - **Repeticao**: janela por endereco de origem. E defesa de melhor esforco, nao
 *   garantia: em ambiente sem estado compartilhado, cada instancia tem o proprio
 *   contador.
 * - **Vazamento em mensagem de erro**: a resposta nunca inclui o texto de erro do
 *   Discord nem a URL, apenas um codigo que o formulario traduz.
 */

import { NextResponse } from 'next/server';

import {
  HONEYPOT_FIELD,
  draftFromUnknown,
  isContactValid,
  normalizeContact,
  validateContact,
} from '@/lib/contact/validate';

/** A rota depende de requisicao: nunca deve ser pre-renderizada. */
export const dynamic = 'force-dynamic';

/** Teto do corpo em bytes. Uma mensagem valida cabe com folga em 8 KB. */
const MAX_BODY_BYTES = 16 * 1024;

/** Janela e teto de envios por origem. */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_IN_WINDOW = 3;

/** Tempo maximo esperando o Discord antes de desistir. */
const DISCORD_TIMEOUT_MS = 8000;

/** Cor da borda do embed, em decimal. Igual ao acento do site (#5bc8ff). */
const EMBED_COLOR = 0x5bc8ff;

/**
 * Marcas de tempo dos envios recentes, por origem.
 *
 * Vive no modulo, ou seja, na memoria da instancia. Sobrevive entre requisicoes da
 * mesma instancia e desaparece quando ela recicla. Isso e suficiente para conter
 * repeticao acidental e um script ingenuo; nao substitui limite de borda.
 */
const recentBySource = new Map<string, number[]>();

/** Origem da requisicao, para o limite de taxa. */
function sourceOf(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');

  if (forwarded !== null && forwarded !== '') {
    // O primeiro endereco da lista e o cliente; os seguintes sao proxies.
    return forwarded.split(',')[0]?.trim() ?? 'unknown';
  }

  return request.headers.get('x-real-ip') ?? 'unknown';
}

/** Registra o envio e diz se a origem passou do teto. */
function exceedsRate(source: string, now: number): boolean {
  const cutoff = now - RATE_WINDOW_MS;
  const previous = (recentBySource.get(source) ?? []).filter(
    (stamp) => stamp > cutoff,
  );

  if (previous.length >= RATE_MAX_IN_WINDOW) {
    recentBySource.set(source, previous);
    return true;
  }

  recentBySource.set(source, [...previous, now]);

  // Poda oportunista: sem isso o mapa cresce indefinidamente com origens que
  // nunca voltam, e a instancia acumula memoria por toda a vida.
  if (recentBySource.size > 500) {
    for (const [key, stamps] of recentBySource) {
      if (stamps.every((stamp) => stamp <= cutoff)) {
        recentBySource.delete(key);
      }
    }
  }

  return false;
}

export async function POST(request: Request): Promise<Response> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (webhookUrl === undefined || webhookUrl === '') {
    // Configuracao ausente e falha do operador, nao do visitante. O codigo
    // distingue os dois para o formulario nao sugerir que o texto estava errado.
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  let raw: string;

  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'too_large' }, { status: 413 });
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  /*
   * Campo isca.
   *
   * Fica escondido no formulario e nenhum humano o preenche. Quando vem
   * preenchido, a resposta e sucesso — de proposito: dizer "recusado" ensina o
   * robo a contornar a armadilha na proxima tentativa.
   *
   * ## O nome do campo importa mais do que parece
   *
   * A primeira versao chamava este campo de `company`. O preenchimento automatico
   * do navegador reconhece esse nome e o completava sozinho, entao **todo envio
   * legitimo** era classificado como robo: a rota respondia 202, o formulario dizia
   * "enviado", e nada chegava ao Discord. Falha silenciosa perfeita — o unico
   * sintoma era a ausencia da mensagem.
   *
   * `HONEYPOT_FIELD` e opaco de proposito. Nenhum heuristico de preenchimento
   * automatico tem motivo para tocar nele.
   */
  const honeypot = (parsed as Record<string, unknown> | null)?.[HONEYPOT_FIELD];

  if (typeof honeypot === 'string' && honeypot.trim() !== '') {
    // Registrado para que a isca nunca volte a descartar mensagem em silencio: se
    // isso aparecer no log com volume, ou e ataque ou e a isca errando de novo.
    console.warn('[contact] isca acionada, mensagem descartada');
    return NextResponse.json({ ok: true }, { status: 202 });
  }

  const draft = normalizeContact(draftFromUnknown(parsed));
  const errors = validateContact(draft);

  if (!isContactValid(errors)) {
    return NextResponse.json({ error: 'invalid', fields: errors }, { status: 400 });
  }

  if (exceedsRate(sourceOf(request), Date.now())) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const payload = {
    username: 'Portfólio · Contato',
    // Neutraliza qualquer mencao escrita no corpo da mensagem.
    allowed_mentions: { parse: [] as string[] },
    embeds: [
      {
        title: 'Nova mensagem pelo site',
        color: EMBED_COLOR,
        description: draft.message,
        fields: [
          { name: 'Nome', value: draft.name, inline: true },
          { name: 'E-mail', value: draft.email, inline: true },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(DISCORD_TIMEOUT_MS),
    });

    if (!response.ok) {
      // O corpo da resposta do Discord pode conter parte da URL do webhook em
      // mensagens de erro. Nao e repassado nem registrado.
      return NextResponse.json({ error: 'upstream' }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: 'upstream' }, { status: 502 });
  }

  return NextResponse.json({ ok: true }, { status: 202 });
}

/**
 * Metodos diferentes de POST recebem 405 explicito.
 *
 * Sem isso o Next responde 405 de qualquer forma, mas sem o cabecalho `Allow`, e
 * uma varredura automatizada nao descobre o metodo correto — o que nao e problema,
 * mas tambem nao e o comportamento correto de HTTP.
 */
export function GET(): Response {
  return NextResponse.json(
    { error: 'method_not_allowed' },
    { status: 405, headers: { Allow: 'POST' } },
  );
}
