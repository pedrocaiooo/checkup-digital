# Check-up Digital — Redesign "Pulso" (experiência para a apresentação de 12/12)

Branch: `feat/experiencia`. **Não fazer `wrangler deploy`**: a coleta real está em andamento (03–05/12) na URL de produção.
A demonstração sai como *preview* (`wrangler versions upload`), que não troca a versão de produção.

## O que NÃO muda
- O fluxo (etapas, ordem, botões e o que cada um faz), `src/lib/*`, `src/config/*` (textos), `worker/`, `migrations/`.
- Acessibilidade: inputs nativos (radio/checkbox) continuam existindo e focáveis (podem ser visualmente escondidos com o
  label estilizado), foco visível, contraste AA, alvos ≥ 44px, informação nunca só por cor, `h1` focado a cada etapa.
- Privacidade: **nenhuma requisição externa em tempo de execução** (sem Google Fonts/CDN). Fontes via `@fontsource-variable/*` (npm, self-hosted).
- Sem bibliotecas de animação (nada de framer-motion/GSAP). CSS + hooks pequenos. Bundle enxuto.
- `prefers-reduced-motion: reduce` → sem movimento (sem transform/scroll animado/contagem); só troca de opacidade curta ou nada.

## Conceito
Um *check-up* de saúde, mas digital. Assinatura visual: a **linha de pulso** (ECG) — desenha-se no início, vira a barra
de progresso do questionário e culmina num **anel de sinal vital** com a pontuação. Tom: acolhedor, confiante, nada de
"hacker"/medo. Pequeno negócio precisa se sentir capaz, não culpado.

## Tokens (definidos em `src/style.css` pelo Lume — use SEMPRE as variáveis, nunca hex soltos)
```
--tinta: #0B1F24        fundo do hero / superfícies escuras
--tinta-2: #12323A      superfície escura elevada
--papel: #F5F2EA        fundo geral (quente)
--cartao: #FFFFFF
--texto: #142A2E
--texto-suave: #4A6266  (AA sobre papel e cartão)
--borda: #DCE3DF
--verde: #12564D        marca / botões primários
--verde-escuro: #0D4039
--menta: #3DDC97        sinal / pulso / sucesso (decorativo ou sobre tinta; texto sobre claro usa --verde)
--menta-suave: #E3F6EC
--ambar: #F2A93B        atenção ("oportunidade")   --ambar-texto: #8A5300  --ambar-suave: #FDF1DC
--coral: #E4572E        prioridade alta             --coral-texto: #A3321A  --coral-suave: #FCE8E2
--sombra-1: 0 1px 2px rgb(11 31 36 / .06), 0 2px 8px rgb(11 31 36 / .05)
--sombra-2: 0 2px 4px rgb(11 31 36 / .06), 0 12px 32px rgb(11 31 36 / .10)
--raio: 1.25rem   --raio-p: .75rem   --pilula: 999px
--fonte-display: "Bricolage Grotesque Variable", system-ui, sans-serif   (títulos, números)
--fonte-texto: "Instrument Sans Variable", system-ui, sans-serif         (corpo)
--ease-saida: cubic-bezier(.22, 1, .36, 1)
--ease-mola: cubic-bezier(.34, 1.56, .64, 1)
--t-rapido: 160ms   --t-medio: 320ms   --t-lento: 640ms
```
Classes base do Lume (reutilize): `button` (primário), `button.secundario`, `.cartao`, `.selo` (chip pequeno),
`.entrar` (animação de entrada: fade + 12px para cima), `.entrar` com `style={{'--i': n}}` faz *stagger* (`animation-delay: calc(var(--i) * 60ms)`).
Ícones: `src/components/Icone.tsx` (SVG inline, `aria-hidden`), dono Lume — peça ícones novos ao Lume ou use SVG inline local.

## Telas e donos
| Tela / peça | Dono | Arquivos |
|---|---|---|
| Fundação: tokens, fontes, base, botões, inputs, header flutuante, rodapé, transição entre etapas (View Transitions API com fallback `.entrar`), stepper de etapas, `Icone` | **Lume** | `src/style.css`, `src/main.tsx`, `src/App.tsx`, `src/components/*`, `index.html` (theme-color, favicon SVG) |
| Início: hero escuro full-bleed com pulso animado (SVG stroke-dashoffset) que termina num escudo; chips "~10 min · gratuito · sem senha"; cartão do código | Lume | idem |
| Aviso: seções como grade de cartões com ícone, entrada escalonada; botões fixos ao final | Lume | idem |
| Envio ("Enviando…"): pulso animado de carregamento | Lume | idem |
| Encerramento: selo de check que se desenha + confete leve só-CSS (desligado em reduced-motion) | Lume | idem |
| Questionário e Satisfação: cada pergunta é um cartão; escala Likert em 5 pílulas segmentadas (linha no desktop, empilhadas no celular) com radio nativo escondido visualmente; pílula marcada enche de menta com *pop*; cartão respondido ganha check; ao responder, rolar suavemente até a próxima não respondida (sem roubar o foco; não rolar em reduced-motion); barra de progresso sticky em forma de pulso + pontos por bloco | **Forja** | `src/Perguntas.tsx`, `src/styles/perguntas.css` |
| Resultado: anel SVG de sinal vital com contagem 0→pontuação; cartões de dimensão com barras que enchem escalonadas; "Pontos fortes" e "A melhorar" em duas colunas com ícones | **Pena** | `src/Devolutiva.tsx`, `src/styles/devolutiva.css` |
| Plano: ações prioritárias numeradas (01/02/03 grandes), passos em linha do tempo, "Marcar como concluída" com check animado e contador de progresso ("2 de 7 ações concluídas"); Guia com sumário lateral sticky no desktop | Pena | idem |
| QA visual/a11y/reduced-motion/celular, regressão de fluxo | **Vigia** | — |
| Build + preview (`wrangler versions upload`), link de demonstração com `?c=CD-TESTE` | **Ponte** | — |

Regras de convivência: cada um edita só os seus arquivos; o CSS de cada tela fica no próprio arquivo importado pelo
componente. Não renomeie classes usadas por outro dono sem combinar. `npm run typecheck && npm test && npm run build`
devem passar antes de reportar. Commits pequenos, só dos seus arquivos.
