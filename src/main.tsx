import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fontes self-hosted (sem requisição externa). A fundação vem antes do App para que o CSS das telas a sobrescreva.
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/instrument-sans';
import './style.css';
import { App } from './App';
import { carregarParticipacao, guardarParticipacao } from './lib/participacao';

const url = new URL(window.location.href);
const codigo = url.searchParams.get('c');
if (codigo !== null) {
  url.searchParams.delete('c');
  window.history.replaceState(window.history.state, '', url);
}
const participacao = carregarParticipacao(codigo);
guardarParticipacao(participacao);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App inicial={participacao} guia={url.pathname === '/guia' || url.pathname === '/guia/'} />
  </StrictMode>,
);
