import { describe, it, expect } from 'vitest'
import { canTransition, type Status } from '../../src/utils/taskRules'

// RN01 — Transição de status de tarefa (docs/especificacao.md).
// Permitidas: PENDING → IN_PROGRESS | CANCELLED; IN_PROGRESS → COMPLETED | CANCELLED.
// COMPLETED e CANCELLED são finais. Manter o mesmo status não é transição.
describe('canTransition', () => {
  it.each<{ from: Status; to: Status }>([
    { from: 'PENDING', to: 'IN_PROGRESS' },
    { from: 'IN_PROGRESS', to: 'COMPLETED' },
    { from: 'IN_PROGRESS', to: 'CANCELLED' },
  ])('permite a transição de $from para $to', ({ from, to }) => {
    // Act
    const resultado = canTransition(from, to)

    // Assert
    expect(resultado).toBe(true)
  })

  // DEFEITO: RN01 — "Uma tarefa pendente pode ser cancelada antes de ser iniciada".
  // O código retorna false para PENDING → CANCELLED. Teste mantido e marcado com it.fails.
  it.fails('permite cancelar uma tarefa pendente (PENDING → CANCELLED)', () => {
    expect(canTransition('PENDING', 'CANCELLED')).toBe(true)
  })

  it.each<{ from: Status; to: Status }>([
    { from: 'PENDING', to: 'COMPLETED' },
    { from: 'IN_PROGRESS', to: 'PENDING' },
  ])('impede a transição não listada de $from para $to', ({ from, to }) => {
    expect(canTransition(from, to)).toBe(false)
  })

  it.each<{ from: Status; to: Status }>([
    { from: 'COMPLETED', to: 'PENDING' },
    { from: 'COMPLETED', to: 'IN_PROGRESS' },
    { from: 'COMPLETED', to: 'CANCELLED' },
    { from: 'CANCELLED', to: 'PENDING' },
    { from: 'CANCELLED', to: 'IN_PROGRESS' },
    { from: 'CANCELLED', to: 'COMPLETED' },
  ])('impede a transição a partir do status final $from para $to', ({ from, to }) => {
    expect(canTransition(from, to)).toBe(false)
  })

  it.each<Status>(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])(
    'retorna false ao manter o mesmo status %s',
    (status) => {
      expect(canTransition(status, status)).toBe(false)
    },
  )
})
