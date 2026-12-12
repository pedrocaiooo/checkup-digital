# Check-up Digital v2.0 — operação

## Acesse

- **Aplicação publicada:** https://checkup-digital.pedrocaioalonso-pc.workers.dev
- **Código de teste:** `CD-TESTE` — ou abra direto o [convite de teste](https://checkup-digital.pedrocaioalonso-pc.workers.dev/?c=CD-TESTE). Respostas enviadas com ele ficam marcadas como teste e não entram nos resultados.
- **Slides da apresentação final (12/12/2026):** [`docs/apresentacao-final.pdf`](docs/apresentacao-final.pdf)

SPA (Vite + React + TS) servida como *static assets* por um Worker Cloudflare, com API em `/api/*` e banco **D1** (`checkup-digital`, binding `DB`). Plano gratuito. Especificação do projeto: `docs/especificacao-v2.txt`.

## Pré-requisitos
- Node 20+ e `npm install`.
- `npx wrangler whoami` deve mostrar a conta Cloudflare logada (`npx wrangler login` se não).

## Desenvolvimento local
```bash
npm run dev                                   # front (Vite)
npx wrangler d1 migrations apply checkup-digital --local   # cria tabelas no D1 local (.wrangler/)
npm run build && npx wrangler dev             # Worker + assets + D1 local
```
O D1 local é independente do remoto; nada de teste local vai para produção.

## Deploy
```bash
npx wrangler d1 migrations apply checkup-digital --remote  # só quando houver migration nova
npm run build
npx wrangler deploy                                        # publica em https://checkup-digital.<subdomínio>.workers.dev
```
Sem segredos no projeto. Nunca comitar `.dev.vars`/`.env*` (já no `.gitignore`).

## Gerar códigos pseudônimos
Formato `CD-XXXX`, alfabeto sem `0 O 1 I L`, aleatório (crypto). O script **não grava no banco**:
```bash
node scripts/gerar-codigos.mjs 5 https://SEU-DOMINIO.workers.dev --rotulo "piloto" > codigos.txt
# separe as linhas INSERT em codigos.sql e aplique:
npx wrangler d1 execute checkup-digital --remote --file=codigos.sql
```
Flags: `--sql-only`, `--links-only`. Não coloque nome/contato no `--rotulo`: a associação código ↔ pessoa fica **fora do app**, em arquivo separado da equipe (e `codigos.*` não deve ser comitado).

O código de teste (`is_teste=1`) é cadastrado à parte (`migrations/0001_init.sql`); dados feitos com ele nunca contam como resultado.

## Exportar dados (privado, só quem tem acesso à conta)
```bash
node scripts/export.mjs                  # exclui is_teste=1
node scripts/export.mjs --incluir-teste  # inclui testes
```
Gera `exports/diagnosticos-AAAA-MM-DD.csv` e `exports/satisfacao-AAAA-MM-DD.csv` (UTF-8 com BOM, abre direto no Excel; `exports/` e `*.csv` são ignorados pelo git). Colunas: médias por dimensão, resposta de cada item SeBIS, complementares e recomendações (separadas por `|`). Não há endpoint público de leitura.

Para o relatório e os slides, `node scripts/resumo.mjs` lê o par de CSVs mais recente e gera `exports/resumo-AAAA-MM-DD.md`, com textos dos itens, rótulos das respostas, médias do grupo, satisfação, práticas complementares, recomendações e uma ficha por participante.

## Limpar dados de teste
Conferir antes:
```bash
npx wrangler d1 execute checkup-digital --remote --command "SELECT COUNT(*) FROM diagnosticos WHERE is_teste=1"
```
Apagar (satisfação primeiro, por causa da FK):
```bash
npx wrangler d1 execute checkup-digital --remote --command "DELETE FROM satisfacao WHERE is_teste=1; DELETE FROM diagnosticos WHERE is_teste=1;"
```
Apagar é irreversível; exporte com `--incluir-teste` antes se quiser guardar.
