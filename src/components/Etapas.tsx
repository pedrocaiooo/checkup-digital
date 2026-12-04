import type { CSSProperties } from 'react';
import type { Participacao } from '../lib/participacao';
import { Icone } from './Icone';

const ETAPAS = ['Aviso', 'Questionário', 'Resultado', 'Plano', 'Avaliação', 'Fim'];

const POSICAO: Record<Participacao['etapa'], number> = {
  inicio: -1,
  aviso: 0,
  perguntas: 1,
  envio: 1,
  resultado: 2,
  plano: 3,
  satisfacao: 4,
  'envio-avaliacao': 4,
  encerramento: 5,
};

/** Stepper das etapas do check-up. Fica oculto no Início e após uma recusa. */
export function Etapas({ etapa, encerramento }: { etapa: Participacao['etapa']; encerramento: Participacao['encerramento'] }) {
  const atual = POSICAO[etapa];
  if (atual < 0 || (etapa === 'encerramento' && encerramento === 'recusa')) return null;
  const terminou = etapa === 'encerramento';
  return (
    <div className="etapas largura">
      <ol aria-label="Etapas do check-up" style={{ '--atual': atual, '--total': ETAPAS.length } as CSSProperties}>
        {ETAPAS.map((nome, i) => {
          const estado = i < atual || (terminou && i === atual) ? 'feita' : i === atual ? 'atual' : 'futura';
          return (
            <li key={nome} data-estado={estado} aria-current={i === atual ? 'step' : undefined}>
              <span className="etapa-ponto" aria-hidden="true">
                {estado === 'feita' ? <Icone nome="check" tamanho="1rem" /> : i + 1}
              </span>
              <span className="etapa-nome">
                {nome}
                {estado === 'feita' && <span className="sr-only"> (concluída)</span>}
                {estado === 'atual' && <span className="sr-only"> (etapa atual, {i + 1} de {ETAPAS.length})</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
