'use client';

/**
 * Cartao de certificacao com o selo oficial e inclinacao 3D por ponteiro.
 *
 * ## Por que o selo oficial substituiu o emblema desenhado
 *
 * A versao anterior desenhava um circulo com a sigla dentro para nao hospedar a
 * imagem da credencial. O resultado nao comunicava: quem le um portfolio
 * reconhece o hexagono da AWS em meio segundo e nao reconhece um circulo azul
 * com "SAP" escrito. O selo emitido pelo Credly e o artefato com valor de prova,
 * entao ele e o que aparece.
 *
 * ## Por que a inclinacao e escrita direto no estilo do elemento
 *
 * `onPointerMove` dispara dezenas de vezes por segundo. Guardar o angulo em
 * estado do React faria uma re-renderizacao por evento, com reconciliacao de
 * quatro cartoes a cada movimento do mouse. Escrever a propriedade customizada
 * no `style` do proprio no mantem o React fora do caminho quente: o navegador so
 * recompoe a camada, sem recalcular layout, porque `transform` e `background`
 * sao propriedades de composicao.
 *
 * ## Movimento reduzido
 *
 * Nenhum angulo e escrito e nenhuma propriedade fica pendurada no elemento. O
 * cartao permanece plano, e a checagem acontece no manipulador em vez de na
 * montagem para que a troca de preferencia durante a visita tenha efeito
 * imediato (requisito 16.9).
 */

import Image from 'next/image';
import { useCallback, useRef, type PointerEvent } from 'react';

import { useA11y } from '@/components/A11yProvider';
import type { Certification } from '@/content/certifications';
import type { Locale } from '@/lib/i18n';

interface CertificationBadgeProps {
  readonly certification: Certification;
  readonly locale: Locale;
  readonly verifyLabel: string;
  /** Posicao na grade; desencontra a flutuacao dos selos vizinhos. */
  readonly index?: number;
}

/**
 * Defasagem entre as flutuacoes de dois cartoes vizinhos.
 *
 * Sem ela os quatro selos sobem e descem juntos, o que o olho le como falha de
 * renderizacao em vez de movimento proprio de cada um.
 */
const FLOAT_STAGGER_MS = 420;

/** Rotulo curto de nivel, exibido acima do nome. */
const LEVEL_LABEL: Readonly<Record<Certification['level'], string>> = {
  professional: 'Professional',
  specialty: 'Specialty',
  associate: 'Associate',
  specialist: 'Specialist',
};

/**
 * Amplitude maxima da inclinacao, em graus.
 *
 * Sete graus era imperceptivel num cartao dessa altura — o efeito existia e nao
 * se lia. Onze e o ponto em que a inclinacao fica evidente sem que a perspectiva
 * comece a distorcer o texto do resumo.
 */
const MAX_TILT_DEG = 11;

/** Lado do selo em CSS pixels, espelhado no `sizes` da imagem. */
const BADGE_PX = 168;

export function CertificationBadge({
  certification,
  locale,
  verifyLabel,
  index = 0,
}: CertificationBadgeProps) {
  const {
    abbreviation,
    badgeImage,
    credlyUrl,
    level,
    name,
    summary,
    vendor,
    year,
  } = certification;

  const cardRef = useRef<HTMLElement | null>(null);
  const { prefs } = useA11y();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const card = cardRef.current;

      // Ponteiro grosseiro (toque) nao tem hover: inclinar no toque produziria um
      // salto durante o gesto de rolagem.
      if (!card || prefs.reducedMotion || event.pointerType === 'touch') {
        return;
      }

      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      // Eixos cruzados de proposito: mover o ponteiro na horizontal gira em
      // torno do eixo vertical.
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 2 * MAX_TILT_DEG}deg`);
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 2 * MAX_TILT_DEG}deg`);
      card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
    },
    [prefs.reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    const card = cardRef.current;

    if (!card) {
      return;
    }

    // Remove em vez de zerar: o valor volta ao padrao declarado no CSS, e nao a
    // um zero embutido aqui que teria de ficar em sincronia com a folha.
    for (const property of ['--tilt-x', '--tilt-y', '--spot-x', '--spot-y']) {
      card.style.removeProperty(property);
    }
  }, []);

  return (
    <article
      ref={cardRef}
      className={`cert cert-${vendor} cert-${level}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        ['--cert-float-delay' as string]: `${index * FLOAT_STAGGER_MS}ms`,
      }}
    >
      <div className="cert-inner">
        {/* Brilho que segue o ponteiro. Puramente decorativo. */}
        <span className="cert-sheen" aria-hidden="true" />

        <div className="cert-badge">
          {/*
           * `alt` vazio porque o selo e redundante: o nome completo da
           * certificacao esta no titulo ao lado. Um texto alternativo aqui faria
           * o leitor de tela anunciar a mesma credencial duas vezes.
           *
           * `fill` em vez de dimensoes fixas porque os quatro PNG tem resolucoes
           * diferentes; o contentor quadrado com `object-fit: contain` normaliza
           * a apresentacao sem distorcer nenhum deles.
           */}
          <Image
            alt=""
            className="cert-badge-img"
            fill
            sizes={`${BADGE_PX}px`}
            src={badgeImage}
          />
        </div>

        <div className="cert-body">
          <p className="cert-tag">
            <span className="cert-tag-abbr">{abbreviation}</span>
            <span className="cert-tag-level">{LEVEL_LABEL[level]}</span>
          </p>

          <h3 className="cert-name">{name}</h3>
          <p className="cert-summary">{summary[locale]}</p>

          <p className="cert-meta">
            <span className="cert-year">{year}</span>
            {credlyUrl ? (
              <a
                className="cert-verify"
                href={credlyUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {verifyLabel}
              </a>
            ) : null}
          </p>
        </div>
      </div>
    </article>
  );
}
