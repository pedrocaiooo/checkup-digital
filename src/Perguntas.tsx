import type { FormEvent } from 'react';
import { BLOCOS_SEBIS, INSTRUCAO_SEBIS, ITENS_SEBIS, OPCOES_LIKERT, PERGUNTAS_COMPLEMENTARES } from './config/questionario';
import { AJUDA_COMENTARIO, COMENTARIO_MAX, INSTRUCAO_SATISFACAO, ITENS_SATISFACAO, OPCOES_SATISFACAO, PERGUNTA_COMENTARIO } from './config/satisfacao';
import { opcoesComplementares } from './lib/respostas';
import type { RespostaLikert, RespostasDiagnostico, SatisfacaoPayload } from './lib/types';

interface OpcoesProps<T extends string | number> {
  nome: string;
  pergunta: string;
  ajuda?: string;
  opcoes: readonly { valor: T; rotulo: string }[];
  valor?: T;
  escolher: (valor: T) => void;
}

function Opcoes<T extends string | number>({ nome, pergunta, ajuda, opcoes, valor, escolher }: OpcoesProps<T>) {
  return (
    <fieldset className="pergunta" aria-describedby={ajuda ? `${nome}-ajuda` : undefined}>
      <legend>{pergunta}</legend>
      {ajuda && <p id={`${nome}-ajuda`}>{ajuda}</p>}
      <div className="opcoes">
        {opcoes.map((opcao) => (
          <label key={opcao.valor}>
            <input type="radio" name={nome} value={opcao.valor} required
              checked={valor === opcao.valor} onChange={() => escolher(opcao.valor)} />
            {opcao.rotulo}
          </label>
        ))}
      </div>
    </fieldset>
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
  const respondidas = Object.keys(respostas.sebis).length + Object.keys(respostas.complementares).length;
  const itens = atual?.itens.map((id) => ITENS_SEBIS.find((item) => item.id === id)!);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    avancar();
  }

  return (
    <form onSubmit={enviar}>
      <div className="progresso">
        <label htmlFor="progresso">Bloco {bloco + 1} de {BLOCOS_SEBIS.length + 1} · {respondidas} de {total} respondidas</label>
        <progress id="progresso" value={respondidas} max={total} />
      </div>
      {atual?.descricao && <p>{atual.descricao}</p>}
      {bloco === 0 && <p>{INSTRUCAO_SEBIS}</p>}
      {itens ? itens.map((item) => (
        <Opcoes<RespostaLikert> key={item.id} nome={item.id} pergunta={item.texto}
          opcoes={OPCOES_LIKERT} valor={respostas.sebis[item.id]}
          escolher={(valor) => alterar({ ...respostas, sebis: { ...respostas.sebis, [item.id]: valor } })} />
      )) : PERGUNTAS_COMPLEMENTARES.map((pergunta) => (
        <Opcoes key={pergunta.id} nome={pergunta.id} pergunta={pergunta.texto} ajuda={pergunta.ajuda}
          opcoes={opcoesComplementares(pergunta)} valor={respostas.complementares[pergunta.id]}
          escolher={(valor) => alterar({ ...respostas, complementares: { ...respostas.complementares, [pergunta.id]: valor } })} />
      ))}
      <div className="botoes">
        <button type="submit">{atual ? 'Próximo bloco' : 'Enviar e ver resultado'}</button>
        <button className="secundario" type="button" onClick={voltar}>Voltar</button>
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
    <form onSubmit={enviarFormulario}>
      <p>{INSTRUCAO_SATISFACAO}</p>
      {ITENS_SATISFACAO.map((item, indice) => (
        <Opcoes key={item.id} nome={item.id} pergunta={item.texto} opcoes={OPCOES_SATISFACAO}
          valor={notas[indice]} escolher={(valor) => {
            const novas: SatisfacaoPayload['notas'] = [...notas];
            novas[indice] = valor;
            alterarNotas(novas);
          }} />
      ))}
      <div className="campo">
        <label htmlFor="comentario">{PERGUNTA_COMENTARIO}</label>
        <textarea id="comentario" maxLength={COMENTARIO_MAX} rows={4} value={comentario}
          aria-describedby="comentario-ajuda" onChange={(evento) => alterarComentario(evento.currentTarget.value)} />
        <small id="comentario-ajuda">Até {COMENTARIO_MAX} caracteres. {AJUDA_COMENTARIO}</small>
      </div>
      <div className="botoes">
        <button type="submit">Enviar avaliação</button>
        <button className="secundario" type="button" onClick={pular}>Encerrar sem avaliar</button>
      </div>
    </form>
  );
}
