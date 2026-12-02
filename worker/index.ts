import { QUESTIONARIO_VERSAO } from '../src/config/questionario';
import { REGRAS_VERSAO } from '../src/config/recomendacoes';
import { COMENTARIO_MAX } from '../src/config/satisfacao';
import { gerarRecomendacoes, idsRecomendacoes } from '../src/lib/recommend';
import { ehNota, ehObjeto, lerRespostas } from '../src/lib/respostas';
import { calcularPontuacao } from '../src/lib/scoring';

interface Env {
  DB: D1Database;
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const dataIso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
const LIMITE_CORPO_BYTES = 64 * 1024;
// Aceite vem do relógio do aparelho; celulares com hora errada não podem travar o envio.
// 48h tolera fuso/relógio desajustado e ainda barra datas absurdas.
const TOLERANCIA_ACEITE_MS = 48 * 60 * 60 * 1000;

function json(dados: object, status = 200) {
  return Response.json(dados, { status, headers: { 'Cache-Control': 'no-store' } });
}

function erro(mensagem: string, status: number) {
  return json({ erro: mensagem }, status);
}

function lerCodigo(valor: unknown) {
  if (typeof valor !== 'string') return null;
  const codigo = valor.trim().toUpperCase();
  return codigo.length > 0 && codigo.length <= 64 ? codigo : null;
}

async function validarCodigo(db: D1Database, corpo: Record<string, unknown>) {
  const codigo = lerCodigo(corpo.codigo);
  if (!codigo) return erro('Informe o código do seu convite.', 400);

  const registro = await db.prepare('SELECT is_teste FROM codigos WHERE codigo = ? AND ativo = 1')
    .bind(codigo).first<{ is_teste: number }>();
  if (!registro) return erro('Código inválido ou inativo. Confira o código do convite.', 400);
  return json({ codigo, isTeste: registro.is_teste === 1 });
}

async function salvarDiagnostico(db: D1Database, corpo: Record<string, unknown>) {
  const codigo = lerCodigo(corpo.codigo);
  const { id, aceite, aceiteEm, questionarioVersao, regrasVersao } = corpo;
  if (typeof id !== 'string' || !uuid.test(id) || !codigo || aceite !== true ||
      typeof aceiteEm !== 'string' || !dataIso.test(aceiteEm)) {
    return erro('Os dados da participação estão incompletos ou inválidos.', 400);
  }
  const data = new Date(aceiteEm);
  const instante = data.getTime();
  if (!Number.isFinite(instante) || instante > Date.now() + TOLERANCIA_ACEITE_MS ||
      data.toISOString().replace('.000Z', 'Z') !== aceiteEm.replace('.000Z', 'Z')) {
    return erro('A data do aceite é inválida.', 400);
  }
  if (questionarioVersao !== QUESTIONARIO_VERSAO || regrasVersao !== REGRAS_VERSAO) {
    return erro('O questionário foi atualizado. Recarregue a página para iniciar com a versão atual.', 409);
  }
  const respostas = lerRespostas(corpo.respostas);
  if (!respostas) return erro('Responda a todas as perguntas usando as opções disponíveis.', 400);

  const pontuacao = calcularPontuacao(respostas.sebis);
  const recomendacoes = gerarRecomendacoes(respostas);
  const sebis = JSON.stringify(respostas.sebis);
  const complementares = JSON.stringify(respostas.complementares);
  const identificador = id.toLowerCase();

  const gravacao = await db.prepare(`
    INSERT INTO diagnosticos (
      id, codigo, questionario_versao, regras_versao, aceite, aceite_em,
      respostas_sebis, complementares, media_global, medias_dimensao, recomendacoes_ids, is_teste
    )
    SELECT ?, codigo, ?, ?, 1, ?, ?, ?, ?, ?, ?, is_teste
    FROM codigos WHERE codigo = ? AND ativo = 1
    ON CONFLICT(id) DO NOTHING
  `).bind(
    identificador, questionarioVersao, regrasVersao, data.toISOString(),
    sebis, complementares, pontuacao.mediaGlobal, JSON.stringify(pontuacao.mediasDimensao),
    JSON.stringify(idsRecomendacoes(recomendacoes)), codigo,
  ).run();

  if (gravacao.meta.changes === 1) return json({ salvo: true });

  const anterior = await db.prepare(`
    SELECT codigo, aceite_em, respostas_sebis, complementares, questionario_versao, regras_versao
    FROM diagnosticos WHERE id = ?
  `).bind(identificador).first<Record<string, string>>();
  if (!anterior) return erro('Código inválido ou inativo. Confira o código do convite.', 400);
  if (anterior.codigo !== codigo || anterior.aceite_em !== data.toISOString() ||
      anterior.respostas_sebis !== sebis || anterior.complementares !== complementares ||
      anterior.questionario_versao !== questionarioVersao || anterior.regras_versao !== regrasVersao) {
    return erro('Já existe um envio diferente para esta participação.', 409);
  }
  return json({ salvo: true });
}

async function salvarSatisfacao(db: D1Database, corpo: Record<string, unknown>) {
  const { diagnosticoId, notas, comentario } = corpo;
  if (typeof diagnosticoId !== 'string' || !uuid.test(diagnosticoId) ||
      !Array.isArray(notas) || notas.length !== 5 || !notas.every(ehNota)) {
    return erro('Informe as cinco notas da avaliação, de 1 a 5.', 400);
  }
  if (comentario !== undefined && (typeof comentario !== 'string' || comentario.length > COMENTARIO_MAX)) {
    return erro(`O comentário deve ter até ${COMENTARIO_MAX} caracteres.`, 400);
  }

  const id = diagnosticoId.toLowerCase();
  const texto = typeof comentario === 'string' ? comentario.trim() || null : null;
  const gravacao = await db.prepare(`
    INSERT INTO satisfacao (id, diagnostico_id, q1, q2, q3, q4, q5, comentario, is_teste)
    SELECT ?, id, ?, ?, ?, ?, ?, ?, is_teste FROM diagnosticos WHERE id = ?
    ON CONFLICT(diagnostico_id) DO NOTHING
  `).bind(crypto.randomUUID(), ...notas, texto, id).run();

  if (gravacao.meta.changes === 1) return json({ salvo: true });

  const anterior = await db.prepare(`
    SELECT q1, q2, q3, q4, q5, comentario FROM satisfacao WHERE diagnostico_id = ?
  `).bind(id).first<{ q1: number; q2: number; q3: number; q4: number; q5: number; comentario: string | null }>();
  if (!anterior) return erro('Diagnóstico não encontrado. Envie o questionário antes de avaliar.', 404);
  const notasGravadas = [anterior.q1, anterior.q2, anterior.q3, anterior.q4, anterior.q5];
  if (anterior.comentario !== texto || notasGravadas.some((nota, indice) => nota !== notas[indice])) {
    return erro('Uma avaliação diferente já foi enviada para este diagnóstico.', 409);
  }

  return json({ salvo: true });
}

const rotas = new Map([
  ['/api/codigos/validar', validarCodigo],
  ['/api/diagnosticos', salvarDiagnostico],
  ['/api/satisfacao', salvarSatisfacao],
]);

async function lerJsonLimitado(request: Request): Promise<unknown> {
  if (Number(request.headers.get('Content-Length')) > LIMITE_CORPO_BYTES) {
    return erro('Dados grandes demais.', 413);
  }
  if (!request.body) return null;

  const leitor = request.body.getReader();
  const bytes = new Uint8Array(LIMITE_CORPO_BYTES);
  let tamanho = 0;
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      if (tamanho + value.byteLength > LIMITE_CORPO_BYTES) {
        void leitor.cancel().catch(() => {});
        return erro('Dados grandes demais.', 413);
      }
      bytes.set(value, tamanho);
      tamanho += value.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(bytes.subarray(0, tamanho)));
  } catch {
    return null;
  } finally {
    leitor.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const rota = rotas.get(new URL(request.url).pathname);
    if (!rota || request.method !== 'POST') return erro('Rota não encontrada.', 404);

    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return erro('Envie os dados no formato JSON.', 415);
    }

    const corpo = await lerJsonLimitado(request);
    if (corpo instanceof Response) return corpo;
    if (!ehObjeto(corpo)) return erro('Os dados enviados são inválidos.', 400);

    try {
      return await rota(env.DB, corpo);
    } catch {
      return erro('O serviço está temporariamente indisponível. Tente novamente.', 503);
    }
  },
} satisfies ExportedHandler<Env>;
