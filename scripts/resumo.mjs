#!/usr/bin/env node
// Gera um resumo LEGÍVEL (Markdown) dos dados exportados, para o relatório e os slides.
// Uso: node scripts/export.mjs && node scripts/resumo.mjs [AAAA-MM-DD]
// Lê exports/diagnosticos-<data>.csv e exports/satisfacao-<data>.csv (padrão: o par mais recente)
// e escreve exports/resumo-<data>.md (pasta ignorada pelo git).
// Requer Node 22.18+ (importa os .ts de configuração com remoção nativa de tipos).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { ITENS_SEBIS, NOMES_DIMENSAO, OPCOES_LIKERT, PERGUNTAS_COMPLEMENTARES, ROTULOS_OPCAO_COMPLEMENTAR } from '../src/config/questionario.ts';
import { ITENS_SATISFACAO, OPCOES_SATISFACAO } from '../src/config/satisfacao.ts';
import { ACOES } from '../src/config/recomendacoes.ts';

const data = process.argv[2] ?? readdirSync('exports')
  .map((f) => f.match(/^diagnosticos-(\d{4}-\d{2}-\d{2})\.csv$/)?.[1]).filter(Boolean).sort().at(-1);
if (!data) { console.error('Nenhum exports/diagnosticos-*.csv. Rode antes: node scripts/export.mjs'); process.exit(1); }

function lerCsv(arq) {
  const txt = readFileSync(arq, 'utf8').replace(/^﻿/, '');
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (aspas) {
      if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const [cab, ...resto] = linhas.filter((l) => l.some((v) => v !== ''));
  return resto.map((l) => Object.fromEntries(cab.map((k, i) => [k, (l[i] ?? '').replace(/^'(?=[=+\-@])/, '')])));
}

const diag = lerCsv(`exports/diagnosticos-${data}.csv`);
const sat = lerCsv(`exports/satisfacao-${data}.csv`);
const satPorDiag = new Map(sat.map((s) => [s.diagnostico_id, s]));

const num = (v) => (v === '' || v == null ? null : Number(v));
const fmt = (v) => (v == null || Number.isNaN(v) ? '—' : v.toFixed(2).replace('.', ','));
const media = (vs) => { const ok = vs.filter((v) => v != null); return ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null; };
const rotLikert = (v) => OPCOES_LIKERT.find((o) => o.valor === Number(v))?.rotulo ?? '—';
const rotSat = (v) => OPCOES_SATISFACAO.find((o) => o.valor === Number(v))?.rotulo ?? '—';
const rotComp = (p, v) => (p.tipo === 'perfil' ? p.rotulosPerfil?.find((r) => r.valor === v)?.rotulo : ROTULOS_OPCAO_COMPLEMENTAR[v]) ?? (v || '—');
const tituloAcao = (id) => ACOES.find((a) => a.id === id)?.titulo ?? id;
const dims = Object.keys(NOMES_DIMENSAO);
const contar = (vs) => vs.reduce((m, v) => m.set(v, (m.get(v) ?? 0) + 1), new Map());

const out = [];
const p = (s = '') => out.push(s);
p(`# Check-up Digital — resumo das respostas (${data})`);
p();
p(`Gerado de \`exports/diagnosticos-${data}.csv\` e \`exports/satisfacao-${data}.csv\`. Registros de teste ${diag.some((d) => d.is_teste === '1') ? 'INCLUÍDOS' : 'excluídos'}.`);
p(`Participantes identificados só pelo código pseudônimo. Escala SeBIS: 1 = Nunca … 5 = Sempre (5 = hábito mais seguro). Satisfação: 1 = Discordo totalmente … 5 = Concordo totalmente.`);
p();

// ---------- Visão geral (para os slides) ----------
p(`## Visão geral`);
p();
p(`- Diagnósticos concluídos: **${diag.length}**`);
p(`- Avaliações de satisfação: **${sat.length}** (${diag.length ? Math.round((sat.length / diag.length) * 100) : 0}% dos diagnósticos)`);
p(`- Versões do questionário: ${[...contar(diag.map((d) => d.questionario_versao))].map(([v, n]) => `${v} (${n})`).join(', ')}`);
p();
p(`| Indicador | Média do grupo | Mín. | Máx. |`);
p(`|---|---|---|---|`);
const linhaInd = (nome, vs) => { const ok = vs.filter((v) => v != null); p(`| ${nome} | ${fmt(media(ok))} | ${fmt(ok.length ? Math.min(...ok) : null)} | ${fmt(ok.length ? Math.max(...ok) : null)} |`); };
linhaInd('**Média geral SeBIS**', diag.map((d) => num(d.media_global)));
for (const k of dims) linhaInd(NOMES_DIMENSAO[k], diag.map((d) => num(d[`media_${k}`])));
p();
p(`### Satisfação (média do grupo)`);
p();
p(`| Afirmação | Média | Concordam (4–5) |`);
p(`|---|---|---|`);
for (const it of ITENS_SATISFACAO) {
  const vs = sat.map((s) => num(s[it.id])).filter((v) => v != null);
  p(`| ${it.texto} | ${fmt(media(vs))} | ${vs.filter((v) => v >= 4).length} de ${vs.length} |`);
}
p();
p(`### Práticas complementares`);
p();
p(`| Pergunta | Respostas |`);
p(`|---|---|`);
for (const q of PERGUNTAS_COMPLEMENTARES) {
  const c = contar(diag.map((d) => d[q.id]).filter(Boolean));
  p(`| ${q.texto} | ${[...c].map(([v, n]) => `${rotComp(q, v)}: ${n}`).join('; ') || '—'} |`);
}
p();
p(`### Recomendações mais entregues`);
p();
const recs = contar(diag.flatMap((d) => (d.recomendacoes ? d.recomendacoes.split('|') : [])));
for (const [id, n] of [...recs].sort((a, b) => b[1] - a[1])) p(`- ${tituloAcao(id)} — ${n} de ${diag.length}`);
p();
p(`### Itens SeBIS (média do grupo, do mais fraco ao mais forte)`);
p();
p(`| Item | Dimensão | Média |`);
p(`|---|---|---|`);
for (const it of [...ITENS_SEBIS].map((it) => ({ it, m: media(diag.map((d) => num(d[it.id]))) })).sort((a, b) => (a.m ?? 9) - (b.m ?? 9))) {
  p(`| ${it.it.id.replace('sebis_', '')}. ${it.it.texto} | ${NOMES_DIMENSAO[it.it.dimensao]} | ${fmt(it.m)} |`);
}
if (diag.some((d) => d.questionario_versao !== 'sebis-ptbr-1.2.0')) {
  p();
  p(`> Atenção: há respostas de versões anteriores à 1.2.0. Nelas os itens 05, 08, 09, 10, 11 e 13 tinham enunciado invertido e a resposta bruta está na direção antiga; as médias por item acima misturam as duas direções. As médias por dimensão gravadas no envio já estão corrigidas.`);
}
p();

// ---------- Por participante ----------
p(`## Por participante`);
for (const d of diag) {
  const s = satPorDiag.get(d.id);
  p();
  p(`### ${d.codigo} — ${d.criado_em.slice(0, 10)} (${d.questionario_versao})`);
  p();
  p(`- Perfil: ${rotComp(PERGUNTAS_COMPLEMENTARES.find((q) => q.id === 'comp_perfil'), d.comp_perfil)}`);
  p(`- Média geral: **${fmt(num(d.media_global))}** · ${dims.map((k) => `${NOMES_DIMENSAO[k]}: ${fmt(num(d[`media_${k}`]))}`).join(' · ')}`);
  for (const q of PERGUNTAS_COMPLEMENTARES.filter((q) => q.tipo !== 'perfil')) p(`- ${q.texto} **${rotComp(q, d[q.id])}**`);
  p(`- Recomendações entregues: ${d.recomendacoes ? d.recomendacoes.split('|').map(tituloAcao).join('; ') : '—'}`);
  p();
  p(`| Item | Resposta |`);
  p(`|---|---|`);
  for (const it of ITENS_SEBIS) p(`| ${it.id.replace('sebis_', '')}. ${it.texto} | ${d[it.id] || '—'} (${rotLikert(d[it.id])}) |`);
  p();
  if (s) {
    p(`Satisfação:`);
    p();
    for (const it of ITENS_SATISFACAO) p(`- ${it.texto} **${s[it.id]} (${rotSat(s[it.id])})**`);
    p(`- Comentário: ${s.comentario ? `“${s.comentario}”` : '(sem comentário)'}`);
  } else p(`Satisfação: não respondida.`);
}

const arq = `exports/resumo-${data}.md`;
writeFileSync(arq, out.join('\n') + '\n', 'utf8');
console.log(`${diag.length} diagnósticos, ${sat.length} avaliações -> ${arq}`);
