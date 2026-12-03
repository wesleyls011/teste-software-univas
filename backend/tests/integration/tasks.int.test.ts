import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../../src/app'
import { prisma, resetDb, seedUserAndCategory } from './helpers/db'

// Contrato API05 (PUT /api/tasks/:id, aplica a RN01 e a RN04) — docs/especificacao.md.
describe('PUT /api/tasks/:id (API05)', () => {
  beforeEach(async () => {
    await resetDb()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  async function criarTarefa(status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED') {
    const { user, category } = await seedUserAndCategory()
    return prisma.task.create({
      data: { title: 'Relatório', status, userId: user.id, categoryId: category.id },
    })
  }

  it('aceita PENDING → IN_PROGRESS, responde 200 e grava o novo status', async () => {
    // Arrange
    const tarefa = await criarTarefa('PENDING')

    // Act
    const res = await request(app).put(`/api/tasks/${tarefa.id}`).send({ status: 'IN_PROGRESS' })

    // Assert: resposta
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('IN_PROGRESS')
    // Assert: efeito no banco
    expect((await prisma.task.findUnique({ where: { id: tarefa.id } }))?.status).toBe('IN_PROGRESS')
  })

  // DEFEITO: API05/RN04 — COMPLETED → PENDING é proibido pela RN01: deve responder 400
  // e manter a tarefa inalterada. Teste mantido e marcado com it.fails.
  it.fails('recusa COMPLETED → PENDING com 400 e mantém a tarefa inalterada no banco', async () => {
    // Arrange
    const tarefa = await criarTarefa('COMPLETED')

    // Act
    const res = await request(app).put(`/api/tasks/${tarefa.id}`).send({ status: 'PENDING' })

    // Assert: resposta
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    // Assert: efeito no banco
    expect((await prisma.task.findUnique({ where: { id: tarefa.id } }))?.status).toBe('COMPLETED')
  })

  // DEFEITO: API05 — tarefa inexistente deve responder 404; a API responde 500.
  // Teste mantido e marcado com it.fails.
  it.fails('responde 404 ao alterar uma tarefa inexistente', async () => {
    // Arrange
    await criarTarefa('PENDING')

    // Act
    const res = await request(app).put('/api/tasks/inexistente').send({ status: 'IN_PROGRESS' })

    // Assert
    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(await prisma.task.count()).toBe(1)
  })
})
