# Check-up Digital v2.0 — Plano de implementação do MVP

Fonte de requisitos: `Checkup_Digital_Documento_do_Projeto_v2.docx` (cópia em texto: `docs/especificacao-v2.txt`).
Marco: MVP publicado e testado ponta a ponta até **02/12/2026**. Coleta 03–05/12, relatório 07/12.

## Decisões (confirmadas com o responsável em 01/12)
- **Hospedagem e banco:** Cloudflare Workers (static assets + API) + **Cloudflare D1** (SQLite gerenciado). Plano gratuito, conta já logada no wrangler. Sem Vercel/Supabase/Neon.
- **Stack:** Vite + React + TypeScript (SPA mobile-first) + Worker TS em `/api/*`. Vitest para lógica. Sem framework de UI pesado; CSS próprio.
- **Códigos pseudônimos:** gerados pela equipe (ex.: `CD-7K2Q`), embutidos no link (`?c=CD-7K2Q`); campo manual como alternativa. Apenas códigos cadastrados na tabela `codigos` são aceitos. Existe um código de teste marcado `is_teste=1` — **dados de teste nunca contam como resultado real**.
- **Contato no aviso:** placeholder `[CONTATO DA EQUIPE]` em `src/config/site.ts`, a preencher antes do piloto.
- **Repositório:** GitHub privado (conta pedrocaiooo), commits frequentes.

## Arquitetura
```
src/                       React SPA
  config/questionario.ts   16 itens SeBIS (tradução/adaptação declarada) + complementares — versionado (QUESTIONARIO_VERSAO)
  config/recomendacoes.ts  catálogo de ações (título, motivo, passos, fonte CERT.br) + regras — versionado (REGRAS_VERSAO)
  config/satisfacao.ts     5 itens MA_02
  config/site.ts           textos do aviso, contato placeholder
  lib/scoring.ts           pontuação pura (compartilhada com o Worker)
  lib/recommend.ts         motor determinístico de recomendações (compartilhado)
worker/index.ts            API: POST /api/codigos/validar, POST /api/diagnosticos, POST /api/satisfacao
migrations/*.sql           schema D1
scripts/export.mjs         exportação CSV via `wrangler d1 execute --remote --json` (acesso privado da conta)
```
- **Sem nenhum endpoint de leitura** de diagnósticos. Resultado é calculado no cliente (mesmo código do servidor) e mostrado do estado/sessionStorage, nunca via URL.
- **Servidor recalcula** médias e recomendações a partir das respostas e valida tudo (código, completude, faixas 1–5, versões).
- **Idempotência:** cliente gera UUID do diagnóstico ao iniciar; `INSERT ... ON CONFLICT(id) DO NOTHING`. Satisfação tem `diagnostico_id UNIQUE`. Reenvio não duplica.
- **Falha de rede:** mensagem clara + botão "Tentar novamente"; nunca dizer "salvo" sem 2xx.
- **Recusa** no aviso encerra sem gravar nada.
- **Checklist:** marcações em localStorage (autodeclaração, não verificação técnica).

## Modelo de dados (D1)
- `codigos(codigo PK, rotulo, is_teste, ativo, criado_em)`
- `diagnosticos(id PK uuid, codigo FK, questionario_versao, regras_versao, aceite INT, aceite_em, respostas_sebis JSON, complementares JSON, media_global REAL, medias_dimensao JSON, recomendacoes_ids JSON, entregue_em, criado_em, is_teste)`
- `satisfacao(id PK, diagnostico_id UNIQUE FK, q1..q5 INT, comentario TEXT NULL, criado_em, is_teste)`
- Registro restrito de frequência (nome/contato) **fica fora do app**, em arquivo separado da equipe.

## Pontuação (seção 03 do doc)
nunca=1 … sempre=5; invertido = 6 − resposta. Média global dos 16 e por dimensão, sem arredondamento intermediário. Exibição 0–100 = (média−1)×25 arredondada só na tela. Exige todas as respostas. Sem categorias de risco.

## Recomendações (seção 04)
Escore corrigido 1–2 → prioridade alta; 3 → oportunidade; 4–5 → sem alerta. Complementar "não"/"não sei" → orientação; "não se aplica" → nada. Dedup por ID, ordena por prioridade com desempate estável (ordem do catálogo). Máx. 3 em destaque, demais no checklist. Sem alertas → mensagem de manutenção.

## Fluxo de telas
1 Início (finalidade, duração ~10 min, código) → 2 Aviso de participação (aceitar/recusar) → 3 Questionário (4 blocos SeBIS + complementares, progresso) → envio → 4 Resultado (pontuação, dimensões, pontos fortes, a melhorar) → 5 Plano de ação (top 3 + checklist + guia) → 6 Avaliação de satisfação → 7 Encerramento. Página `/guia` acessível sempre.

## Time (Maestri) e responsabilidades
| Codinome | Papel | Modelo | Entregas |
|---|---|---|---|
| Maestro | Coordenação | Claude Opus 5.5 | plano, integração, revisão final, `/clear` dos agentes entre tarefas |
| Forja | Dev full-stack | Codex Sol 6.2 (médio) | scaffold, Worker/API, D1, telas e fluxo |
| Pena | Conteúdo + motor | Claude Opus | itens SeBIS PT-BR, complementares, catálogo CERT.br, scoring/recommend + testes, textos, guia |
| Vigia | QA, privacidade e acessibilidade | Claude Sonnet | testes ponta a ponta, celular/desktop, checklist da seção 09, revisão de código |
| Ponte | DevOps | Claude Sonnet | GitHub, D1 remoto, deploy Cloudflare, segredos, script de exportação |

## Etapas
1. (Maestro) repo + spec + papéis — 01/12
2. Paralelo: Pena (configs + motor com testes) ∥ Forja (scaffold, Worker, migrations, UI usando contratos de `src/config` e `src/lib`) ∥ Ponte (repo GitHub, D1 criado, wrangler.toml, deploy de esqueleto)
3. Integração (Forja) → QA (Vigia) → correções
4. Deploy final (Ponte), códigos reais gerados, limpeza/marcação de dados de teste, exportação testada — 02/12
5. Contingência (doc §07): se o marco falhar, Google Forms + Sheets + devolutiva por mensagem/PDF.

## Fora do escopo
IA generativa, login, painel admin, e-mails automáticos, pagamentos, coleta de credenciais/CNPJ/dados de clientes.
