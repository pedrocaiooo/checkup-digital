#!/usr/bin/env node
// Gera códigos pseudônimos CD-XXXX e imprime SQL + links de convite.
// Uso: node scripts/gerar-codigos.mjs <N> <URL_BASE> [--rotulo "texto"] [--sql-only|--links-only]
// Exemplo: node scripts/gerar-codigos.mjs 5 https://checkup-digital.exemplo.workers.dev
// Não grava nada no banco: copie o SQL para um arquivo e aplique com
//   npx wrangler d1 execute checkup-digital --remote --file=codigos.sql
import { randomInt } from 'node:crypto';

// Sem 0/O/1/I/L (ambíguos) — 31 caracteres.
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--') && a !== '--rotulo'));
const ri = args.indexOf('--rotulo');
const rotulo = ri >= 0 ? args[ri + 1] : null;
const pos = args.filter((a, i) => !a.startsWith('--') && !(ri >= 0 && i === ri + 1));
const n = Number(pos[0]);
const base = pos[1];

if (!Number.isInteger(n) || n < 1 || n > 500 || !base) {
  console.error('Uso: node scripts/gerar-codigos.mjs <N 1-500> <URL_BASE> [--rotulo "texto"] [--sql-only|--links-only]');
  process.exit(1);
}

const codigos = new Set();
while (codigos.size < n) {
  let s = '';
  for (let i = 0; i < 4; i++) s += ALFABETO[randomInt(ALFABETO.length)];
  codigos.add(`CD-${s}`);
}

const lista = [...codigos];
const esc = (v) => v.replace(/'/g, "''");
const sqlRot = rotulo ? `'${esc(rotulo)}'` : 'NULL';
const url = base.replace(/\/+$/, '');

if (!flags.has('--links-only')) {
  console.log('-- Códigos reais (is_teste=0). Aplicar com: npx wrangler d1 execute checkup-digital --remote --file=<arquivo>');
  for (const c of lista) {
    console.log(`INSERT INTO codigos (codigo, rotulo, is_teste, ativo) VALUES ('${c}', ${sqlRot}, 0, 1);`);
  }
}
if (!flags.has('--sql-only')) {
  console.log('\n-- Links de convite');
  for (const c of lista) console.log(`${c}  ${url}/?c=${c}`);
}
