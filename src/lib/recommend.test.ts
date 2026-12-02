import { describe, expect, it } from 'vitest';
import { ITENS_SEBIS } from '../config/questionario';
import { ACOES, ACOES_POR_ID, REGRAS_COMPLEMENTARES, REGRAS_SEBIS } from '../config/recomendacoes';
import { gerarRecomendacoes, idsRecomendacoes, prioridadePorEscore } from './recommend';
import type { RespostaLikert, RespostasDiagnostico } from './types';

const comEscore = (e: number, excecoes: Record<string, number> = {}) =>
  Object.fromEntries(
    ITENS_SEBIS.map((i) => {
      const alvo = excecoes[i.id] ?? e;
      return [i.id, (i.invertido ? 6 - alvo : alvo) as RespostaLikert];
    }),
  );

const compTudo = (v: string) => ({ comp_2fa: v === 'nao_se_aplica' ? 'sim' : v, comp_backup: v, comp_recuperacao: v, comp_perfil: 'autonomo' });

const diag = (sebis: Record<string, RespostaLikert>, complementares: Record<string, string>): RespostasDiagnostico => ({ sebis, complementares });

describe('catálogo', () => {
  it('toda regra aponta para ação existente com fonte CERT.br', () => {
    for (const id of [...Object.values(REGRAS_SEBIS), ...Object.values(REGRAS_COMPLEMENTARES)]) {
      expect(ACOES_POR_ID[id]).toBeDefined();
    }
    for (const a of ACOES) {
      expect(a.fonte.url.startsWith('https://cartilha.cert.br/fasciculos/')).toBe(true);
      expect(a.passos.length).toBeGreaterThan(0);
    }
    expect(Object.keys(REGRAS_SEBIS).sort()).toEqual(ITENS_SEBIS.map((i) => i.id).sort());
    expect(new Set(ACOES.map((a) => a.id)).size).toBe(ACOES.length);
  });

  it('limiares: 1–2 alta, 3 oportunidade, 4–5 sem alerta', () => {
    expect([1, 2, 3, 4, 5].map(prioridadePorEscore)).toEqual(['alta', 'alta', 'oportunidade', null, null]);
  });
});

describe('gerarRecomendacoes', () => {
  it('sem alertas quando tudo é boa prática e complementares "sim"', () => {
    const r = gerarRecomendacoes(diag(comEscore(5), compTudo('sim')));
    expect(r).toEqual({ destaque: [], checklist: [], semAlertas: true });
  });

  it('"não se aplica" não gera alerta; escore 4 também não', () => {
    const r = gerarRecomendacoes(diag(comEscore(4), compTudo('nao_se_aplica')));
    expect(r.semAlertas).toBe(true);
  });

  it('piores respostas: todas as ações, alta antes de complementar, máx. 3 em destaque', () => {
    const r = gerarRecomendacoes(diag(comEscore(1), compTudo('nao')));
    const ids = idsRecomendacoes(r);
    expect(r.destaque).toHaveLength(3);
    expect(ids).toHaveLength(ACOES.length);
    expect(new Set(ids).size).toBe(ids.length); // sem duplicatas
    // altas (ordem do catálogo) e depois complementares (ordem do catálogo)
    expect(ids).toEqual([
      'acao_senhas_fortes_unicas',
      'acao_links_mensagens',
      'acao_verificar_sites',
      'acao_atualizacoes',
      'acao_bloqueio_dispositivos',
      'acao_agir_problemas',
      'acao_2fa',
      'acao_backup',
      'acao_recuperacao_contas',
    ]);
    expect(r.destaque.every((x) => x.prioridade === 'alta')).toBe(true);
    expect(r.semAlertas).toBe(false);
  });

  it('dedup: vários itens da mesma ação viram uma recomendação com todas as origens e a prioridade mais forte', () => {
    const r = gerarRecomendacoes(diag(comEscore(5, { sebis_06: 3, sebis_05: 1, sebis_08: 2 }), compTudo('sim')));
    expect(idsRecomendacoes(r)).toEqual(['acao_senhas_fortes_unicas']);
    expect(r.destaque[0]).toEqual({ acaoId: 'acao_senhas_fortes_unicas', prioridade: 'alta', origem: ['sebis_05', 'sebis_06', 'sebis_08'] });
  });

  it('item invertido: responder "sempre" em "abro links sem verificar" gera alerta alto', () => {
    const sebis = comEscore(5);
    sebis.sebis_09 = 5; // resposta bruta "sempre" num item invertido → escore 1
    const r = gerarRecomendacoes(diag(sebis, compTudo('sim')));
    expect(r.destaque).toEqual([{ acaoId: 'acao_links_mensagens', prioridade: 'alta', origem: ['sebis_09'] }]);
  });

  it('ordena alta → complementar → oportunidade, com destaque e checklist', () => {
    const sebis = comEscore(5, { sebis_14: 3, sebis_01: 2 });
    const r = gerarRecomendacoes(diag(sebis, { comp_2fa: 'nao_sei', comp_backup: 'nao', comp_recuperacao: 'sim', comp_perfil: 'mei' }));
    expect(r.destaque.map((x) => [x.acaoId, x.prioridade])).toEqual([
      ['acao_bloqueio_dispositivos', 'alta'],
      ['acao_2fa', 'complementar'],
      ['acao_backup', 'complementar'],
    ]);
    expect(r.checklist).toEqual([{ acaoId: 'acao_atualizacoes', prioridade: 'oportunidade', origem: ['sebis_14'] }]);
  });

  it('respostas opostas geram recomendações diferentes e coerentes', () => {
    const boas = gerarRecomendacoes(diag(comEscore(5), compTudo('sim')));
    const ruins = gerarRecomendacoes(diag(comEscore(1), compTudo('nao')));
    expect(idsRecomendacoes(boas)).not.toEqual(idsRecomendacoes(ruins));
    expect(boas.semAlertas).toBe(true);
    expect(ruins.semAlertas).toBe(false);
    // só senhas ruins vs. só atualizações ruins
    const a = gerarRecomendacoes(diag(comEscore(5, { sebis_06: 1 }), compTudo('sim')));
    const b = gerarRecomendacoes(diag(comEscore(5, { sebis_15: 1 }), compTudo('sim')));
    expect(idsRecomendacoes(a)).toEqual(['acao_senhas_fortes_unicas']);
    expect(idsRecomendacoes(b)).toEqual(['acao_atualizacoes']);
  });

  it('determinismo: mesmas respostas → mesmo resultado, independentemente da ordem das chaves', () => {
    const sebis = comEscore(3, { sebis_02: 1, sebis_12: 5 });
    const comp = { comp_perfil: 'outro', comp_recuperacao: 'nao', comp_backup: 'sim', comp_2fa: 'nao_sei' };
    const invertidoOrdem = Object.fromEntries(Object.entries(sebis).reverse());
    const r1 = gerarRecomendacoes(diag(sebis, comp));
    const r2 = gerarRecomendacoes(diag(invertidoOrdem, { ...comp }));
    expect(r1).toEqual(r2);
    expect(JSON.stringify(r1)).toBe(JSON.stringify(gerarRecomendacoes(diag(sebis, comp))));
  });

  it('respostas incompletas: lança erro', () => {
    const sebis = comEscore(3);
    delete sebis.sebis_03;
    expect(() => gerarRecomendacoes(diag(sebis, compTudo('sim')))).toThrow(/sebis_03/);
    expect(() => gerarRecomendacoes(diag(comEscore(3), { comp_2fa: 'sim' }))).toThrow(/comp_backup/);
  });
});
