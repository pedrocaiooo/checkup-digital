import { Icone } from './Icone';

// Linha de pulso (ECG) que se desenha e termina num escudo. Decorativa.
// A linha estica com o contêiner (preserveAspectRatio="none") sem engrossar o traço.
const TRACADO =
  'M0 60H180l14-10 12 10h26l10 20 18-62 20 74 14-40 10 8h70l12-8 10 8h104l10 18 16-58 18 66 12-34 10 8H900l12-8 12 8H1000';

export function Pulso({ className }: { className?: string }) {
  return (
    <div className={className ? `pulso ${className}` : 'pulso'} aria-hidden="true">
      <svg className="pulso-svg" viewBox="0 0 1000 120" preserveAspectRatio="none" focusable="false">
        <path className="pulso-linha" d={TRACADO} pathLength={1} />
        <path className="pulso-brilho" d={TRACADO} pathLength={1} />
      </svg>
      <span className="pulso-escudo"><Icone nome="escudo-check" tamanho="1.6rem" /></span>
    </div>
  );
}
