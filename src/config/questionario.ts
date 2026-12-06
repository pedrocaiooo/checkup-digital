// Questionário do Check-up Digital — configuração versionada.
// Dono: Pena (conteúdo). Qualquer mudança de texto, ordem, dimensão ou direção
// de item exige nova QUESTIONARIO_VERSAO.
//
// MA_01 — Security Behavior Intentions Scale (SeBIS)
// Egelman, S.; Peer, E. Scaling the Security Wall: Developing a Security Behavior
// Intentions Scale (SeBIS). CHI 2015, p. 2873–2882. DOI 10.1145/2702123.2702249.
//
// Os textos em português são TRADUÇÃO/ADAPTAÇÃO própria da equipe, sem validação
// brasileira. Até a v1.1.0 os enunciados invertidos foram mantidos invertidos, como
// no original, e o cálculo aplicava 6 − resposta (ver nota da v1.2.0 abaixo).
//
// v1.2.0 (06/12/2026): os 6 itens originalmente invertidos (05, 08, 09, 10, 11
// e 13) foram reescritos em forma POSITIVA, seguindo a Refined SeBIS (Sawaya et
// al., CHI 2017), que fez a mesma reescrita. Motivo: com frases que descrevem um
// hábito ruim, o participante precisava parar para descobrir se "Sempre" era bom
// ou ruim. Agora, em todos os 16 itens, "Sempre" = hábito mais seguro, e nenhum
// item é invertido no cálculo. Respostas brutas das versões 1.0.0/1.1.0 seguem a
// direção antiga (as médias gravadas no envio já estão corrigidas).
//
// Conferência (01/12/2026): os 16 enunciados em inglês foram conferidos com a
// reprodução do formulário em psytests.org e com o apêndice da Refined SeBIS
// (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926), que reescreve exatamente
// os 6 itens originalmente invertidos (05, 08, 09, 10, 11, 13 abaixo) e mantém a
// ordem por subescala usada aqui. O PDF original (ACM DL) não pôde ser aberto
// durante a conferência — revisar contra ele antes da publicação definitiva.

import type { Dimensao, ItemSebis, OpcaoComplementar, PerguntaComplementar, RespostaLikert } from '../lib/types';

export const QUESTIONARIO_VERSAO = 'sebis-ptbr-1.2.0';

const REF = 'Egelman & Peer (2015), SeBIS, CHI 2015, DOI 10.1145/2702123.2702249 — tradução/adaptação PT-BR da equipe, sem validação brasileira';

export const OPCOES_LIKERT: { valor: RespostaLikert; rotulo: string }[] = [
  { valor: 1, rotulo: 'Nunca' },
  { valor: 2, rotulo: 'Raramente' },
  { valor: 3, rotulo: 'Às vezes' },
  { valor: 4, rotulo: 'Frequentemente' },
  { valor: 5, rotulo: 'Sempre' },
];

export const NOMES_DIMENSAO: Record<Dimensao, string> = {
  senhas: 'Senhas',
  dispositivo: 'Proteção dos aparelhos',
  atualizacoes: 'Atualizações',
  atencao: 'Atenção a links e sites',
};

export const ITENS_SEBIS: ItemSebis[] = [
  // Proteção de dispositivos (device securement)
  {
    id: 'sebis_01',
    texto: 'Deixo o computador configurado para bloquear a tela sozinho quando fico um tempo sem usá-lo.',
    textoOriginal: "I set my computer screen to automatically lock if I don't use it for a prolonged period of time.",
    dimensao: 'dispositivo',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_02',
    texto: 'Uso senha ou código para desbloquear meu notebook ou tablet.',
    textoOriginal: 'I use a password/passcode to unlock my laptop or tablet.',
    dimensao: 'dispositivo',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_03',
    texto: 'Bloqueio a tela do computador quando me afasto dele.',
    textoOriginal: 'I manually lock my computer screen when I step away from it.',
    dimensao: 'dispositivo',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_04',
    texto: 'Uso PIN ou senha para desbloquear meu celular.',
    textoOriginal: 'I use a PIN or passcode to unlock my mobile phone.',
    dimensao: 'dispositivo',
    invertido: false,
    referencia: REF,
  },
  // Escolha de senhas (password generation)
  {
    id: 'sebis_05',
    texto: 'Troco minhas senhas de tempos em tempos, mesmo quando ninguém me obriga.',
    textoOriginal: 'I do not change my passwords, unless I have to.',
    dimensao: 'senhas',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  {
    id: 'sebis_06',
    texto: 'Uso senhas diferentes para as diferentes contas que tenho.',
    textoOriginal: 'I use different passwords for different accounts that I have.',
    dimensao: 'senhas',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_07',
    texto: 'Quando crio uma conta nova na internet, procuro usar uma senha mais forte do que o mínimo exigido pelo site.',
    textoOriginal: "When I create a new online account, I try to use a password that goes beyond the site's minimum requirements.",
    dimensao: 'senhas',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_08',
    texto: 'Coloco caracteres especiais (como @, # ou !) nas minhas senhas, mesmo quando o site não exige.',
    textoOriginal: "I do not include special characters in my password if it's not required.",
    dimensao: 'senhas',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  // Atenção preventiva (proactive awareness)
  {
    id: 'sebis_09',
    texto: 'Quando alguém me manda um link, confiro para onde ele leva antes de abrir.',
    textoOriginal: 'When someone sends me a link, I open it without first verifying where it goes.',
    dimensao: 'atencao',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  {
    id: 'sebis_10',
    texto: 'Confiro o endereço na barra do navegador para ter certeza de que estou no site certo.',
    textoOriginal: "I know what website I'm visiting based on its look and feel, rather than by looking at the URL bar.",
    dimensao: 'atencao',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  {
    id: 'sebis_11',
    texto: 'Antes de enviar informações em um site, confiro se o envio é seguro (por exemplo, endereço com "https://" ou ícone de cadeado).',
    textoOriginal: 'I submit information to websites without first verifying that it will be sent securely (e.g., SSL, "https://", a lock icon).',
    dimensao: 'atencao',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  {
    id: 'sebis_12',
    texto: 'Antes de clicar em um link, passo o mouse por cima (ou, no celular, toco e seguro) para ver para onde ele leva.',
    textoOriginal: 'When browsing websites, I mouseover links to see where they go, before clicking them.',
    dimensao: 'atencao',
    invertido: false,
    referencia: REF + '. Adaptação: incluído o equivalente no celular (tocar e segurar).',
  },
  {
    id: 'sebis_13',
    texto: 'Se percebo um problema de segurança, tomo uma providência (resolvo ou aviso alguém), em vez de achar que outra pessoa vai resolver.',
    textoOriginal: 'If I discover a security problem, I continue what I was doing because I assume someone else will fix it.',
    dimensao: 'atencao',
    invertido: false,
    referencia: REF + '. Reescrito em forma positiva ("Sempre" = hábito seguro), como na Refined SeBIS (Sawaya et al., CHI 2017, DOI 10.1145/3025453.3025926); o original acima era invertido.',
  },
  // Atualização (updating)
  {
    id: 'sebis_14',
    texto: 'Quando aparece um aviso de atualização de programa ou aplicativo, eu instalo logo.',
    textoOriginal: "When I'm prompted about a software update, I install it right away.",
    dimensao: 'atualizacoes',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_15',
    texto: 'Procuro manter atualizados os programas e aplicativos que uso.',
    textoOriginal: 'I try to make sure that the programs I use are up-to-date.',
    dimensao: 'atualizacoes',
    invertido: false,
    referencia: REF,
  },
  {
    id: 'sebis_16',
    texto: 'Confiro se o meu antivírus está se atualizando regularmente.',
    textoOriginal: 'I verify that my anti-virus software has been regularly updating itself.',
    dimensao: 'atualizacoes',
    invertido: false,
    referencia: REF,
  },
];

/** Blocos para paginação do questionário (um por dimensão). */
export const BLOCOS_SEBIS: { dimensao: Dimensao; titulo: string; descricao: string; itens: string[] }[] = [
  {
    dimensao: 'dispositivo',
    titulo: 'Proteção dos aparelhos',
    descricao: 'Como você protege o computador, o notebook, o tablet e o celular.',
    itens: ['sebis_01', 'sebis_02', 'sebis_03', 'sebis_04'],
  },
  {
    dimensao: 'senhas',
    titulo: 'Senhas',
    descricao: 'Como você cria e cuida das suas senhas. Não digite nenhuma senha aqui.',
    itens: ['sebis_05', 'sebis_06', 'sebis_07', 'sebis_08'],
  },
  {
    dimensao: 'atencao',
    titulo: 'Atenção a links e sites',
    descricao: 'Como você lida com links, sites e problemas de segurança.',
    itens: ['sebis_09', 'sebis_10', 'sebis_11', 'sebis_12', 'sebis_13'],
  },
  {
    dimensao: 'atualizacoes',
    titulo: 'Atualizações',
    descricao: 'Como você mantém programas e aplicativos em dia.',
    itens: ['sebis_14', 'sebis_15', 'sebis_16'],
  },
];

export const INSTRUCAO_SEBIS =
  'Para cada frase, escolha com que frequência ela acontece com você. Não existe resposta certa ou errada: responda pensando no que você realmente faz.';

export const ROTULOS_OPCAO_COMPLEMENTAR: Record<OpcaoComplementar, string> = {
  sim: 'Sim',
  nao: 'Não',
  nao_sei: 'Não sei',
  nao_se_aplica: 'Não se aplica',
};

/**
 * Perguntas complementares de autoria própria. Analisadas separadamente,
 * NÃO entram no escore SeBIS. Nunca pedem senhas, códigos, CNPJ ou dados de clientes.
 */
export const PERGUNTAS_COMPLEMENTARES: PerguntaComplementar[] = [
  {
    id: 'comp_2fa',
    texto: 'Nas contas mais importantes do negócio (e-mail, WhatsApp, redes sociais, banco), a verificação em duas etapas está ativada?',
    ajuda: 'É quando, além da senha, o serviço pede um código ou uma confirmação no celular para entrar. Não digite nenhum código aqui.',
    opcoes: ['sim', 'nao', 'nao_sei'],
    tipo: 'sim_nao',
  },
  {
    id: 'comp_backup',
    texto: 'Você faz cópias de segurança (backup) dos arquivos e informações importantes do negócio com regularidade?',
    ajuda: 'Por exemplo: fotos de produtos, planilhas, notas, contatos de fornecedores, guardados também na nuvem ou em um HD externo.',
    opcoes: ['sim', 'nao', 'nao_sei', 'nao_se_aplica'],
    tipo: 'sim_nao',
  },
  {
    id: 'comp_recuperacao',
    texto: 'As contas importantes do negócio têm e-mail e telefone de recuperação atualizados?',
    ajuda: 'São os contatos usados para recuperar a conta se você esquecer a senha ou perder o celular. Não informe esses dados aqui.',
    opcoes: ['sim', 'nao', 'nao_sei', 'nao_se_aplica'],
    tipo: 'sim_nao',
  },
  {
    id: 'comp_perfil',
    texto: 'Qual opção descreve melhor a sua atuação?',
    ajuda: 'Serve apenas para descrever o grupo de participantes. Não pedimos nome do negócio nem CNPJ.',
    opcoes: [],
    tipo: 'perfil',
    rotulosPerfil: [
      { valor: 'mei', rotulo: 'Microempreendedor(a) individual (MEI)' },
      { valor: 'autonomo', rotulo: 'Trabalhador(a) autônomo(a)' },
      { valor: 'pequena_empresa', rotulo: 'Responsável por pequena empresa' },
      { valor: 'outro', rotulo: 'Outro' },
      { valor: 'prefiro_nao_dizer', rotulo: 'Prefiro não dizer' },
    ],
  },
];

/** Valores aceitos para cada pergunta complementar (usado na validação do cliente e do Worker). */
export function valoresValidosComplementar(p: PerguntaComplementar): string[] {
  return p.tipo === 'perfil' ? (p.rotulosPerfil ?? []).map((r) => r.valor) : [...p.opcoes];
}
