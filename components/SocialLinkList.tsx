/**
 * Fileira de links de contato.
 *
 * Existe para que heroi e secao de contato compartilhem a mesma regra de
 * `target`/`rel` e o mesmo escalonamento de entrada. Antes eram dois blocos
 * repetidos na pagina, e a duplicacao inferia "externo" testando se a URL comeca
 * com `http` — o que classificaria um futuro link relativo errado. Agora a
 * propria entrada em `content/author.ts` declara isso.
 *
 * Duas variantes:
 *
 * - `pill`: botao compacto com icone e nome da rede. Usada na primeira dobra,
 *   onde o espaco e do nome e do titulo, nao do endereco de e-mail.
 * - `card`: cartao com icone, nome e o valor real (usuario, telefone, endereco).
 *   Usada no fim da pagina, onde o visitante quer copiar o dado.
 */

import { Reveal } from '@/components/Reveal';
import { SocialIcon, hasSocialIcon } from '@/components/SocialIcon';
import { AUTHOR_LINKS } from '@/content/author';
import type { Locale } from '@/lib/i18n';

interface SocialLinkListProps {
  readonly locale: Locale;
  readonly variant: 'pill' | 'card';
}

export function SocialLinkList({ locale, variant }: SocialLinkListProps) {
  return (
    <ul className={variant === 'pill' ? 'link-row' : 'contact-grid'}>
      {AUTHOR_LINKS.map((link, index) => (
        <Reveal
          as="li"
          key={`${variant}-${link.id}`}
          index={index}
          groupSize={AUTHOR_LINKS.length}
          totalMs={500}
        >
          <a
            className={variant === 'pill' ? 'action' : 'contact-card'}
            href={link.href}
            aria-label={link.accessibleLabel[locale]}
            {...(link.external
              ? { rel: 'noopener noreferrer', target: '_blank' }
              : {})}
          >
            {hasSocialIcon(link.id) ? (
              <span className="action-icon" aria-hidden="true">
                <SocialIcon name={link.id} />
              </span>
            ) : null}

            <span className="action-text">
              <span className="action-label">{link.label}</span>
              {variant === 'card' ? (
                <span className="action-handle">{link.handle}</span>
              ) : null}
            </span>

            {/*
             * Seta decorativa. Fica no `card` apenas: na pilula ela competiria
             * com o icone da rede por atencao num espaco de 2rem.
             */}
            {variant === 'card' ? (
              <span className="action-arrow" aria-hidden="true">
                ↗
              </span>
            ) : null}
          </a>
        </Reveal>
      ))}
    </ul>
  );
}
