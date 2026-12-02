// Textos do site (início, aviso de participação, resultado, guia).
// Dono: Pena (conteúdo). Linguagem simples, para quem não é da área de tecnologia.
// ANTES DO PILOTO: substituir [CONTATO DA EQUIPE] pelo contato real da equipe.

import type { Dimensao } from '../lib/types';

export const SITE = {
  nome: 'Check-up Digital',
  subtitulo: 'Segurança digital para pequenos negócios',
  instituicao: 'Projeto de extensão — Ciência da Computação, UFPB',
  contato: '[CONTATO DA EQUIPE]',
  duracaoEstimada: 'cerca de 10 minutos',
};

export const TEXTO_INICIO = {
  titulo: 'Check-up Digital',
  chamada: 'Descubra, em cerca de 10 minutos, quais hábitos digitais protegem o seu negócio e quais podem melhorar.',
  paragrafos: [
    'Você vai responder a perguntas sobre senhas, celular e computador, atualizações e cuidados com links e mensagens.',
    'No final, recebe um resultado educativo e um plano de ação com passos simples, que não exigem conhecimento técnico.',
    'É gratuito, não precisa criar conta e não pedimos nenhuma senha.',
  ],
  rotuloCodigo: 'Código de participação',
  ajudaCodigo: 'É o código que a equipe enviou junto com o convite (por exemplo, CD-7K2Q).',
  botaoComecar: 'Começar',
  erroCodigo: 'Não encontramos esse código. Confira se digitou igual ao convite ou fale com a equipe.',
};

export const AVISO_PARTICIPACAO = {
  titulo: 'Antes de começar: aviso de participação',
  secoes: [
    {
      titulo: 'Finalidade',
      texto:
        'Este diagnóstico faz parte de uma ação de extensão acadêmica do curso de Ciência da Computação da UFPB. O objetivo é ajudar pequenos negócios a melhorar seus hábitos de segurança digital e avaliar a utilidade da ferramenta.',
    },
    {
      titulo: 'Participação voluntária',
      texto:
        'Participar é voluntário. Você pode recusar agora ou parar a qualquer momento, sem nenhum prejuízo. Se recusar, nada é salvo.',
    },
    {
      titulo: 'Duração',
      texto: 'Leva cerca de 10 minutos: questionário, resultado, plano de ação e uma avaliação rápida no final.',
    },
    {
      titulo: 'O que coletamos e como usamos',
      texto:
        'Guardamos apenas suas respostas, ligadas a um código de participação (sem seu nome). Os dados são usados para gerar sua devolutiva e, de forma agrupada e sem identificar ninguém, no relatório acadêmico da ação.',
    },
    {
      titulo: 'Acesso restrito',
      texto:
        'Somente a equipe do projeto tem acesso às respostas. Nenhum dado individual fica visível para o público ou para outros participantes.',
    },
    {
      titulo: 'O que NÃO pedimos',
      texto:
        'Nunca vamos pedir senhas, códigos de verificação, CNPJ, documentos, dados de clientes ou acesso às suas contas e aparelhos. Se alguém pedir isso em nome do projeto, não informe.',
    },
    {
      titulo: 'Diagnóstico educativo',
      texto:
        'O resultado é educativo e se baseia no que você responde. Não é auditoria, teste técnico nem certificação de segurança, e não mede a chance de você sofrer um golpe.',
    },
    {
      titulo: 'Sobre o questionário',
      texto:
        'Parte das perguntas é uma tradução e adaptação para o português, feita pela equipe, da escala SeBIS (Egelman e Peer, 2015). Essa versão em português ainda não foi validada cientificamente no Brasil. As demais perguntas são de autoria da equipe.',
    },
    {
      titulo: 'Contato',
      texto: 'Dúvidas ou pedido de exclusão dos seus dados: [CONTATO DA EQUIPE].',
    },
  ],
  confirmacao: 'Li as informações acima e aceito participar voluntariamente.',
  botaoAceitar: 'Aceito participar',
  botaoRecusar: 'Não quero participar',
  textoRecusa: {
    titulo: 'Tudo bem!',
    texto: 'Você escolheu não participar e nenhuma resposta foi salva. Obrigado pela atenção. Se mudar de ideia, é só abrir o link de novo.',
  },
};

/** Textos educativos por dimensão (resultado). Sem categorias de risco. */
export const TEXTOS_DIMENSAO: Record<Dimensao, { titulo: string; explicacao: string; forte: string; melhorar: string }> = {
  senhas: {
    titulo: 'Senhas',
    explicacao: 'Senhas longas e diferentes em cada conta dificultam que um vazamento em um site abra as portas para todas as outras contas.',
    forte: 'Você costuma cuidar bem das suas senhas. Continue usando senhas longas e diferentes.',
    melhorar: 'Suas respostas indicam espaço para fortalecer as senhas, principalmente evitando repetir a mesma senha.',
  },
  dispositivo: {
    titulo: 'Proteção dos aparelhos',
    explicacao: 'Bloquear a tela do celular e do computador evita que outra pessoa veja conversas, clientes e contas se o aparelho ficar sozinho ou for perdido.',
    forte: 'Seus aparelhos costumam ficar protegidos com bloqueio. Ótimo hábito.',
    melhorar: 'Ativar o bloqueio de tela nos aparelhos é um passo simples que protege muito.',
  },
  atualizacoes: {
    titulo: 'Atualizações',
    explicacao: 'Atualizações corrigem falhas que criminosos usam para invadir aparelhos. Manter tudo em dia é uma das proteções mais baratas.',
    forte: 'Você costuma manter programas e aplicativos atualizados.',
    melhorar: 'Ativar as atualizações automáticas ajuda a não depender da memória.',
  },
  atencao: {
    titulo: 'Atenção a links e sites',
    explicacao: 'Muitos golpes começam com um link ou uma mensagem urgente. Conferir o endereço e confirmar pedidos por outro canal evita a maioria deles.',
    forte: 'Você costuma desconfiar de links e conferir sites antes de usar.',
    melhorar: 'Vale criar o hábito de conferir links, endereços de sites e pedidos inesperados antes de agir.',
  },
};

export const AVISO_RESULTADO =
  'Esta pontuação é educativa e vem das suas próprias respostas. Ela não é uma nota de segurança, não mede a chance de sofrer um golpe e não substitui uma avaliação técnica. A escala de 0 a 100 é só uma forma de apresentação.';

export const MENSAGEM_SEM_ALERTAS =
  'Suas respostas mostram bons hábitos em todos os pontos avaliados. Parabéns! Continue assim e revise estas práticas de tempos em tempos — o guia abaixo ajuda.';

export const AVISO_CHECKLIST =
  'Marque as ações que você já fez ou pretende fazer. As marcações ficam só neste aparelho e são uma anotação sua: não são uma verificação técnica.';

export const TEXTO_ENCERRAMENTO = {
  titulo: 'Obrigado por participar!',
  texto: 'Sua avaliação foi enviada. Você pode voltar ao seu plano de ação e ao guia sempre que quiser enquanto esta página estiver aberta.',
};

export interface SecaoGuia {
  id: string;
  titulo: string;
  paragrafos: string[];
  passos?: string[];
  fonte?: { nome: string; url: string };
}

/** Guia de boas práticas (página /guia). Versão em Markdown para PDF: docs/guia.md — manter em sincronia. */
export const GUIA: { titulo: string; introducao: string; secoes: SecaoGuia[]; aviso: string } = {
  titulo: 'Guia de boas práticas de segurança digital',
  introducao:
    'Dicas simples para proteger as contas, os aparelhos e as informações do seu negócio. Não é preciso saber de tecnologia: comece pelo que for mais fácil e vá avançando.',
  secoes: [
    {
      id: 'senhas',
      titulo: 'Senhas fortes e diferentes',
      paragrafos: [
        'Quando uma senha vaza, criminosos testam a mesma senha em outros sites. Por isso, cada conta importante deve ter a sua.',
      ],
      passos: [
        'Use senhas longas, como uma frase com várias palavras, números e símbolos.',
        'Não repita senhas, principalmente no e-mail e no banco.',
        'Um gerenciador de senhas pode guardar todas para você.',
        'Troque a senha logo que suspeitar de vazamento.',
        'Nunca conte sua senha a ninguém, nem a quem diz ser do suporte.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Autenticação”', url: 'https://cartilha.cert.br/fasciculos/autenticacao/fasciculo-autenticacao.pdf' },
    },
    {
      id: 'contas',
      titulo: 'Verificação em duas etapas e recuperação de contas',
      paragrafos: [
        'A verificação em duas etapas pede uma confirmação extra, geralmente no celular, além da senha. Assim, a senha sozinha não basta para entrar.',
        'Ter e-mail e telefone de recuperação atualizados ajuda você a recuperar a conta antes de um criminoso.',
      ],
      passos: [
        'Ative a verificação em duas etapas no e-mail, no WhatsApp e nas redes sociais do negócio.',
        'Nunca repasse códigos de verificação que chegam para você.',
        'Revise o e-mail e o telefone de recuperação das contas principais.',
        'Guarde os códigos de recuperação em local seguro, fora do celular.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Autenticação”', url: 'https://cartilha.cert.br/fasciculos/autenticacao/fasciculo-autenticacao.pdf' },
    },
    {
      id: 'dispositivo',
      titulo: 'Proteção do celular e do computador',
      paragrafos: ['O celular costuma guardar conversas com clientes, fotos, banco e redes sociais. Protegê-lo é proteger o negócio.'],
      passos: [
        'Ative senha, PIN ou biometria para desbloquear o celular.',
        'Configure o bloqueio automático da tela após poucos minutos.',
        'No computador, bloqueie a tela ao se afastar (no Windows: tecla Windows + L).',
        'Instale aplicativos apenas da loja oficial.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Celulares e Tablets”', url: 'https://cartilha.cert.br/fasciculos/celulares-e-tablets/fasciculo-celulares-e-tablets.pdf' },
    },
    {
      id: 'atualizacoes',
      titulo: 'Atualizações em dia',
      paragrafos: ['Atualizações corrigem falhas de segurança. Aparelho desatualizado é mais fácil de invadir.'],
      passos: [
        'Ative as atualizações automáticas do sistema e dos aplicativos.',
        'Baixe atualizações apenas de fontes oficiais.',
        'Se usa antivírus, confira se ele está ativo e atualizado.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Computadores”', url: 'https://cartilha.cert.br/fasciculos/computadores/fasciculo-computadores.pdf' },
    },
    {
      id: 'atencao',
      titulo: 'Atenção a links, mensagens e sites',
      paragrafos: [
        'Golpes costumam chegar por mensagem, e-mail ou rede social, com links falsos e pedidos urgentes de pagamento ou de códigos.',
      ],
      passos: [
        'Antes de clicar, confira quem enviou e para onde o link leva.',
        'Desconfie de urgência, prêmios, cobranças e pedidos de dinheiro.',
        'Confirme pedidos por outro canal, ligando para um número que você já conhece.',
        'Antes de digitar dados, confira o endereço do site na barra do navegador.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Golpes: Evite Fraudes”', url: 'https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes.pdf' },
    },
    {
      id: 'backup',
      titulo: 'Cópias de segurança (backup)',
      paragrafos: ['Defeito, furto ou vírus podem apagar arquivos importantes. Com backup, você recupera o que importa.'],
      passos: [
        'Liste o que o negócio não pode perder: fotos de produtos, planilhas, contatos, notas.',
        'Ative o backup automático na nuvem ou copie para um HD externo com frequência definida.',
        'Teste de vez em quando se consegue restaurar um arquivo.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Backup”', url: 'https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf' },
    },
    {
      id: 'golpes',
      titulo: 'Caiu em um golpe? Aja rápido',
      paragrafos: ['Agir logo diminui o prejuízo. Não espere que outra pessoa resolva.'],
      passos: [
        'Troque a senha da conta afetada e ative a verificação em duas etapas.',
        'Avise o banco ou a plataforma pelos canais oficiais.',
        'Avise clientes e contatos se sua conta estiver sendo usada para pedir dinheiro.',
        'Registre um boletim de ocorrência quando houver prejuízo.',
      ],
      fonte: { nome: 'CERT.br — fascículo “Golpes: Caiu? Veja o que Fazer”', url: 'https://cartilha.cert.br/fasciculos/golpes-o-que-fazer/fasciculo-golpes-o-que-fazer.pdf' },
    },
  ],
  aviso:
    'Material educativo de autoria da equipe do Check-up Digital (UFPB), baseado na Cartilha de Segurança para Internet do CERT.br (https://cartilha.cert.br/fasciculos/). Não substitui orientação técnica especializada.',
};
