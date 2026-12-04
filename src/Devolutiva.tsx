import { useEffect, useState, type CSSProperties } from 'react';
import { NOMES_DIMENSAO } from './config/questionario';
import { ACOES_POR_ID, ROTULOS_PRIORIDADE } from './config/recomendacoes';
import { AVISO_CHECKLIST, AVISO_RESULTADO, GUIA, MENSAGEM_SEM_ALERTAS, TEXTOS_DIMENSAO } from './config/site';
import { gerarRecomendacoes } from './lib/recommend';
import { calcularPontuacao, paraEscala100 } from './lib/scoring';
import type { Dimensao, Recomendacao, RespostasDiagnostico } from './lib/types';
import { Icone } from './components/Icone';
import './styles/devolutiva.css';

const dimensoes = Object.keys(NOMES_DIMENSAO) as Dimensao[];

/** Variáveis CSS inline (ex.: `--i` para entrada escalonada, `--valor` para barras e anel). */
const vars = (valores: Record<string, number>) => valores as CSSProperties;

function semMovimento(): boolean {
  return typeof window === 'undefined' || typeof window.matchMedia !== 'function'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Contagem 0 → alvo apenas visual; com movimento reduzido mostra o valor final direto. */
function useContagem(alvo: number, duracao = 1100): number {
  const [valor, mudarValor] = useState(() => (semMovimento() ? alvo : 0));
  useEffect(() => {
    if (semMovimento()) {
      mudarValor(alvo);
      return;
    }
    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      mudarValor(Math.round(alvo * (1 - Math.pow(1 - t, 3))));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, duracao]);
  return valor;
}

/** Anel de "sinal vital": o número real fica no DOM (sr-only); a contagem animada é só visual. */
function AnelSinal({ pontos }: { pontos: number }) {
  const exibido = useContagem(pontos);
  return (
    <div className="anel" style={vars({ '--valor': pontos })}>
      <svg className="anel-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <circle className="anel-trilho" cx="60" cy="60" r="52" pathLength={100} />
        <circle className="anel-valor" cx="60" cy="60" r="52" pathLength={100} />
        <polyline className="anel-pulso" pathLength={100} points="38,92 48,92 52,86 56,98 60,83 64,92 82,92" />
      </svg>
      <div className="anel-numero">
        <strong aria-hidden="true">{exibido}</strong>
        <span aria-hidden="true">de 100</span>
        <span className="sr-only">{pontos} de 100 pontos</span>
      </div>
    </div>
  );
}

export function Resultado({ respostas, avancar }: { respostas: RespostasDiagnostico; avancar: () => void }) {
  const { mediaGlobal, mediasDimensao } = calcularPontuacao(respostas.sebis);
  const fortes = dimensoes.filter((dimensao) => mediasDimensao[dimensao] >= 4);
  const melhorar = dimensoes.filter((dimensao) => mediasDimensao[dimensao] < 4);
  const geral = Math.round(paraEscala100(mediaGlobal));

  return (
    <div className="devolutiva">
      <div className="resultado-topo">
        <section className="placar-vital escuro entrar" aria-labelledby="placar-rotulo">
          <AnelSinal pontos={geral} />
          <div className="placar-texto">
            <h2 id="placar-rotulo">Pontuação geral</h2>
            <p>{AVISO_RESULTADO}</p>
          </div>
        </section>

        <div className="resultado-dimensoes">
          <h2>Pontuação por dimensão</h2>
          <div className="dimensoes-grade">
            {dimensoes.map((dimensao, i) => {
              const pontos = Math.round(paraEscala100(mediasDimensao[dimensao]));
              return (
                <section className="cartao dimensao-cartao entrar" key={dimensao} style={vars({ '--i': i + 1 })}>
                  <div className="dimensao-topo">
                    <h3>{NOMES_DIMENSAO[dimensao]}</h3>
                    <strong className="dimensao-pontos">{pontos}<span className="escala"> de 100 pontos</span></strong>
                  </div>
                  <div className="barra" aria-hidden="true">
                    <span style={vars({ '--valor': pontos, '--i': i })} />
                  </div>
                  <p>{TEXTOS_DIMENSAO[dimensao].explicacao}</p>
                </section>
              );
            })}
          </div>
        </div>
      </div>

      <div className="fortes-melhorar">
        <section className="coluna coluna-forte">
          <h2><span className="coluna-icone"><Icone nome="escudo-check" /></span>Pontos fortes</h2>
          {fortes.length > 0 ? (
            <ul className="lista-icones">
              {fortes.map((dimensao, i) => (
                <li key={dimensao} className="entrar" style={vars({ '--i': i + 5 })}>
                  <span className="marcador"><Icone nome="check" /></span>
                  <span>{TEXTOS_DIMENSAO[dimensao].forte}</span>
                </li>
              ))}
            </ul>
          ) : <p>Confira no plano de ação as práticas que você pode desenvolver.</p>}
        </section>
        <section className="coluna coluna-melhorar">
          <h2><span className="coluna-icone"><Icone nome="alvo" /></span>Hábitos a melhorar</h2>
          {melhorar.length > 0 ? (
            <ul className="lista-icones">
              {melhorar.map((dimensao, i) => (
                <li key={dimensao} className="entrar" style={vars({ '--i': i + 5 })}>
                  <span className="marcador"><Icone nome="seta-direita" /></span>
                  <span>{TEXTOS_DIMENSAO[dimensao].melhorar}</span>
                </li>
              ))}
            </ul>
          ) : <p>Continue praticando esses hábitos e confira as orientações do plano de ação.</p>}
        </section>
      </div>
      <div className="botoes"><button onClick={avancar}>Ver meu plano de ação<Icone nome="seta-direita" /></button></div>
    </div>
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
  const total = destaque.length + checklist.length;
  const concluidas = [...destaque, ...checklist].filter(({ acaoId }) => marcacoes.includes(acaoId)).length;

  function marcar(idAcao: string, marcado: boolean) {
    const novas = marcado ? [...marcacoes, idAcao] : marcacoes.filter((acao) => acao !== idAcao);
    mudarMarcacoes(novas);
    try {
      localStorage.setItem(chave, JSON.stringify(novas));
    } catch {
      // A marcação permanece visível nesta tela.
    }
  }

  function renderizarLista(lista: Recomendacao[], inicio: number, prioritarias: boolean) {
    return (
      <ul className={`acoes-lista${prioritarias ? ' acoes-prioritarias' : ''}`}>
        {lista.map(({ acaoId, prioridade }, i) => {
          const acao = ACOES_POR_ID[acaoId];
          const feita = marcacoes.includes(acao.id);
          return (
            <li className={`cartao acao-cartao entrar${feita ? ' concluida' : ''}`} key={acao.id} style={vars({ '--i': i })}>
              <span className="acao-numero" aria-hidden="true">{String(inicio + i + 1).padStart(2, '0')}</span>
              <div className="acao-corpo">
                <span className={`selo selo-prioridade selo-${prioridade}`}>{ROTULOS_PRIORIDADE[prioridade]}</span>
                <h3>{acao.titulo}</h3>
                <p>{acao.motivo}</p>
                <ol className="passos">{acao.passos.map((passo, indice) => <li key={indice}>{passo}</li>)}</ol>
                <p className="acao-fonte"><a href={acao.fonte.url} target="_blank" rel="noopener noreferrer">{acao.fonte.nome}<span className="sr-only"> (abre em nova aba)</span></a></p>
                <label className="concluir">
                  <input type="checkbox" checked={feita}
                    onChange={(evento) => marcar(acao.id, evento.currentTarget.checked)} />
                  <span className="concluir-caixa" aria-hidden="true">
                    <svg viewBox="0 0 24 24" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} /></svg>
                  </span>
                  <span>Marcar como concluída<span className="sr-only"> — {acao.titulo}</span></span>
                </label>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="devolutiva plano">
      {semAlertas ? <p className="cartao plano-sem-alertas">{MENSAGEM_SEM_ALERTAS}</p> : (
        <div className="plano-layout">
          <div className="plano-lateral">
            <p>{AVISO_CHECKLIST}</p>
            <div className="cartao progresso-acoes">
              <p aria-live="polite" aria-atomic="true">
                <strong>{concluidas} de {total}</strong> {total === 1 ? 'ação concluída' : 'ações concluídas'}
              </p>
              <div className="barra barra-progresso" aria-hidden="true">
                <span style={vars({ '--valor': total ? (concluidas / total) * 100 : 0 })} />
              </div>
            </div>
          </div>
          <div className="plano-acoes">
            <h2>Ações prioritárias</h2>
            {renderizarLista(destaque, 0, true)}
            {checklist.length > 0 && <><h2>Outras ações do checklist</h2>{renderizarLista(checklist, destaque.length, false)}</>}
          </div>
        </div>
      )}
      <p className="plano-guia">
        <a href="/guia" target="_blank" rel="noopener noreferrer">
          <Icone nome="livro" />Abrir guia de boas práticas (nova aba)<Icone nome="externo" tamanho="1em" />
        </a>
      </p>
      <div className="botoes">
        <button onClick={avancar}>{encerrado ? 'Voltar ao encerramento' : 'Continuar para a avaliação'}<Icone nome="seta-direita" /></button>
        <button className="secundario" onClick={voltar}><Icone nome="seta-esquerda" />Voltar ao resultado</button>
      </div>
    </div>
  );
}

export function Guia() {
  return (
    <div className="devolutiva guia">
      <p className="guia-intro">{GUIA.introducao}</p>
      <div className="guia-layout">
        <nav className="cartao guia-sumario" aria-label="Seções do guia">
          <ul>{GUIA.secoes.map(({ id, titulo }) => <li key={id}><a href={`#${id}`}>{titulo}</a></li>)}</ul>
        </nav>
        <div className="guia-secoes">
          {GUIA.secoes.map(({ id, titulo, paragrafos, passos, fonte }) => (
            <section id={id} key={id} className="cartao guia-secao">
              <h2>{titulo}</h2>
              {paragrafos.map((paragrafo, indice) => <p key={indice}>{paragrafo}</p>)}
              {passos && (
                <ul className="lista-icones">
                  {passos.map((passo, indice) => (
                    <li key={indice}><span className="marcador"><Icone nome="check" /></span><span>{passo}</span></li>
                  ))}
                </ul>
              )}
              {fonte && <p className="acao-fonte"><a href={fonte.url} target="_blank" rel="noopener noreferrer">{fonte.nome}<span className="sr-only"> (abre em nova aba)</span></a></p>}
            </section>
          ))}
          <p className="guia-aviso">{GUIA.aviso}</p>
        </div>
      </div>
    </div>
  );
}
