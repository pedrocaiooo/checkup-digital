// Contratos compartilhados entre UI (src/), motor (src/lib) e Worker (worker/).
// Dono: Maestro. Mudanças aqui devem ser combinadas entre Pena e Forja.

export type Dimensao = 'senhas' | 'dispositivo' | 'atualizacoes' | 'atencao';

/** 1=nunca 2=raramente 3=às vezes 4=frequentemente 5=sempre */
export type RespostaLikert = 1 | 2 | 3 | 4 | 5;

export interface ItemSebis {
  id: string;            // ex.: "sebis_01"
  texto: string;         // tradução/adaptação PT-BR revisada
  textoOriginal: string; // enunciado em inglês (Egelman & Peer, 2015)
  dimensao: Dimensao;
  invertido: boolean;
  referencia: string;
}

export type OpcaoComplementar = 'sim' | 'nao' | 'nao_sei' | 'nao_se_aplica';

export interface PerguntaComplementar {
  id: string;            // ex.: "comp_2fa"
  texto: string;
  ajuda?: string;
  opcoes: OpcaoComplementar[];       // opções exibidas
  tipo: 'sim_nao' | 'perfil';        // 'perfil' = escolha única com rótulos próprios
  rotulosPerfil?: { valor: string; rotulo: string }[];
}

export type Prioridade = 'alta' | 'oportunidade' | 'complementar';

export interface Acao {
  id: string;            // ex.: "acao_senhas_unicas"
  titulo: string;
  motivo: string;
  passos: string[];
  fonte: { nome: string; url: string }; // CERT.br
}

export interface Recomendacao {
  acaoId: string;
  prioridade: Prioridade;
  origem: string[];      // ids dos itens/perguntas que dispararam
}

export interface RespostasDiagnostico {
  sebis: Record<string, RespostaLikert>;       // itemId -> resposta bruta
  complementares: Record<string, string>;      // perguntaId -> valor
}

export interface ResultadoPontuacao {
  mediaGlobal: number;                         // 1..5 sem arredondamento
  mediasDimensao: Record<Dimensao, number>;
  escoresCorrigidos: Record<string, number>;   // itemId -> escore corrigido
}

/** 0–100 apenas para exibição: (média − 1) × 25, arredondado só na tela */
export type Escala100 = number;

export interface DiagnosticoPayload {
  id: string;                  // UUID gerado no cliente (idempotência)
  codigo: string;
  questionarioVersao: string;
  regrasVersao: string;
  aceite: true;
  aceiteEm: string;            // ISO
  respostas: RespostasDiagnostico;
}

export interface SatisfacaoPayload {
  diagnosticoId: string;
  notas: [number, number, number, number, number]; // 1..5
  comentario?: string;
}
