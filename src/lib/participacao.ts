import { QUESTIONARIO_VERSAO } from '../config/questionario';
import { REGRAS_VERSAO } from '../config/recomendacoes';
import type { DiagnosticoPayload, SatisfacaoPayload } from './types';

export type Etapa = 'inicio' | 'aviso' | 'perguntas' | 'envio' | 'resultado' | 'plano' |
  'satisfacao' | 'envio-avaliacao' | 'encerramento';

export interface Participacao {
  etapa: Etapa;
  codigo: string;
  isTeste?: boolean;
  bloco: number;
  diagnostico?: DiagnosticoPayload;
  avaliacao?: SatisfacaoPayload;
  encerramento?: 'recusa' | 'avaliado' | 'sem-avaliacao';
}

const chave = 'checkup-digital:participacao';

export function inicio(codigo = ''): Participacao {
  return { etapa: 'inicio', bloco: 0, codigo };
}

export function carregarParticipacao(codigoConvite: string | null): Participacao {
  try {
    const texto = sessionStorage.getItem(chave);
    const sessao = texto ? JSON.parse(texto) as Participacao : null;
    if (sessao && typeof sessao.codigo === 'string' &&
        (codigoConvite === null || sessao.codigo === codigoConvite.trim().toUpperCase()) &&
        (!sessao.diagnostico || (
          sessao.diagnostico.questionarioVersao === QUESTIONARIO_VERSAO &&
          sessao.diagnostico.regrasVersao === REGRAS_VERSAO
        ))) {
      return sessao;
    }
  } catch {
    // O fluxo também funciona sem armazenamento de sessão.
  }
  return inicio(codigoConvite?.slice(0, 64).trim().toUpperCase());
}

export function guardarParticipacao(participacao: Participacao) {
  try {
    if (participacao.encerramento === 'recusa') {
      sessionStorage.removeItem(chave);
      return;
    }
    sessionStorage.setItem(chave, JSON.stringify(participacao));
  } catch {
    // As respostas continuam disponíveis em memória nesta página.
  }
}

export function novoDiagnostico(codigo: string): DiagnosticoPayload {
  return {
    id: crypto.randomUUID(),
    codigo,
    questionarioVersao: QUESTIONARIO_VERSAO,
    regrasVersao: REGRAS_VERSAO,
    aceite: true,
    aceiteEm: new Date().toISOString(),
    respostas: { sebis: {}, complementares: {} },
  };
}

export async function enviar<T>(rota: string, dados: object): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`/api/${rota}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error('Não foi possível confirmar o envio. Confira sua conexão e tente novamente.');
  }

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok || corpo === null) {
    throw new Error(
      typeof corpo?.erro === 'string'
        ? corpo.erro
        : 'Não foi possível confirmar o envio. Tente novamente em instantes.',
    );
  }
  return corpo as T;
}
