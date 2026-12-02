// MA_02 — Avaliação de satisfação (autoria própria da equipe).
// Escala 1..5 (discordo totalmente … concordo totalmente) + comentário opcional.
// A ordem dos itens corresponde às notas q1..q5 do SatisfacaoPayload.

export const SATISFACAO_VERSAO = 'ma02-1.0.0';

export const ITENS_SATISFACAO: { id: string; texto: string }[] = [
  { id: 'q1', texto: 'Foi fácil responder ao questionário.' },
  { id: 'q2', texto: 'O resultado apresentado foi claro.' },
  { id: 'q3', texto: 'As recomendações foram úteis para o negócio.' },
  { id: 'q4', texto: 'Aprendi algo novo sobre segurança digital.' },
  { id: 'q5', texto: 'Pretendo implementar pelo menos uma recomendação.' },
];

export const OPCOES_SATISFACAO: { valor: 1 | 2 | 3 | 4 | 5; rotulo: string }[] = [
  { valor: 1, rotulo: 'Discordo totalmente' },
  { valor: 2, rotulo: 'Discordo' },
  { valor: 3, rotulo: 'Nem concordo nem discordo' },
  { valor: 4, rotulo: 'Concordo' },
  { valor: 5, rotulo: 'Concordo totalmente' },
];

export const INSTRUCAO_SATISFACAO = 'Para terminar, conte o que achou. Escolha o quanto você concorda com cada frase.';

export const PERGUNTA_COMENTARIO = 'Comentário (opcional): o que foi mais útil ou o que poderia melhorar?';

export const AJUDA_COMENTARIO = 'Por favor, não escreva nomes, telefones, nome do negócio ou dados de clientes.';

export const COMENTARIO_MAX = 1000;
