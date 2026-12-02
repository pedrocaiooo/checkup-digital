#!/usr/bin/env node
// Exporta diagnosticos e satisfacao do D1 remoto para CSV (UTF-8 com BOM, para Excel).
// Uso: node scripts/export.mjs [--incluir-teste] [--local]
// Saída: exports/diagnosticos-<data>.csv e exports/satisfacao-<data>.csv (pasta ignorada pelo git).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';

const incluirTeste = process.argv.includes('--incluir-teste');
const alvo = process.argv.includes('--local') ? '--local' : '--remote';
const filtro = incluirTeste ? '' : ' WHERE is_teste = 0';

function consultar(sql) {
  // Chama o wrangler via node (sem shell) para não quebrar o argumento --command no Windows.
  const bin = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
  const out = execFileSync(
    process.execPath,
    [bin, 'd1', 'execute', 'checkup-digital', alvo, '--json', '--command', sql],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const ini = out.indexOf('[');
  const dados = JSON.parse(out.slice(ini));
  return dados.flatMap((r) => r.results ?? []);
}

const parse = (v, padrao) => {
  if (v == null || v === '') return padrao;
  try { return JSON.parse(v); } catch { return padrao; }
};

function csv(colunas, linhas) {
  const cel = (v) => {
    if (v == null) return '';
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s) && typeof v === 'string') s = "'" + s; // evita injeção de fórmula no Excel
    return /[",;\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '\uFEFF' + [colunas.join(','), ...linhas.map((l) => colunas.map((c) => cel(l[c])).join(','))].join('\r\n') + '\r\n';
}

const uniao = (arr) => [...new Set(arr)].sort();

// ---- diagnósticos ----
const diag = consultar(`SELECT * FROM diagnosticos${filtro} ORDER BY criado_em`);
const parsed = diag.map((d) => ({
  d,
  sebis: parse(d.respostas_sebis, {}),
  comp: parse(d.complementares, {}),
  dims: parse(d.medias_dimensao, {}),
  recs: parse(d.recomendacoes_ids, []),
}));
const chavesSebis = uniao(parsed.flatMap((p) => Object.keys(p.sebis)));
const chavesComp = uniao(parsed.flatMap((p) => Object.keys(p.comp)));
const chavesDim = uniao(parsed.flatMap((p) => Object.keys(p.dims)));

const colDiag = [
  'id', 'codigo', 'is_teste', 'questionario_versao', 'regras_versao', 'aceite', 'aceite_em',
  'media_global', ...chavesDim.map((k) => `media_${k}`),
  ...chavesSebis, ...chavesComp.map((k) => k),
  'recomendacoes', 'entregue_em', 'criado_em',
];
const linhasDiag = parsed.map(({ d, sebis, comp, dims, recs }) => {
  const l = { ...d, recomendacoes: recs.join('|') };
  for (const k of chavesDim) l[`media_${k}`] = dims[k];
  for (const k of chavesSebis) l[k] = sebis[k];
  for (const k of chavesComp) l[k] = comp[k];
  return l;
});

// ---- satisfação ----
const sat = consultar(`SELECT * FROM satisfacao${filtro} ORDER BY criado_em`);
const colSat = ['id', 'diagnostico_id', 'is_teste', 'q1', 'q2', 'q3', 'q4', 'q5', 'comentario', 'criado_em'];

mkdirSync('exports', { recursive: true });
const data = new Date().toISOString().slice(0, 10);
const f1 = `exports/diagnosticos-${data}.csv`;
const f2 = `exports/satisfacao-${data}.csv`;
writeFileSync(f1, csv(colDiag, linhasDiag), 'utf8');
writeFileSync(f2, csv(colSat, sat), 'utf8');
console.log(`${linhasDiag.length} diagnósticos -> ${f1}`);
console.log(`${sat.length} avaliações de satisfação -> ${f2}`);
console.log(incluirTeste ? '(inclui registros de teste)' : '(registros de teste excluídos; use --incluir-teste para incluí-los)');
