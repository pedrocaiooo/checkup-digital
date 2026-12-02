import { useState } from 'react';
import { NOMES_DIMENSAO } from './config/questionario';
import { ACOES_POR_ID } from './config/recomendacoes';
import { AVISO_CHECKLIST, AVISO_RESULTADO, GUIA, MENSAGEM_SEM_ALERTAS, TEXTOS_DIMENSAO } from './config/site';
import { gerarRecomendacoes } from './lib/recommend';
import { calcularPontuacao, paraEscala100 } from './lib/scoring';
import type { Dimensao, Recomendacao, RespostasDiagnostico } from './lib/types';

const dimensoes = Object.keys(NOMES_DIMENSAO) as Dimensao[];

function Pontos({ media }: { media: number }) {
  return <>{Math.round(paraEscala100(media))}<span className="escala"> de 100 pontos</span></>;
}

export function Resultado({ respostas, avancar }: { respostas: RespostasDiagnostico; avancar: () => void }) {
  const { mediaGlobal, mediasDimensao } = calcularPontuacao(respostas.sebis);
  const fortes = dimensoes.filter((dimensao) => mediasDimensao[dimensao] >= 4);
  const melhorar = dimensoes.filter((dimensao) => mediasDimensao[dimensao] < 4);

  return (
    <>
      <div className="placar"><span>Pontuação geral</span><strong><Pontos media={mediaGlobal} /></strong></div>
      <p>{AVISO_RESULTADO}</p>
      <h2>Pontuação por dimensão</h2>
      <div className="dimensoes">
        {dimensoes.map((dimensao) => (
          <section className="painel" key={dimensao}>
            <h3>{NOMES_DIMENSAO[dimensao]}</h3>
            <strong><Pontos media={mediasDimensao[dimensao]} /></strong>
            <p>{TEXTOS_DIMENSAO[dimensao].explicacao}</p>
          </section>
        ))}
      </div>
      <h2>Pontos fortes</h2>
      {fortes.length > 0 ? (
        <ul>{fortes.map((dimensao) => <li key={dimensao}>{TEXTOS_DIMENSAO[dimensao].forte}</li>)}</ul>
      ) : <p>Confira no plano de ação as práticas que você pode desenvolver.</p>}
      <h2>Hábitos a melhorar</h2>
      {melhorar.length > 0 ? (
        <ul>{melhorar.map((dimensao) => <li key={dimensao}>{TEXTOS_DIMENSAO[dimensao].melhorar}</li>)}</ul>
      ) : <p>Continue praticando esses hábitos e confira as orientações do plano de ação.</p>}
      <div className="botoes"><button onClick={avancar}>Ver meu plano de ação</button></div>
    </>
  );
}

function lerMarcacoes(chave: string): string[] {
  try {
    const guardado = JSON.parse(localStorage.getItem(chave) ?? '[]');
    if (Array.isArray(guardado)) return guardado.filter((valor): valor is string => typeof valor === 'string');
  } catch {
    // O checklist permanece utilizável em memória.
  }
  return [];
}

export function Plano({ id, respostas, encerrado, avancar, voltar }: {
  id: string;
  encerrado: boolean;
  respostas: RespostasDiagnostico;
  avancar: () => void;
  voltar: () => void;
}) {
  const chave = `checkup-digital:checklist:${id}`;
  const [marcacoes, mudarMarcacoes] = useState(() => lerMarcacoes(chave));
  const { destaque, checklist, semAlertas } = gerarRecomendacoes(respostas);

  function marcar(idAcao: string, marcado: boolean) {
    const novas = marcado ? [...marcacoes, idAcao] : marcacoes.filter((acao) => acao !== idAcao);
    mudarMarcacoes(novas);
    try {
      localStorage.setItem(chave, JSON.stringify(novas));
    } catch {
      // A marcação permanece visível nesta tela.
    }
  }

  function renderizarLista(lista: Recomendacao[]) {
    return (
      <ul className="acoes">
        {lista.map(({ acaoId }) => {
          const acao = ACOES_POR_ID[acaoId];
          return (
            <li className="painel" key={acao.id}>
              <h3>{acao.titulo}</h3>
              <p>{acao.motivo}</p>
              <ol>{acao.passos.map((passo, indice) => <li key={indice}>{passo}</li>)}</ol>
              <p><a href={acao.fonte.url}>{acao.fonte.nome}</a></p>
              <label className="marcacao">
                <input type="checkbox" checked={marcacoes.includes(acao.id)}
                  onChange={(evento) => marcar(acao.id, evento.currentTarget.checked)} />
                <span>Marcar como concluída<span className="sr-only">: {acao.titulo}</span></span>
              </label>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <>
      {semAlertas ? <p>{MENSAGEM_SEM_ALERTAS}</p> : (
        <>
          <p>{AVISO_CHECKLIST}</p>
          <h2>Ações prioritárias</h2>
          {renderizarLista(destaque)}
          {checklist.length > 0 && <><h2>Outras ações do checklist</h2>{renderizarLista(checklist)}</>}
        </>
      )}
      <p><a href="/guia" target="_blank" rel="noopener noreferrer">Abrir guia de boas práticas (nova aba)</a></p>
      <div className="botoes">
        <button onClick={avancar}>{encerrado ? 'Voltar ao encerramento' : 'Continuar para a avaliação'}</button>
        <button className="secundario" onClick={voltar}>Voltar ao resultado</button>
      </div>
    </>
  );
}

export function Guia() {
  return (
    <>
      <p>{GUIA.introducao}</p>
      <nav className="sumario" aria-label="Seções do guia">
        <ul>{GUIA.secoes.map(({ id, titulo }) => <li key={id}><a href={`#${id}`}>{titulo}</a></li>)}</ul>
      </nav>
      {GUIA.secoes.map(({ id, titulo, paragrafos, passos, fonte }) => (
        <section id={id} key={id}>
          <h2>{titulo}</h2>
          {paragrafos.map((paragrafo, indice) => <p key={indice}>{paragrafo}</p>)}
          {passos && <ul>{passos.map((passo, indice) => <li key={indice}>{passo}</li>)}</ul>}
          {fonte && <p><a href={fonte.url}>{fonte.nome}</a></p>}
        </section>
      ))}
      <p>{GUIA.aviso}</p>
    </>
  );
}
