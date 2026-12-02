// Teste ponta a ponta da API (Vigia). Uso: node tests/api-e2e.mjs [URL_BASE]
// Requer um servidor rodando (wrangler dev ou produção). Usa SOMENTE o código CD-TESTE (is_teste=1).
import { readFileSync } from 'node:fs';

const BASE = (process.argv[2] ?? 'http://127.0.0.1:8790').replace(/\/$/, '');
const CODIGO = 'CD-TESTE';
const regras = readFileSync(new URL('../src/config/recomendacoes.ts', import.meta.url), 'utf8').match(/REGRAS_VERSAO\s*=\s*'([^']+)'/)[1];
const quest = readFileSync(new URL('../src/config/questionario.ts', import.meta.url), 'utf8').match(/QUESTIONARIO_VERSAO\s*=\s*'([^']+)'/)[1];
const sebis = (v) => Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`sebis_${String(i + 1).padStart(2, '0')}`, v]));
const comp = { comp_2fa: 'sim', comp_backup: 'sim', comp_recuperacao: 'sim', comp_perfil: 'mei' };
const novo = (mut) => {
  const d = { id: crypto.randomUUID(), codigo: CODIGO, questionarioVersao: quest, regrasVersao: regras, aceite: true,
    aceiteEm: new Date().toISOString(), respostas: { sebis: sebis(3), complementares: { ...comp } } };
  mut?.(d);
  return d;
};
async function chamar(rota, corpo, opcoes = {}) {
  const r = await fetch(`${BASE}/api/${rota}`, {
    method: opcoes.metodo ?? 'POST',
    headers: opcoes.cabecalhos ?? { 'Content-Type': 'application/json' },
    body: opcoes.metodo && opcoes.metodo !== 'POST' ? undefined : (opcoes.bruto ? corpo : JSON.stringify(corpo)),
  });
  return r.status;
}
let falhas = 0;
const esperar = (nome, obtido, esperado) => {
  const ok = obtido === esperado;
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome} -> ${obtido}${ok ? '' : ` (esperado ${esperado})`}`);
};

esperar('código válido (minúsculo, com espaços)', await chamar('codigos/validar', { codigo: ' cd-teste ' }), 200);
esperar('código inexistente', await chamar('codigos/validar', { codigo: 'XX-NOPE' }), 400);
esperar('código ausente', await chamar('codigos/validar', {}), 400);
esperar('JSON malformado', await chamar('codigos/validar', '{oops', { bruto: true }), 400);
esperar('Content-Type errado', await chamar('codigos/validar', '{}', { bruto: true, cabecalhos: { 'Content-Type': 'text/plain' } }), 415);
for (const m of ['GET', 'PUT', 'DELETE']) esperar(`${m} /api/diagnosticos (sem leitura)`, await chamar('diagnosticos', null, { metodo: m }), 404);
esperar('GET /api/exportar', await chamar('exportar', null, { metodo: 'GET' }), 404);

const ok = novo();
esperar('diagnóstico válido', await chamar('diagnosticos', ok), 200);
esperar('reenvio idêntico (idempotente)', await chamar('diagnosticos', ok), 200);
esperar('reenvio com respostas diferentes', await chamar('diagnosticos', { ...ok, respostas: { sebis: sebis(5), complementares: comp } }), 409);
const invalidos = {
  'sem aceite': (d) => { d.aceite = false; },
  'código inexistente': (d) => { d.codigo = 'CD-NAO-EXISTE'; },
  'id não UUID': (d) => { d.id = '123'; },
  'SeBIS faltando item': (d) => { delete d.respostas.sebis.sebis_16; },
  'SeBIS valor 0': (d) => { d.respostas.sebis.sebis_01 = 0; },
  'SeBIS valor 6': (d) => { d.respostas.sebis.sebis_01 = 6; },
  'SeBIS texto': (d) => { d.respostas.sebis.sebis_01 = '3'; },
  'SeBIS decimal': (d) => { d.respostas.sebis.sebis_01 = 2.5; },
  'SeBIS id extra': (d) => { d.respostas.sebis.extra = 1; },
  'complementar inválida': (d) => { d.respostas.complementares.comp_2fa = 'talvez'; },
  'complementar faltando': (d) => { delete d.respostas.complementares.comp_perfil; },
  'data inválida': (d) => { d.aceiteEm = 'ontem'; },
  'data 31/02': (d) => { d.aceiteEm = '2026-02-31T10:00:00Z'; },
  'respostas null': (d) => { d.respostas = null; },
};
for (const [nome, mut] of Object.entries(invalidos)) esperar(`inválido: ${nome}`, await chamar('diagnosticos', novo(mut)), 400);
esperar('versão do questionário errada', await chamar('diagnosticos', novo((d) => { d.questionarioVersao = 'x'; })), 409);

const nota = [5, 4, 3, 2, 1];
esperar('satisfação sem diagnóstico', await chamar('satisfacao', { diagnosticoId: crypto.randomUUID(), notas: nota }), 404);
esperar('satisfação nota 6', await chamar('satisfacao', { diagnosticoId: ok.id, notas: [1, 2, 3, 4, 6] }), 400);
esperar('satisfação 4 notas', await chamar('satisfacao', { diagnosticoId: ok.id, notas: [1, 2, 3, 4] }), 400);
esperar('satisfação comentário 1001', await chamar('satisfacao', { diagnosticoId: ok.id, notas: nota, comentario: 'a'.repeat(1001) }), 400);
esperar('satisfação válida', await chamar('satisfacao', { diagnosticoId: ok.id, notas: nota, comentario: 'bom' }), 200);
esperar('satisfação repetida igual', await chamar('satisfacao', { diagnosticoId: ok.id, notas: nota, comentario: 'bom' }), 200);
esperar('satisfação repetida diferente', await chamar('satisfacao', { diagnosticoId: ok.id, notas: [1, 1, 1, 1, 1] }), 409);

const par = await Promise.all(Array.from({ length: 10 }, () => chamar('diagnosticos', novo((d) => { d.id = ok.id; d.aceiteEm = ok.aceiteEm; }))));
esperar('10 envios paralelos do mesmo id (sem erro 5xx)', par.every((s) => s === 200 || s === 409), true);

console.log(falhas === 0 ? '\nTodos os casos passaram.' : `\n${falhas} caso(s) falharam.`);
process.exit(falhas === 0 ? 0 : 1);
