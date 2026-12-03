import { describe, it, expect } from 'vitest'
import { normalizeName } from '../../src/utils/normalize'

// RN03 — Normalização de nomes (docs/especificacao.md):
// 1) remove espaços no início e no fim; 2) troca sequências de espaços internos
// (espaço, tabulação, quebra de linha) por um único espaço; 3) converte para minúsculas.
describe('normalizeName', () => {
  it.each([
    { entrada: '  Trabalho   da  Faculdade ', esperado: 'trabalho da faculdade', tecnica: 'exemplo da especificação' },
    { entrada: ' Trabalho da\tFaculdade ', esperado: 'trabalho da faculdade', tecnica: 'tabulação interna' },
    { entrada: 'Trabalho\nda\n\nFaculdade', esperado: 'trabalho da faculdade', tecnica: 'quebras de linha internas' },
    { entrada: '\t Trabalho \n', esperado: 'trabalho', tecnica: 'tabulação e quebra de linha nas bordas' },
    { entrada: 'TRABALHO', esperado: 'trabalho', tecnica: 'somente maiúsculas' },
    { entrada: 'trabalho da faculdade', esperado: 'trabalho da faculdade', tecnica: 'já normalizado' },
    { entrada: 'a b', esperado: 'a b', tecnica: 'valor-limite: um único espaço interno' },
    { entrada: '', esperado: '', tecnica: 'valor-limite: string vazia' },
    { entrada: '   ', esperado: '', tecnica: 'valor-limite: apenas espaços' },
  ])('normaliza "$entrada" para "$esperado" ($tecnica)', ({ entrada, esperado }) => {
    // Act
    const resultado = normalizeName(entrada)

    // Assert
    expect(resultado).toBe(esperado)
  })

  it('produz o mesmo nome para "Trabalho" e " trabalho " (duplicados)', () => {
    expect(normalizeName('Trabalho')).toBe(normalizeName(' trabalho '))
  })
})
