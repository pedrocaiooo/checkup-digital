import {
  ITENS_SEBIS,
  PERGUNTAS_COMPLEMENTARES,
  ROTULOS_OPCAO_COMPLEMENTAR,
} from '../config/questionario';
import { validarCompletude } from './scoring';
import type { PerguntaComplementar, RespostaLikert, RespostasDiagnostico } from './types';

export function opcoesComplementares(pergunta: PerguntaComplementar) {
  if (pergunta.tipo === 'perfil') return pergunta.rotulosPerfil ?? [];
  return pergunta.opcoes.map((valor) => ({ valor, rotulo: ROTULOS_OPCAO_COMPLEMENTAR[valor] }));
}

export function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function ehNota(valor: unknown): valor is RespostaLikert {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1 && valor <= 5;
}

export function lerRespostas(valor: unknown): RespostasDiagnostico | null {
  if (!validarCompletude(valor).completo) return null;
  const { sebis, complementares } = valor as RespostasDiagnostico;
  return {
    sebis: Object.fromEntries(ITENS_SEBIS.map(({ id }) => [id, sebis[id]])),
    complementares: Object.fromEntries(PERGUNTAS_COMPLEMENTARES.map(({ id }) => [id, complementares[id]])),
  };
}
