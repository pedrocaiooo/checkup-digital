// Motor determinístico de recomendações (sem IA) — funções puras, usadas no cliente e no Worker.
// Regras e catálogo em src/config/recomendacoes.ts (REGRAS_VERSAO).

import { ITENS_SEBIS, PERGUNTAS_COMPLEMENTARES } from '../config/questionario';
import {
  ACOES,
  LIMIAR_ALTA,
  LIMIAR_OPORTUNIDADE,
  MAX_DESTAQUE,
  ORDEM_PRIORIDADE,
  REGRAS_COMPLEMENTARES,
  REGRAS_SEBIS,
  VALORES_QUE_ALERTAM,
} from '../config/recomendacoes';
import { escoreCorrigido, validarCompletude } from './scoring';
import type { Prioridade, Recomendacao, RespostasDiagnostico } from './types';

export interface ResultadoRecomendacoes {
  /** até MAX_DESTAQUE ações prioritárias */
  destaque: Recomendacao[];
  /** demais ações, na mesma ordem */
  checklist: Recomendacao[];
  /** true quando nenhuma regra disparou → mostrar mensagem de manutenção */
  semAlertas: boolean;
}

/** Prioridade gerada por um escore corrigido (1..5), ou null quando é prática frequente. */
export function prioridadePorEscore(escore: number): Prioridade | null {
  if (escore <= LIMIAR_ALTA) return 'alta';
  if (escore <= LIMIAR_OPORTUNIDADE) return 'oportunidade';
  return null;
}

/**
 * Gera recomendações a partir das respostas. Mesmas respostas + mesma versão → mesmo resultado.
 * Lança Error se as respostas estiverem incompletas ou inválidas (não imputa).
 */
export function gerarRecomendacoes(respostas: RespostasDiagnostico): ResultadoRecomendacoes {
  const v = validarCompletude(respostas);
  if (!v.completo) {
    throw new Error(
      `Respostas incompletas ou inválidas (faltantes: ${v.faltantes.join(', ') || 'nenhum'}; inválidos: ${v.invalidos.join(', ') || 'nenhum'})`,
    );
  }

  // acaoId -> recomendação acumulada (dedup por ID)
  const porAcao = new Map<string, Recomendacao>();
  const disparar = (acaoId: string, prioridade: Prioridade, origem: string) => {
    const atual = porAcao.get(acaoId);
    if (!atual) {
      porAcao.set(acaoId, { acaoId, prioridade, origem: [origem] });
      return;
    }
    if (!atual.origem.includes(origem)) atual.origem.push(origem);
    if (ORDEM_PRIORIDADE[prioridade] < ORDEM_PRIORIDADE[atual.prioridade]) atual.prioridade = prioridade;
  };

  for (const item of ITENS_SEBIS) {
    const acaoId = REGRAS_SEBIS[item.id];
    if (!acaoId) continue;
    const p = prioridadePorEscore(escoreCorrigido(respostas.sebis[item.id], item.invertido));
    if (p) disparar(acaoId, p, item.id);
  }

  for (const pergunta of PERGUNTAS_COMPLEMENTARES) {
    const acaoId = REGRAS_COMPLEMENTARES[pergunta.id];
    if (!acaoId) continue;
    const valor = respostas.complementares[pergunta.id];
    if ((VALORES_QUE_ALERTAM as readonly string[]).includes(valor)) disparar(acaoId, 'complementar', pergunta.id);
  }

  // Ordena por prioridade; desempate estável pela posição no catálogo.
  const posicao = new Map(ACOES.map((a, i) => [a.id, i]));
  const todas = [...porAcao.values()].sort(
    (a, b) =>
      ORDEM_PRIORIDADE[a.prioridade] - ORDEM_PRIORIDADE[b.prioridade] ||
      (posicao.get(a.acaoId) ?? Infinity) - (posicao.get(b.acaoId) ?? Infinity),
  );

  return {
    destaque: todas.slice(0, MAX_DESTAQUE),
    checklist: todas.slice(MAX_DESTAQUE),
    semAlertas: todas.length === 0,
  };
}

/** IDs das ações recomendadas (destaque + checklist, em ordem) — para gravar em recomendacoes_ids. */
export function idsRecomendacoes(r: ResultadoRecomendacoes): string[] {
  return [...r.destaque, ...r.checklist].map((x) => x.acaoId);
}
