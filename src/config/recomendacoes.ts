// Catálogo de ações e regras de recomendação — configuração versionada.
// Dono: Pena (conteúdo). Qualquer mudança em ações, mapeamentos, limiares ou
// ordem do catálogo exige nova REGRAS_VERSAO.
//
// Regras (documento do projeto, seção 04 — heurísticas educativas da equipe, NÃO validadas):
//  - Item SeBIS com escore corrigido 1 ou 2 → prioridade 'alta'; 3 → 'oportunidade'; 4 ou 5 → sem alerta.
//  - Complementar 'nao' ou 'nao_sei' → prioridade 'complementar'; 'sim' e 'nao_se_aplica' → nada.
//  - Uma ação disparada por vários sinais fica com a prioridade mais forte entre eles.
//  - Ordem: alta → complementar → oportunidade; desempate estável pela ordem de ACOES.
//  - No máximo MAX_DESTAQUE ações em destaque; as demais vão para o checklist.
//
// Textos: autoria própria da equipe, fundamentados na Cartilha de Segurança para
// Internet do CERT.br (https://cartilha.cert.br/fasciculos/, consulta em 01/12/2026).

import type { Acao, Prioridade } from '../lib/types';

export const REGRAS_VERSAO = 'regras-1.0.0';

export const MAX_DESTAQUE = 3;

/** Ordem de prioridade (menor = mais urgente). */
export const ORDEM_PRIORIDADE: Record<Prioridade, number> = {
  alta: 0,
  complementar: 1,
  oportunidade: 2,
};

export const ROTULOS_PRIORIDADE: Record<Prioridade, string> = {
  alta: 'Prioridade alta',
  complementar: 'Recomendado',
  oportunidade: 'Oportunidade de melhoria',
};

const CERT = (fasciculo: string, slug: string) => ({
  nome: `CERT.br — Cartilha de Segurança para Internet, fascículo “${fasciculo}”`,
  url: `https://cartilha.cert.br/fasciculos/${slug}/fasciculo-${slug}.pdf`,
});

/** Catálogo. A ORDEM deste array é o critério de desempate entre ações de mesma prioridade. */
export const ACOES: Acao[] = [
  {
    id: 'acao_2fa',
    titulo: 'Ative a verificação em duas etapas',
    motivo: 'Com ela, mesmo que alguém descubra sua senha, não consegue entrar na conta sem a segunda confirmação no seu celular.',
    passos: [
      'Comece pelo e-mail principal, pelo WhatsApp e pelas redes sociais do negócio.',
      'Procure em Configurações > Segurança a opção “verificação em duas etapas” ou “autenticação em dois fatores”.',
      'Prefira um aplicativo autenticador ou a confirmação no app em vez de SMS, quando houver.',
      'Nunca passe a ninguém os códigos que chegam para você — nem para quem diz ser do suporte.',
    ],
    fonte: CERT('Autenticação', 'autenticacao'),
  },
  {
    id: 'acao_senhas_fortes_unicas',
    titulo: 'Use senhas longas e diferentes em cada conta',
    motivo: 'Quando uma senha vaza em um site, criminosos testam a mesma senha em outros serviços. Senhas únicas e longas impedem esse efeito dominó.',
    passos: [
      'Crie senhas longas, como uma frase com várias palavras, números e símbolos.',
      'Não repita a mesma senha em contas diferentes, principalmente no e-mail e no banco.',
      'Considere usar um gerenciador de senhas para guardar todas com segurança.',
      'Troque a senha na hora se suspeitar que ela vazou ou se alguém a viu.',
    ],
    fonte: CERT('Autenticação', 'autenticacao'),
  },
  {
    id: 'acao_links_mensagens',
    titulo: 'Desconfie de links e pedidos inesperados',
    motivo: 'Golpes por mensagem e e-mail usam links falsos e pedidos urgentes (como pagamentos ou códigos) para enganar a vítima.',
    passos: [
      'Antes de clicar, confira quem enviou e para onde o link leva.',
      'Desconfie de urgência, prêmios, cobranças ou pedidos de dinheiro e de códigos.',
      'Confirme pedidos por outro canal: ligue para a pessoa ou empresa usando um número que você já conhece.',
      'Na dúvida, não clique: acesse o site digitando o endereço você mesmo(a).',
    ],
    fonte: CERT('Golpes: Evite Fraudes', 'golpes-evite-fraudes'),
  },
  {
    id: 'acao_verificar_sites',
    titulo: 'Confira o endereço do site antes de digitar dados',
    motivo: 'Sites falsos copiam a aparência de bancos e lojas. O endereço é o que mostra se você está no lugar certo.',
    passos: [
      'Olhe o endereço completo na barra do navegador antes de fazer login ou pagar.',
      'Verifique se o endereço começa com “https://” e se o nome está escrito corretamente.',
      'Para banco e serviços importantes, use o aplicativo oficial ou um favorito salvo.',
    ],
    fonte: CERT('Golpes: Não se Deixe Enganar', 'golpes'),
  },
  {
    id: 'acao_atualizacoes',
    titulo: 'Mantenha celular, computador e aplicativos atualizados',
    motivo: 'Atualizações corrigem falhas de segurança que criminosos exploram. Aparelho desatualizado fica mais exposto.',
    passos: [
      'Ative as atualizações automáticas do sistema e dos aplicativos.',
      'Instale atualizações só de fontes oficiais (loja de aplicativos ou site do fabricante).',
      'Se usa antivírus, confira de vez em quando se ele está ativo e atualizado.',
    ],
    fonte: CERT('Computadores', 'computadores'),
  },
  {
    id: 'acao_bloqueio_dispositivos',
    titulo: 'Ative o bloqueio de tela nos aparelhos',
    motivo: 'Se o aparelho for perdido, furtado ou ficar sozinho no balcão, o bloqueio impede que outra pessoa acesse suas contas e conversas.',
    passos: [
      'No celular, ative senha, PIN ou biometria para desbloquear.',
      'Configure o bloqueio automático da tela após poucos minutos sem uso.',
      'No computador, bloqueie a tela ao se afastar (no Windows: tecla Windows + L).',
    ],
    fonte: CERT('Celulares e Tablets', 'celulares-e-tablets'),
  },
  {
    id: 'acao_backup',
    titulo: 'Faça cópias de segurança (backup)',
    motivo: 'Defeito, furto ou vírus de sequestro podem apagar fotos, planilhas e contatos do negócio. Com backup, você recupera o que importa.',
    passos: [
      'Liste os arquivos que o negócio não pode perder.',
      'Ative o backup automático na nuvem ou copie para um HD externo com frequência definida.',
      'De tempos em tempos, teste se consegue restaurar um arquivo do backup.',
    ],
    fonte: CERT('Backup', 'backup'),
  },
  {
    id: 'acao_recuperacao_contas',
    titulo: 'Prepare a recuperação das suas contas',
    motivo: 'Se você perder o celular ou a senha, um e-mail e telefone de recuperação atualizados permitem retomar a conta antes de um criminoso.',
    passos: [
      'Revise o e-mail e o telefone de recuperação nas contas principais.',
      'Quando o serviço oferecer, gere códigos de recuperação e guarde-os em local seguro, fora do celular.',
      'Remova aparelhos e contatos antigos que você não usa mais.',
    ],
    fonte: CERT('Autenticação', 'autenticacao'),
  },
  {
    id: 'acao_agir_problemas',
    titulo: 'Ao notar algo estranho, aja logo',
    motivo: 'Agir rápido diante de um problema de segurança diminui o prejuízo. Esperar que outra pessoa resolva pode dar tempo ao golpista.',
    passos: [
      'Se notar algo suspeito, pare o que está fazendo e troque a senha da conta afetada.',
      'Avise o banco, a plataforma ou o serviço envolvido pelos canais oficiais.',
      'Avise clientes e contatos se sua conta estiver sendo usada para pedir dinheiro.',
    ],
    fonte: CERT('Golpes: Caiu? Veja o que Fazer', 'golpes-o-que-fazer'),
  },
];

export const ACOES_POR_ID: Record<string, Acao> = Object.fromEntries(ACOES.map((a) => [a.id, a]));

/** Item SeBIS → ação (sinal "escore corrigido baixo"). */
export const REGRAS_SEBIS: Record<string, string> = {
  sebis_01: 'acao_bloqueio_dispositivos',
  sebis_02: 'acao_bloqueio_dispositivos',
  sebis_03: 'acao_bloqueio_dispositivos',
  sebis_04: 'acao_bloqueio_dispositivos',
  sebis_05: 'acao_senhas_fortes_unicas',
  sebis_06: 'acao_senhas_fortes_unicas',
  sebis_07: 'acao_senhas_fortes_unicas',
  sebis_08: 'acao_senhas_fortes_unicas',
  sebis_09: 'acao_links_mensagens',
  sebis_10: 'acao_verificar_sites',
  sebis_11: 'acao_verificar_sites',
  sebis_12: 'acao_links_mensagens',
  sebis_13: 'acao_agir_problemas',
  sebis_14: 'acao_atualizacoes',
  sebis_15: 'acao_atualizacoes',
  sebis_16: 'acao_atualizacoes',
};

/** Pergunta complementar → ação (disparada por 'nao' ou 'nao_sei'). comp_perfil não gera ação. */
export const REGRAS_COMPLEMENTARES: Record<string, string> = {
  comp_2fa: 'acao_2fa',
  comp_backup: 'acao_backup',
  comp_recuperacao: 'acao_recuperacao_contas',
};

/** Valores de complementar que geram orientação. */
export const VALORES_QUE_ALERTAM = ['nao', 'nao_sei'] as const;

/** Limiares sobre o escore corrigido (1..5). */
export const LIMIAR_ALTA = 2;          // ≤ 2 → alta
export const LIMIAR_OPORTUNIDADE = 3;  // = 3 → oportunidade; ≥ 4 → sem alerta
