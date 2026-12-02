import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { carregarParticipacao, guardarParticipacao } from './lib/participacao';
import './style.css';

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
