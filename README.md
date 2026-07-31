# Portfólio — Rômulo Rodrigues

Portfólio pessoal bilíngue (pt-BR / en) com cena 3D no herói, mapa interativo de
stack e formulário de contato integrado ao Discord.

## Stack

- **Next.js 15** (App Router) com geração estática
- **TypeScript** em modo estrito
- **Three.js** via React Three Fiber, com dois shaders GLSL próprios
- **Vitest** para unidade e testes de propriedade (fast-check)
- **Playwright** para ponta a ponta

## Como rodar

Requer Node.js 20 ou superior.

```bash
npm install
cp .env.example .env.local   # e preencha DISCORD_WEBHOOK_URL
npm run dev
```

A raiz redireciona para `/pt-BR`. O outro idioma está em `/en`.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, zero avisos tolerados |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright |

## Variáveis de ambiente

| Nome | Obrigatória | Descrição |
| --- | --- | --- |
| `DISCORD_WEBHOOK_URL` | Para o formulário | Webhook que recebe as mensagens de contato |

Nenhuma delas pode receber o prefixo `NEXT_PUBLIC_`: esse prefixo faz o Next
embutir o valor no pacote enviado ao navegador. A URL de um webhook do Discord **é**
a credencial — quem a tem publica no canal, sem autenticação. Por isso ela é lida
apenas em `app/api/contact/route.ts`, que roda no servidor.

## Decisões que explicam a estrutura

**O conteúdo é dado, não marcação.** Tudo o que a página mostra vive em `content/`
como TypeScript tipado. Texto localizado usa `Record<Locale, string>`, então
esquecer um idioma é erro de compilação e não rótulo cru em produção.

**A lógica é separada da renderização.** `lib/` não importa React nem toca no DOM:
progresso de rolagem, escalonamento de cascata, governador de performance e
geometria do mapa de habilidades são funções puras. É o que permite testá-las por
propriedade em vez de montar componentes — e foi assim que dois defeitos reais
apareceram, documentados nos comentários dos módulos.

**Nada é escondido por padrão.** Nenhuma regra de CSS começa com opacidade zero. O
estado final é o estado padrão do documento, e o estado inicial da animação é
aplicado por JavaScript. Sem script, sem WebGL ou com o pacote falhando, a página
aparece completa e parada.

**O pacote 3D fica fora do JavaScript inicial.** `three` e React Three Fiber entram
por importação dinâmica atrás de uma detecção de WebGL, o que mantém o primeiro
carregamento dentro do orçamento de 150 kB.

**Movimento reduzido é tratado em três camadas.** A preferência do sistema desliga
transição e animação no CSS, zera durações no orquestrador e congela o tempo dos
shaders — mas a cena continua desenhada, porque a preferência pede ausência de
movimento, não ausência de conteúdo.

## Estrutura

```
app/            rotas (App Router), ícone e a rota de contato
components/     componentes de interface
content/        conteúdo tipado: autor, projetos, experiência, stack, paleta
lib/            lógica pura, sem React e sem DOM
three/          cena do herói e shaders GLSL
styles/         folha de estilo única, com tokens
tests/          unidade, propriedade e ponta a ponta
.kiro/specs/    requisitos e design que guiaram a implementação
```

## Acessibilidade

Alvo de WCAG 2.2 nível AA. Os contrastes da paleta são verificados por teste, não
por inspeção visual. A cena 3D é `aria-hidden` e decorativa; toda informação está no
DOM. O mapa de habilidades é navegável por teclado e troca por uma lista agrupada em
telas estreitas.

Validação completa exigiria teste manual com tecnologia assistiva e revisão por
especialista — o que está automatizado aqui cobre contraste, semântica e
comportamento de foco.
