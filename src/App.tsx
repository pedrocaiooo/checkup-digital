import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { BLOCOS_SEBIS } from './config/questionario';
import { AVISO_PARTICIPACAO, GUIA, SITE, TEXTO_ENCERRAMENTO, TEXTO_INICIO } from './config/site';
import { Guia, Plano, Resultado } from './Devolutiva';
import { Questionario, Satisfacao, tituloBloco } from './Perguntas';
import { Etapas } from './components/Etapas';
import { Icone } from './components/Icone';
import type { NomeIcone } from './components/Icone';
import { Pulso } from './components/Pulso';
import { enviar, guardarParticipacao, inicio, novoDiagnostico } from './lib/participacao';
import type { Participacao } from './lib/participacao';
import { ehNota, lerRespostas } from './lib/respostas';
import type { DiagnosticoPayload, SatisfacaoPayload } from './lib/types';

type Etapa = Participacao['etapa'];

/** Telas que usam a coluna larga (72rem). */
const AMPLAS: Etapa[] = ['aviso', 'resultado', 'plano'];

function reduzMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Identifica a "página" visível: muda quando a etapa (ou o bloco do questionário) muda. */
function chaveTela(p: Participacao, guia: boolean) {
  if (guia) return 'guia';
  return p.etapa === 'perguntas' ? `perguntas-${p.bloco}` : p.etapa;
}

const escalonar = (i: number) => ({ '--i': i }) as CSSProperties;

export function App({ inicial, guia }: { inicial: Participacao; guia: boolean }) {
  const [participacao, mudarParticipacao] = useState(inicial);
  const [ocupado, mudarOcupado] = useState(false);
  const [erro, mudarErro] = useState('');
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const codigoRef = useRef<HTMLInputElement>(null);
  const emAndamento = useRef(false);
  const atual = useRef(participacao);
  const { etapa, codigo, bloco, diagnostico, avaliacao } = participacao;
  const tela = chaveTela(participacao, guia);
  const titulo = guia ? GUIA.titulo : {
    inicio: SITE.nome,
    aviso: AVISO_PARTICIPACAO.titulo,
    perguntas: tituloBloco(bloco),
    envio: 'Envio do diagnóstico',
    resultado: 'Seu resultado',
    plano: 'Seu plano de ação',
    satisfacao: 'Avaliação de satisfação',
    'envio-avaliacao': 'Envio da avaliação',
    encerramento: participacao.encerramento === 'recusa' ? AVISO_PARTICIPACAO.textoRecusa.titulo : TEXTO_ENCERRAMENTO.titulo,
  }[etapa];

  // Cada tela nova começa do topo (a transição esconde o salto).
  useLayoutEffect(() => {
    if (!guia || !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [tela, guia]);

  useEffect(() => {
    document.title = titulo === SITE.nome ? titulo : `${titulo} | ${SITE.nome}`;
    if (!guia || !window.location.hash) tituloRef.current?.focus({ preventScroll: true });
  }, [titulo, guia]);

  useEffect(() => {
    if (erro && !ocupado) codigoRef.current?.focus();
  }, [erro, ocupado]);

  function atualizar(proxima: Participacao) {
    guardarParticipacao(proxima);
    const trocaTela = chaveTela(proxima, guia) !== chaveTela(atual.current, guia);
    atual.current = proxima;
    if (trocaTela && 'startViewTransition' in document && !reduzMovimento()) {
      document.startViewTransition(() => flushSync(() => mudarParticipacao(proxima)));
    } else {
      mudarParticipacao(proxima);
    }
  }

  async function executar(acao: () => Promise<void>) {
    if (emAndamento.current) return;
    emAndamento.current = true;
    mudarOcupado(true);
    mudarErro('');
    try {
      await acao();
    } catch (falha) {
      mudarErro(falha instanceof Error ? falha.message : 'Ocorreu um erro. Tente novamente.');
    } finally {
      emAndamento.current = false;
      mudarOcupado(false);
    }
  }

  function validarCodigo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!codigo.trim()) {
      mudarErro('Informe o código do seu convite.');
      codigoRef.current?.focus();
      return;
    }
    void executar(async () => {
      const validacao = await enviar<{ codigo: string; isTeste: boolean }>('codigos/validar', { codigo });
      atualizar({ ...participacao, ...validacao, etapa: 'aviso' });
    });
  }

  function aceitar() {
    atualizar({ ...participacao, etapa: 'perguntas', diagnostico: diagnostico ?? novoDiagnostico(codigo) });
  }

  function encerrar(motivo: NonNullable<Participacao['encerramento']>) {
    const dados = motivo === 'recusa' ? inicio() : { ...participacao, avaliacao: undefined };
    atualizar({ ...dados, etapa: 'encerramento', encerramento: motivo, isTeste: participacao.isTeste });
  }

  function salvarDiagnostico(dados: DiagnosticoPayload) {
    void executar(async () => {
      atualizar({ ...participacao, etapa: 'envio', diagnostico: dados });
      await enviar('diagnosticos', dados);
      atualizar({ ...participacao, etapa: 'resultado', diagnostico: dados });
    });
  }

  function proximoBloco() {
    if (bloco < BLOCOS_SEBIS.length) {
      atualizar({ ...participacao, bloco: bloco + 1 });
      return;
    }
    if (!diagnostico) return;
    const respostas = lerRespostas(diagnostico.respostas);
    if (!respostas) {
      mudarErro('Revise todos os blocos e responda às perguntas obrigatórias.');
      return;
    }
    salvarDiagnostico({ ...diagnostico, respostas });
  }

  function salvarAvaliacao(dados: SatisfacaoPayload) {
    void executar(async () => {
      atualizar({ ...participacao, etapa: 'envio-avaliacao', avaliacao: dados });
      await enviar('satisfacao', dados);
      encerrar('avaliado');
    });
  }

  const tituloH1 = (classe = 'entrar', conteudoTitulo: ReactNode = titulo) => (
    <h1 tabIndex={-1} ref={tituloRef} className={classe}>{conteudoTitulo}</h1>
  );
  const mensagemErro = erro && <p className="erro" role="alert">{erro}</p>;
  const seloTeste = !guia && participacao.isTeste && (
    <p className="selo ambar modo-teste entrar"><Icone nome="alerta" tamanho="1em" />Participação de teste</p>
  );

  /** Cabeçalho padrão das telas: selo de teste, h1 e erro, seguidos do corpo. */
  function comCabecalho(corpo: ReactNode) {
    return (
      <>
        {seloTeste}
        {tituloH1()}
        {mensagemErro}
        {corpo}
      </>
    );
  }

  function conteudo() {
    if (guia) return comCabecalho(<Guia />);
    switch (etapa) {
      case 'inicio':
        return (
          <Inicio seloTeste={seloTeste} titulo={tituloH1('heroi-titulo', titulo.split(' ').map((palavra, i) => (
            // Cada palavra inteira numa linha: "Check-up" não quebra no hífen.
            <span key={palavra}>{i > 0 && ' '}<span className="heroi-palavra" style={escalonar(i)}>{palavra}</span></span>
          )))}>
            <form onSubmit={validarCodigo} className="cartao cartao-codigo entrar" style={escalonar(6)}>
              <div className="campo">
                <label htmlFor="codigo">{TEXTO_INICIO.rotuloCodigo}</label>
                <span className="campo-codigo">
                  <Icone nome="chave" />
                  <input id="codigo" ref={codigoRef} type="text" value={codigo} onChange={(evento) => {
                    atualizar({ ...participacao, codigo: evento.currentTarget.value.toUpperCase() });
                    mudarErro('');
                  }} aria-describedby="codigo-ajuda" required maxLength={64} autoCapitalize="characters" autoComplete="off" spellCheck={false} disabled={ocupado} />
                </span>
                <small id="codigo-ajuda">{TEXTO_INICIO.ajudaCodigo}</small>
              </div>
              {mensagemErro}
              <div className="botoes">
                <button type="submit" disabled={ocupado} className="botao-largo">
                  {ocupado ? 'Validando…' : erro ? 'Tentar novamente' : TEXTO_INICIO.botaoComecar}
                  <Icone nome={ocupado ? 'pulso' : 'seta-direita'} className={ocupado ? 'icone-batendo' : undefined} />
                </button>
              </div>
            </form>
          </Inicio>
        );
      case 'aviso':
        return comCabecalho(
          <>
            <div className="aviso-grade">
              {AVISO_PARTICIPACAO.secoes.map(({ titulo, texto }, i) => {
                const { icone, destaque } = iconeAviso(titulo);
                return (
                  <section key={titulo} className={`cartao aviso-cartao entrar${destaque ? ' aviso-destaque' : ''}`} style={escalonar(i + 1)}>
                    <span className="aviso-icone"><Icone nome={icone} /></span>
                    <h2>{titulo}</h2>
                    <p>{texto}</p>
                  </section>
                );
              })}
            </div>
            <div className="acoes-fixas">
              <div className="botoes">
                <button onClick={aceitar}>{AVISO_PARTICIPACAO.botaoAceitar}<Icone nome="seta-direita" /></button>
                <button className="secundario" onClick={() => encerrar('recusa')}>{AVISO_PARTICIPACAO.botaoRecusar}</button>
              </div>
            </div>
          </>,
        );
      case 'perguntas':
        return diagnostico && comCabecalho(
          <Questionario bloco={bloco} respostas={diagnostico.respostas}
            alterar={(respostas) => {
              mudarErro('');
              atualizar({ ...participacao, diagnostico: { ...diagnostico, respostas } });
            }}
            voltar={() => {
              mudarErro('');
              atualizar(bloco > 0 ? { ...participacao, bloco: bloco - 1 } : { ...participacao, etapa: 'aviso' });
            }}
            avancar={proximoBloco} />,
        );
      case 'envio':
        return diagnostico && comCabecalho(
          <Envio pendencia="O envio do seu diagnóstico ainda não foi confirmado." ocupado={ocupado} tentar={() => salvarDiagnostico(diagnostico)} />,
        );
      case 'resultado':
        return diagnostico && comCabecalho(
          <Resultado respostas={diagnostico.respostas} avancar={() => atualizar({ ...participacao, etapa: 'plano' })} />,
        );
      case 'plano':
        return diagnostico && comCabecalho(
          <Plano id={diagnostico.id} respostas={diagnostico.respostas} encerrado={Boolean(participacao.encerramento)}
            avancar={() => atualizar({ ...participacao, etapa: participacao.encerramento ? 'encerramento' : 'satisfacao' })}
            voltar={() => atualizar({ ...participacao, etapa: 'resultado' })} />,
        );
      case 'satisfacao': {
        if (!diagnostico) return null;
        const rascunho: SatisfacaoPayload = avaliacao ?? { diagnosticoId: diagnostico.id, notas: [0, 0, 0, 0, 0] };
        return comCabecalho(
          <Satisfacao notas={rascunho.notas} comentario={rascunho.comentario ?? ''}
            alterarNotas={(notas) => atualizar({ ...participacao, avaliacao: { ...rascunho, notas } })}
            alterarComentario={(comentario) => atualizar({ ...participacao, avaliacao: { ...rascunho, comentario } })}
            enviar={() => {
              if (rascunho.notas.every(ehNota)) salvarAvaliacao(rascunho);
            }}
            pular={() => encerrar('sem-avaliacao')} />,
        );
      }
      case 'envio-avaliacao':
        return avaliacao && comCabecalho(
          <Envio pendencia="O envio da sua avaliação ainda não foi confirmado." ocupado={ocupado} tentar={() => salvarAvaliacao(avaliacao)} />,
        );
      case 'encerramento': {
        const recusa = participacao.encerramento === 'recusa';
        return (
          <div className="fim">
            <SeloFim recusa={recusa} />
            {seloTeste}
            {tituloH1('entrar fim-titulo')}
            {mensagemErro}
            <p className="fim-texto entrar" style={escalonar(2)}>{recusa ? AVISO_PARTICIPACAO.textoRecusa.texto : (
              participacao.encerramento === 'avaliado' ? TEXTO_ENCERRAMENTO.texto : 'Você concluiu seu diagnóstico.'
            )}</p>
            <div className="botoes entrar" style={escalonar(3)}>
              {diagnostico && <button onClick={() => atualizar({ ...participacao, etapa: 'plano' })}><Icone nome="bandeira" />Rever meu plano de ação</button>}
              <button className={diagnostico ? 'secundario' : undefined} onClick={() => atualizar(inicio())}>Voltar ao início</button>
            </div>
          </div>
        );
      }
    }
  }

  const escuro = !guia && etapa === 'inicio';
  const larga = guia || AMPLAS.includes(etapa);

  return (
    <div className={`app${escuro ? ' escuro' : ''}`} data-tela={guia ? 'guia' : etapa}>
      <a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <header className="topo">
        <div className="barra-topo">
          <a className="marca" href="/">
            <span className="marca-simbolo"><Icone nome="pulso" /></span>
            <span className="marca-nome">Check-up Digital</span>
            <span className="marca-ufpb">UFPB</span>
          </a>
          <nav aria-label="Navegação principal">
            <a className="topo-link" href="/guia" aria-current={guia ? 'page' : undefined}>
              <Icone nome="livro" />Guia<span className="topo-link-extra"> de boas práticas</span>
            </a>
          </nav>
        </div>
      </header>
      {!guia && <Etapas etapa={etapa} encerramento={participacao.encerramento} />}
      <main id="conteudo" className="palco">
        <div key={tela} className={escuro ? 'palco-corpo palco-heroi' : `palco-corpo largura${larga ? ' ampla' : ''}`}>
          {conteudo()}
        </div>
      </main>
      <footer className="rodape">
        <div className="largura ampla rodape-grade">
          <span className="rodape-marca"><Icone nome="pulso" />Check-up Digital</span>
          <p>{SITE.instituicao}</p>
        </div>
      </footer>
    </div>
  );
}

const ICONES_AVISO: [string, NomeIcone][] = [
  ['Finalidade', 'alvo'],
  ['Participação voluntária', 'coracao'],
  ['Duração', 'relogio'],
  ['O que coletamos', 'dados'],
  ['Acesso restrito', 'cadeado'],
  ['O que NÃO pedimos', 'proibido'],
  ['Diagnóstico educativo', 'livro'],
  ['Sobre o questionário', 'documento'],
  ['Contato', 'envelope'],
];

function iconeAviso(titulo: string): { icone: NomeIcone; destaque: boolean } {
  const achado = ICONES_AVISO.find(([comeco]) => titulo.startsWith(comeco));
  return { icone: achado?.[1] ?? 'info', destaque: titulo.includes('NÃO') };
}

function Inicio({ titulo, seloTeste, children }: { titulo: ReactNode; seloTeste: ReactNode; children: ReactNode }) {
  const [chamada, ...resto] = [TEXTO_INICIO.chamada, ...TEXTO_INICIO.paragrafos];
  return (
    <section className="heroi">
      <div className="largura ampla heroi-grade">
        <div className="heroi-topo">
          <div className="heroi-selos">
            <p className="selo escuro entrar"><Icone nome="escudo" tamanho="1em" />Projeto de extensão · UFPB</p>
            {seloTeste}
          </div>
          {titulo}
          <p className="heroi-sub entrar" style={escalonar(3)}>{SITE.subtitulo}</p>
        </div>
        <Pulso className="heroi-pulso" />
        <div className="heroi-texto">
          <p className="heroi-chamada entrar" style={escalonar(4)}>{chamada}</p>
          <ul className="fichas entrar" style={escalonar(5)} aria-label="Em resumo">
            <li><Icone nome="relogio" />Cerca de 10 min</li>
            <li><Icone nome="check" />Gratuito</li>
            <li><Icone nome="cadeado" />Sem conta e sem senha</li>
          </ul>
          {resto.map((texto, i) => <p key={texto} className="entrar" style={escalonar(6 + i)}>{texto}</p>)}
        </div>
        {children}
      </div>
    </section>
  );
}

const ECG = 'M0 30h70l10-14 14 34 14-44 12 30 8-6h112';

function Envio({ pendencia, ocupado, tentar }: { pendencia: string; ocupado: boolean; tentar: () => void }) {
  if (ocupado) {
    return (
      <div className="cartao envio entrar" role="status">
        <svg className="envio-pulso" viewBox="0 0 240 60" aria-hidden="true" focusable="false">
          <path className="envio-trilho" d={ECG} pathLength={1} />
          <path className="envio-traco" d={ECG} pathLength={1} />
        </svg>
        <p>Enviando…</p>
      </div>
    );
  }
  return (
    <div className="cartao envio-pendente entrar">
      <span className="envio-icone"><Icone nome="alerta" /></span>
      <p>{pendencia} Toque em Tentar novamente.</p>
      <div className="botoes"><button onClick={tentar}><Icone nome="atualizar" />Tentar novamente</button></div>
    </div>
  );
}

/** Confete: [x, y (rem), rotação (graus), cor, atraso (ms)]. Valores fixos: o render é determinístico. */
const CONFETE: [number, number, number, string, number][] = [
  [-9, -6, 220, 'menta', 0], [-7, -9, -160, 'ambar', 40], [-4, -10.5, 300, 'verde', 20], [-1.5, -11, -240, 'coral', 60],
  [2, -10.5, 180, 'menta', 10], [5, -9.5, -300, 'ambar', 50], [8, -7, 260, 'coral', 30], [10, -4, -200, 'menta', 70],
  [-10.5, -2.5, 140, 'verde', 80], [-6, -4, -120, 'coral', 90], [6.5, -3.5, 200, 'verde', 100], [3.5, -7, -280, 'menta', 25],
  [-3, -7.5, 320, 'ambar', 65], [0.5, -8.5, -180, 'menta', 45], [11, -8, 240, 'ambar', 85], [-11.5, -7.5, -260, 'menta', 15],
];

function SeloFim({ recusa }: { recusa: boolean }) {
  return (
    <div className={`selo-fim${recusa ? ' selo-fim-recusa' : ''}`} aria-hidden="true">
      {!recusa && (
        <div className="confete">
          {CONFETE.map(([x, y, r, cor, atraso], i) => (
            <span key={i} className={`confete-peca ${cor}`}
              style={{ '--x': `${x}rem`, '--y': `${y}rem`, '--r': `${r}deg`, '--atraso': `${atraso}ms` } as CSSProperties} />
          ))}
        </div>
      )}
      <svg viewBox="0 0 120 120" focusable="false">
        <circle className="selo-fim-anel" cx="60" cy="60" r="52" pathLength={1} />
        <path className="selo-fim-marca" pathLength={1}
          d={recusa ? 'M60 84s-22-13.5-22-30a12.5 12.5 0 0 1 22-7.5 12.5 12.5 0 0 1 22 7.5c0 16.5-22 30-22 30z' : 'M38 62l15 15 30-33'} />
      </svg>
    </div>
  );
}
