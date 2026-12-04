import { useId, type CSSProperties, type FormEvent } from 'react';
import { Icone } from './components/Icone';
import { BLOCOS_SEBIS, INSTRUCAO_SEBIS, ITENS_SEBIS, OPCOES_LIKERT, PERGUNTAS_COMPLEMENTARES } from './config/questionario';
import { AJUDA_COMENTARIO, COMENTARIO_MAX, INSTRUCAO_SATISFACAO, ITENS_SATISFACAO, OPCOES_SATISFACAO, PERGUNTA_COMENTARIO } from './config/satisfacao';
import { ehNota, opcoesComplementares } from './lib/respostas';
import type { RespostaLikert, RespostasDiagnostico, SatisfacaoPayload } from './lib/types';
import './styles/perguntas.css';

const LINHA_PULSO = 'M0 16H24L29 12L34 20L41 3L49 28L56 16H94L99 12L104 20L111 3L119 28L126 16H164L169 12L174 20L181 3L189 28L196 16H234L239 12L244 20L251 3L259 28L266 16H304L309 12L314 20L321 3L329 28L336 16H360';

function Progresso({ respondidas, total, bloco, completos }: {
  respondidas: number;
  total: number;
  bloco: number;
  completos: readonly boolean[];
}) {
  const recorte = useId();

  return (
    <div className="perguntas__progresso escuro">
      <div className="perguntas__resumo">
        <span>Bloco {bloco + 1} de {completos.length}</span>
        <span><strong>{respondidas} de {total}</strong> respondidas</span>
      </div>
      <progress className="sr-only" aria-label="Perguntas respondidas" value={respondidas} max={total} />
      <svg className="perguntas__pulso" viewBox="0 0 360 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={recorte}>
            <rect className="perguntas__pulso-recorte" height="32"
              style={{ width: 360 * respondidas / total }} />
          </clipPath>
        </defs>
        <path d={LINHA_PULSO} />
        <path className="perguntas__pulso-preenchido" d={LINHA_PULSO} clipPath={`url(#${recorte})`} />
      </svg>
      <ol className="perguntas__blocos" role="list" aria-label="Progresso por bloco">
        {completos.map((completo, indice) => (
          <li key={indice} aria-current={indice === bloco ? 'step' : undefined} data-completo={completo}>
            {completo && <Icone nome="check" tamanho=".7rem" />}
            <span className="sr-only">Bloco {indice + 1}{completo ? ', concluído' : ', pendente'}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function rolarParaProxima(campo: HTMLInputElement) {
  if (!campo.form || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cartoes = [...campo.form.querySelectorAll('[data-pergunta]')];
  const indice = cartoes.findIndex((cartao) => cartao.contains(campo));
  const ordem = [...cartoes.slice(indice + 1), ...cartoes.slice(0, indice)];
  const proxima = ordem.find((cartao) => !cartao.querySelector('input:checked'));
  if (!proxima) return;

  const pilula = campo.nextElementSibling;
  if (campo.matches(':focus-visible') && pilula) {
    // Mantém a opção focada visível enquanto aproxima a próxima pergunta.
    const margem = parseFloat(getComputedStyle(proxima).scrollMarginBlockStart);
    const distancia = proxima.getBoundingClientRect().top - margem;
    const foco = pilula.getBoundingClientRect();
    const limiteInferior = Math.min(0, foco.bottom + 8 - window.innerHeight);
    const limiteSuperior = Math.max(0, foco.top - margem);
    window.scrollBy({ top: Math.min(limiteSuperior, Math.max(limiteInferior, distancia)), behavior: 'smooth' });
    return;
  }

  proxima.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

interface OpcoesProps<T extends string | number> {
  nome: string;
  pergunta: string;
  ajuda?: string;
  indice: number;
  escala?: boolean;
  opcoes: readonly { valor: T; rotulo: string }[];
  valor?: T;
  escolher: (valor: T) => void;
}

function Opcoes<T extends string | number>({ nome, pergunta, ajuda, indice, escala, opcoes, valor, escolher }: OpcoesProps<T>) {
  const respondida = opcoes.some((opcao) => opcao.valor === valor);

  return (
    <div className="cartao entrar perguntas__cartao" data-pergunta data-respondida={respondida}
      style={{ '--i': indice } as CSSProperties}>
      <fieldset className="perguntas__campo" aria-describedby={ajuda ? `${nome}-ajuda` : undefined}>
        <legend>
          <span className="perguntas__enunciado">
            {pergunta}
            <span className="perguntas__check"><Icone nome="check" tamanho="1rem" /></span>
          </span>
        </legend>
        {ajuda && <p className="perguntas__ajuda" id={`${nome}-ajuda`}>{ajuda}</p>}
        <div className={escala ? 'perguntas__opcoes perguntas__opcoes--escala' : 'perguntas__opcoes'}>
          {opcoes.map((opcao) => (
            <label className="perguntas__opcao" key={opcao.valor}>
              <input className="perguntas__radio sr-only" type="radio" name={nome} value={opcao.valor}
                required checked={valor === opcao.valor} onChange={(evento) => {
                  escolher(opcao.valor);
                  if (!respondida) rolarParaProxima(evento.currentTarget);
                }} />
              <span className="perguntas__pilula">{opcao.rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function tituloBloco(indice: number) {
  return BLOCOS_SEBIS[indice]?.titulo ?? 'Perguntas complementares';
}

interface QuestionarioProps {
  bloco: number;
  respostas: RespostasDiagnostico;
  alterar: (respostas: RespostasDiagnostico) => void;
  voltar: () => void;
  avancar: () => void;
}

export function Questionario({ bloco, respostas, alterar, voltar, avancar }: QuestionarioProps) {
  const atual = BLOCOS_SEBIS[bloco];
  const total = ITENS_SEBIS.length + PERGUNTAS_COMPLEMENTARES.length;
  const respondidas = ITENS_SEBIS.filter(({ id }) => ehNota(respostas.sebis[id])).length
    + PERGUNTAS_COMPLEMENTARES.filter(({ id }) => respostas.complementares[id] !== undefined).length;
  const completos = BLOCOS_SEBIS.map(({ itens }) => itens.every((id) => ehNota(respostas.sebis[id])));
  completos.push(PERGUNTAS_COMPLEMENTARES.every(({ id }) => respostas.complementares[id] !== undefined));
  const itens = atual?.itens.map((id) => ITENS_SEBIS.find((item) => item.id === id)!);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    avancar();
  }

  return (
    <form className="perguntas" onSubmit={enviar}>
      <Progresso respondidas={respondidas} total={total} bloco={bloco} completos={completos} />
      {atual?.descricao && <p>{atual.descricao}</p>}
      {bloco === 0 && <p>{INSTRUCAO_SEBIS}</p>}
      {itens ? itens.map((item, indice) => (
        <Opcoes<RespostaLikert> key={item.id} nome={item.id} pergunta={item.texto} indice={indice} escala
          opcoes={OPCOES_LIKERT} valor={respostas.sebis[item.id]}
          escolher={(valor) => alterar({ ...respostas, sebis: { ...respostas.sebis, [item.id]: valor } })} />
      )) : PERGUNTAS_COMPLEMENTARES.map((pergunta, indice) => (
        <Opcoes key={pergunta.id} nome={pergunta.id} pergunta={pergunta.texto} ajuda={pergunta.ajuda} indice={indice}
          opcoes={opcoesComplementares(pergunta)} valor={respostas.complementares[pergunta.id]}
          escolher={(valor) => alterar({ ...respostas, complementares: { ...respostas.complementares, [pergunta.id]: valor } })} />
      ))}
      <div className="botoes">
        <button type="submit">
          <span>{atual ? 'Próximo bloco' : 'Enviar e ver resultado'}</span>
          <Icone nome="seta-direita" />
        </button>
        <button className="secundario" type="button" onClick={voltar}>
          <Icone nome="seta-esquerda" />
          <span>Voltar</span>
        </button>
      </div>
    </form>
  );
}

interface SatisfacaoProps {
  notas: SatisfacaoPayload['notas'];
  comentario: string;
  alterarNotas: (notas: SatisfacaoPayload['notas']) => void;
  alterarComentario: (comentario: string) => void;
  enviar: () => void;
  pular: () => void;
}

export function Satisfacao({ notas, comentario, alterarNotas, alterarComentario, enviar, pular }: SatisfacaoProps) {
  function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    enviar();
  }

  return (
    <form className="perguntas" onSubmit={enviarFormulario}>
      <Progresso respondidas={notas.filter(ehNota).length} total={ITENS_SATISFACAO.length}
        bloco={0} completos={[notas.every(ehNota)]} />
      <p>{INSTRUCAO_SATISFACAO}</p>
      {ITENS_SATISFACAO.map((item, indice) => (
        <Opcoes key={item.id} nome={item.id} pergunta={item.texto} indice={indice} escala opcoes={OPCOES_SATISFACAO}
          valor={notas[indice]} escolher={(valor) => {
            const novas: SatisfacaoPayload['notas'] = [...notas];
            novas[indice] = valor;
            alterarNotas(novas);
          }} />
      ))}
      <div className="campo cartao entrar perguntas__cartao" data-respondida={comentario.trim().length > 0}
        style={{ '--i': ITENS_SATISFACAO.length } as CSSProperties}>
        <label className="perguntas__enunciado" htmlFor="comentario">
          {PERGUNTA_COMENTARIO}
          <span className="perguntas__check"><Icone nome="check" tamanho="1rem" /></span>
        </label>
        <textarea id="comentario" maxLength={COMENTARIO_MAX} rows={4} value={comentario}
          aria-describedby="comentario-ajuda" onChange={(evento) => alterarComentario(evento.currentTarget.value)} />
        <small id="comentario-ajuda">Até {COMENTARIO_MAX} caracteres. {AJUDA_COMENTARIO}</small>
      </div>
      <div className="botoes">
        <button type="submit">
          <span>Enviar avaliação</span>
          <Icone nome="seta-direita" />
        </button>
        <button className="secundario" type="button" onClick={pular}>Encerrar sem avaliar</button>
      </div>
    </form>
  );
}
