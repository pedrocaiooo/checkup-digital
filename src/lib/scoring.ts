// Pontuação SeBIS — funções puras, sem DOM nem APIs do Worker (usadas no cliente e no servidor).
// Regra (documento do projeto, seção 03): nunca=1 … sempre=5; item invertido = 6 − resposta;
// média global dos 16 itens e média por dimensão, sem arredondamento intermediário;
// exige respostas completas (não imputa faltantes). Sem categorias de risco.

import { ITENS_SEBIS, PERGUNTAS_COMPLEMENTARES, valoresValidosComplementar } from '../config/questionario';
import type { Dimensao, RespostaLikert, RespostasDiagnostico, ResultadoPontuacao } from './types';

export interface ResultadoValidacao {
  completo: boolean;
  /** ids obrigatórios sem resposta */
  faltantes: string[];
  /** ids desconhecidos ou com valor fora do permitido */
  invalidos: string[];
}

const DIMENSOES: Dimensao[] = ['senhas', 'dispositivo', 'atualizacoes', 'atencao'];

function ehLikert(v: unknown): v is RespostaLikert {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5;
}

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Valida as respostas SeBIS: todos os 16 itens, valores inteiros 1..5, nenhum id desconhecido. */
export function validarSebis(sebis: unknown): ResultadoValidacao {
  const obj = ehObjeto(sebis) ? sebis : {};
  const idsValidos = new Set(ITENS_SEBIS.map((i) => i.id));
  const faltantes: string[] = [];
  const invalidos: string[] = [];
  for (const item of ITENS_SEBIS) {
    const v = obj[item.id];
    if (v === undefined || v === null) faltantes.push(item.id);
    else if (!ehLikert(v)) invalidos.push(item.id);
  }
  for (const k of Object.keys(obj)) if (!idsValidos.has(k)) invalidos.push(k);
  return { completo: faltantes.length === 0 && invalidos.length === 0, faltantes, invalidos };
}

/** Valida o diagnóstico inteiro: SeBIS + todas as perguntas complementares (inclusive perfil). */
export function validarCompletude(respostas: RespostasDiagnostico | unknown): ResultadoValidacao {
  const r = ehObjeto(respostas) ? respostas : {};
  const s = validarSebis(r.sebis);
  const comp = ehObjeto(r.complementares) ? r.complementares : {};
  const faltantes = [...s.faltantes];
  const invalidos = [...s.invalidos];
  const idsComp = new Set(PERGUNTAS_COMPLEMENTARES.map((p) => p.id));
  for (const p of PERGUNTAS_COMPLEMENTARES) {
    const v = comp[p.id];
    if (v === undefined || v === null || v === '') faltantes.push(p.id);
    else if (typeof v !== 'string' || !valoresValidosComplementar(p).includes(v)) invalidos.push(p.id);
  }
  for (const k of Object.keys(comp)) if (!idsComp.has(k)) invalidos.push(k);
  return { completo: faltantes.length === 0 && invalidos.length === 0, faltantes, invalidos };
}

/** Escore corrigido de um item: invertido → 6 − resposta; normal → resposta. */
export function escoreCorrigido(resposta: RespostaLikert, invertido: boolean): number {
  return invertido ? 6 - resposta : resposta;
}

/**
 * Calcula médias (1..5) sem arredondamento. Lança Error se as respostas
 * estiverem incompletas ou inválidas — nunca imputa valores.
 */
export function calcularPontuacao(sebis: Record<string, RespostaLikert>): ResultadoPontuacao {
  const v = validarSebis(sebis);
  if (!v.completo) {
    throw new Error(
      `Respostas SeBIS incompletas ou inválidas (faltantes: ${v.faltantes.join(', ') || 'nenhum'}; inválidos: ${v.invalidos.join(', ') || 'nenhum'})`,
    );
  }
  const escoresCorrigidos: Record<string, number> = {};
  const somas = Object.fromEntries(DIMENSOES.map((d) => [d, 0])) as Record<Dimensao, number>;
  const contagens = Object.fromEntries(DIMENSOES.map((d) => [d, 0])) as Record<Dimensao, number>;
  let soma = 0;
  for (const item of ITENS_SEBIS) {
    const e = escoreCorrigido(sebis[item.id], item.invertido);
    escoresCorrigidos[item.id] = e;
    soma += e;
    somas[item.dimensao] += e;
    contagens[item.dimensao] += 1;
  }
  const mediasDimensao = Object.fromEntries(
    DIMENSOES.map((d) => [d, somas[d] / contagens[d]]),
  ) as Record<Dimensao, number>;
  return { mediaGlobal: soma / ITENS_SEBIS.length, mediasDimensao, escoresCorrigidos };
}

/**
 * Transformação de APRESENTAÇÃO para 0–100: (média − 1) × 25.
 * Não arredonda — arredonde apenas na tela (ex.: Math.round). Não é ponto de corte validado.
 */
export function paraEscala100(media: number): number {
  return (media - 1) * 25;
}
