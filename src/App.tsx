import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { BLOCOS_SEBIS } from './config/questionario';
import { AVISO_PARTICIPACAO, GUIA, SITE, TEXTO_ENCERRAMENTO, TEXTO_INICIO } from './config/site';
import { Guia, Plano, Resultado } from './Devolutiva';
import { Questionario, Satisfacao, tituloBloco } from './Perguntas';
import { enviar, guardarParticipacao, inicio, novoDiagnostico } from './lib/participacao';
import type { Participacao } from './lib/participacao';
import { ehNota, lerRespostas } from './lib/respostas';
import type { DiagnosticoPayload, SatisfacaoPayload } from './lib/types';

export function App({ inicial, guia }: { inicial: Participacao; guia: boolean }) {
  const [participacao, mudarParticipacao] = useState(inicial);
  const [ocupado, mudarOcupado] = useState(false);
  const [erro, mudarErro] = useState('');
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const codigoRef = useRef<HTMLInputElement>(null);
  const emAndamento = useRef(false);
  const { etapa, codigo, bloco, diagnostico, avaliacao } = participacao;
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

  useEffect(() => {
    document.title = titulo === SITE.nome ? titulo : `${titulo} | ${SITE.nome}`;
    if (!guia || !window.location.hash) tituloRef.current?.focus();
  }, [titulo, guia]);

  useEffect(() => {
    if (erro && !ocupado) codigoRef.current?.focus();
  }, [erro, ocupado]);

  function atualizar(proxima: Participacao) {
    guardarParticipacao(proxima);
    mudarParticipacao(proxima);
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

  function conteudo() {
    if (guia) return <Guia />;
    switch (etapa) {
      case 'inicio':
        return (
          <>
            <p className="introducao">{SITE.subtitulo}</p>
            <p>{TEXTO_INICIO.chamada}</p>
            {TEXTO_INICIO.paragrafos.map((texto) => <p key={texto}>{texto}</p>)}
            <form onSubmit={validarCodigo}>
              <div className="campo">
                <label htmlFor="codigo">{TEXTO_INICIO.rotuloCodigo}</label>
                <input id="codigo" ref={codigoRef} type="text" value={codigo} onChange={(evento) => {
                  atualizar({ ...participacao, codigo: evento.currentTarget.value.toUpperCase() });
                  mudarErro('');
                }} aria-describedby="codigo-ajuda" required maxLength={64} autoCapitalize="characters" autoComplete="off" spellCheck={false} disabled={ocupado} />
                <small id="codigo-ajuda">{TEXTO_INICIO.ajudaCodigo}</small>
              </div>
              <div className="botoes">
                <button type="submit" disabled={ocupado}>{ocupado ? 'Validando…' : erro ? 'Tentar novamente' : TEXTO_INICIO.botaoComecar}</button>
              </div>
            </form>
          </>
        );
      case 'aviso':
        return (
          <>
            {AVISO_PARTICIPACAO.secoes.map(({ titulo, texto }) => (
              <section key={titulo}><h2>{titulo}</h2><p>{texto}</p></section>
            ))}
            <div className="botoes">
              <button onClick={aceitar}>{AVISO_PARTICIPACAO.botaoAceitar}</button>
              <button className="secundario" onClick={() => encerrar('recusa')}>{AVISO_PARTICIPACAO.botaoRecusar}</button>
            </div>
          </>
        );
      case 'perguntas':
        return diagnostico && (
          <Questionario bloco={bloco} respostas={diagnostico.respostas}
            alterar={(respostas) => {
              mudarErro('');
              atualizar({ ...participacao, diagnostico: { ...diagnostico, respostas } });
            }}
            voltar={() => {
              mudarErro('');
              atualizar(bloco > 0 ? { ...participacao, bloco: bloco - 1 } : { ...participacao, etapa: 'aviso' });
            }}
            avancar={proximoBloco} />
        );
      case 'envio':
        return diagnostico && <Envio pendencia="O envio do seu diagnóstico ainda não foi confirmado." ocupado={ocupado} tentar={() => salvarDiagnostico(diagnostico)} />;
      case 'resultado':
        return diagnostico && (
          <Resultado respostas={diagnostico.respostas} avancar={() => atualizar({ ...participacao, etapa: 'plano' })} />
        );
      case 'plano':
        return diagnostico && (
          <Plano id={diagnostico.id} respostas={diagnostico.respostas} encerrado={Boolean(participacao.encerramento)}
            avancar={() => atualizar({ ...participacao, etapa: participacao.encerramento ? 'encerramento' : 'satisfacao' })}
            voltar={() => atualizar({ ...participacao, etapa: 'resultado' })} />
        );
      case 'satisfacao': {
        if (!diagnostico) return null;
        const rascunho: SatisfacaoPayload = avaliacao ?? { diagnosticoId: diagnostico.id, notas: [0, 0, 0, 0, 0] };
        return (
          <Satisfacao notas={rascunho.notas} comentario={rascunho.comentario ?? ''}
            alterarNotas={(notas) => atualizar({ ...participacao, avaliacao: { ...rascunho, notas } })}
            alterarComentario={(comentario) => atualizar({ ...participacao, avaliacao: { ...rascunho, comentario } })}
            enviar={() => {
              if (rascunho.notas.every(ehNota)) salvarAvaliacao(rascunho);
            }}
            pular={() => encerrar('sem-avaliacao')} />
        );
      }
      case 'envio-avaliacao':
        return avaliacao && <Envio pendencia="O envio da sua avaliação ainda não foi confirmado." ocupado={ocupado} tentar={() => salvarAvaliacao(avaliacao)} />;
      case 'encerramento':
        return (
          <>
            <p>{participacao.encerramento === 'recusa' ? AVISO_PARTICIPACAO.textoRecusa.texto : (
              participacao.encerramento === 'avaliado' ? TEXTO_ENCERRAMENTO.texto : 'Você concluiu seu diagnóstico.'
            )}</p>
            <div className="botoes">
              {diagnostico && <button onClick={() => atualizar({ ...participacao, etapa: 'plano' })}>Rever meu plano de ação</button>}
              <button className={diagnostico ? 'secundario' : undefined} onClick={() => atualizar(inicio())}>Voltar ao início</button>
            </div>
          </>
        );
    }
  }

  return (
    <>
      <a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <header className="topo">
        <div className="largura barra-topo">
          <a className="marca" href="/">Check-up Digital <span>UFPB</span></a>
          <nav aria-label="Navegação principal">
            <a href="/guia" aria-current={guia ? 'page' : undefined}>Guia de boas práticas</a>
          </nav>
        </div>
      </header>
      <main id="conteudo" className="largura conteudo">
        {!guia && participacao.isTeste && <p className="modo-teste">Participação de teste</p>}
        <h1 tabIndex={-1} ref={tituloRef}>{titulo}</h1>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {conteudo()}
      </main>
      <footer className="largura rodape">{SITE.instituicao}</footer>
    </>
  );
}

function Envio({ pendencia, ocupado, tentar }: { pendencia: string; ocupado: boolean; tentar: () => void }) {
  if (ocupado) return <p role="status">Enviando…</p>;
  return (
    <>
      <p>{pendencia} Toque em Tentar novamente.</p>
      <div className="botoes"><button onClick={tentar}>Tentar novamente</button></div>
    </>
  );
}
