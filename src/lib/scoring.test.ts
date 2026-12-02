import { describe, expect, it } from 'vitest';
import { ITENS_SEBIS, PERGUNTAS_COMPLEMENTARES } from '../config/questionario';
import { calcularPontuacao, paraEscala100, validarCompletude, validarSebis } from './scoring';
import type { RespostaLikert } from './types';

const todas = (v: RespostaLikert) => Object.fromEntries(ITENS_SEBIS.map((i) => [i.id, v])) as Record<string, RespostaLikert>;
/** Respostas brutas que produzem o escore corrigido desejado em todos os itens. */
const comEscore = (e: RespostaLikert) =>
  Object.fromEntries(ITENS_SEBIS.map((i) => [i.id, (i.invertido ? 6 - e : e) as RespostaLikert]));

describe('configuração SeBIS', () => {
  it('tem 16 itens únicos em 4 dimensões (4/4/5/3) e 6 invertidos', () => {
    expect(ITENS_SEBIS).toHaveLength(16);
    expect(new Set(ITENS_SEBIS.map((i) => i.id)).size).toBe(16);
    const cont = (d: string) => ITENS_SEBIS.filter((i) => i.dimensao === d).length;
    expect([cont('dispositivo'), cont('senhas'), cont('atencao'), cont('atualizacoes')]).toEqual([4, 4, 5, 3]);
    expect(ITENS_SEBIS.filter((i) => i.invertido).map((i) => i.id)).toEqual([
      'sebis_05', 'sebis_08', 'sebis_09', 'sebis_10', 'sebis_11', 'sebis_13',
    ]);
  });
});

describe('calcularPontuacao', () => {
  it('extremo: melhores práticas → média 5 em tudo', () => {
    const r = calcularPontuacao(comEscore(5));
    expect(r.mediaGlobal).toBe(5);
    expect(Object.values(r.mediasDimensao)).toEqual([5, 5, 5, 5]);
    expect(paraEscala100(r.mediaGlobal)).toBe(100);
  });

  it('extremo: piores práticas → média 1 em tudo', () => {
    const r = calcularPontuacao(comEscore(1));
    expect(r.mediaGlobal).toBe(1);
    expect(Object.values(r.mediasDimensao)).toEqual([1, 1, 1, 1]);
    expect(paraEscala100(r.mediaGlobal)).toBe(0);
  });

  it('inverte itens invertidos: tudo "sempre" (5)', () => {
    const r = calcularPontuacao(todas(5));
    for (const i of ITENS_SEBIS) expect(r.escoresCorrigidos[i.id]).toBe(i.invertido ? 1 : 5);
    // senhas: 2 normais (5) + 2 invertidos (1) → 3
    expect(r.mediasDimensao.senhas).toBe(3);
    // atenção: 1 normal (5) + 4 invertidos (1) → 9/5
    expect(r.mediasDimensao.atencao).toBe(9 / 5);
    expect(r.mediasDimensao.dispositivo).toBe(5);
    expect(r.mediasDimensao.atualizacoes).toBe(5);
    // global: 10×5 + 6×1 = 56 / 16
    expect(r.mediaGlobal).toBe(56 / 16);
  });

  it('inverte itens invertidos: tudo "nunca" (1)', () => {
    const r = calcularPontuacao(todas(1));
    expect(r.mediaGlobal).toBe((10 * 1 + 6 * 5) / 16);
  });

  it('caso misto: calcula médias sem arredondamento intermediário', () => {
    const s = todas(3);
    s.sebis_01 = 4; s.sebis_02 = 5; s.sebis_03 = 1; s.sebis_04 = 2; // dispositivo: 12/4 = 3
    s.sebis_14 = 5; s.sebis_15 = 4; s.sebis_16 = 4; // atualizações: 13/3
    s.sebis_09 = 2; // invertido → 4
    const r = calcularPontuacao(s);
    expect(r.mediasDimensao.dispositivo).toBe(3);
    expect(r.mediasDimensao.atualizacoes).toBe(13 / 3);
    expect(r.escoresCorrigidos.sebis_09).toBe(4);
    expect(r.mediasDimensao.atencao).toBe((4 + 3 + 3 + 3 + 3) / 5);
    const soma = Object.values(r.escoresCorrigidos).reduce((a, b) => a + b, 0);
    expect(r.mediaGlobal).toBe(soma / 16);
    expect(paraEscala100(r.mediaGlobal)).toBeCloseTo((soma / 16 - 1) * 25, 12);
  });

  it('determinismo: mesma entrada → mesmo resultado', () => {
    const s = { ...todas(2), sebis_07: 5 as RespostaLikert };
    expect(calcularPontuacao(s)).toEqual(calcularPontuacao({ ...s }));
  });

  it('incompleto: lança erro e não imputa', () => {
    const s: Record<string, RespostaLikert> = todas(3);
    delete s.sebis_16;
    expect(() => calcularPontuacao(s)).toThrow(/sebis_16/);
  });

  it('valores fora de 1..5 ou ids desconhecidos: lança erro', () => {
    expect(() => calcularPontuacao({ ...todas(3), sebis_01: 6 as RespostaLikert })).toThrow();
    expect(() => calcularPontuacao({ ...todas(3), sebis_01: 2.5 as RespostaLikert })).toThrow();
    expect(() => calcularPontuacao({ ...todas(3), extra: 3 as RespostaLikert })).toThrow();
  });
});

describe('validação', () => {
  it('validarSebis lista faltantes e inválidos', () => {
    const v = validarSebis({ sebis_01: 3, sebis_02: '4', xyz: 1 });
    expect(v.completo).toBe(false);
    expect(v.faltantes).toHaveLength(14);
    expect(v.invalidos).toEqual(['sebis_02', 'xyz']);
    expect(validarSebis(todas(4)).completo).toBe(true);
    expect(validarSebis(null).faltantes).toHaveLength(16);
  });

  it('validarCompletude exige todas as complementares com valores válidos', () => {
    const comp = { comp_2fa: 'sim', comp_backup: 'nao_se_aplica', comp_recuperacao: 'nao_sei', comp_perfil: 'mei' };
    expect(validarCompletude({ sebis: todas(3), complementares: comp }).completo).toBe(true);
    const v = validarCompletude({ sebis: todas(3), complementares: { ...comp, comp_perfil: '', comp_2fa: 'nao_se_aplica' } });
    expect(v.faltantes).toEqual(['comp_perfil']);
    expect(v.invalidos).toEqual(['comp_2fa']); // 2FA não oferece "não se aplica"
    expect(PERGUNTAS_COMPLEMENTARES.map((p) => p.id)).toEqual(['comp_2fa', 'comp_backup', 'comp_recuperacao', 'comp_perfil']);
  });
});
