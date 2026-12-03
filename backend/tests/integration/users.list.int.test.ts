import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../../src/app'
import { prisma, resetDb } from './helpers/db'

// Contrato API02 (GET /api/users) — docs/especificacao.md.
// Caso incluído após a sabotagem "remover include: { tasks } de getUsers" não ser detectada.
describe('GET /api/users (API02)', () => {
  beforeEach(async () => {
    await resetDb()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('responde 200 e cada usuário traz a lista tasks (vazia quando não houver tarefas)', async () => {
    // Arrange: Ana com 1 tarefa, Bruno sem tarefas
    const ana = await prisma.user.create({ data: { name: 'Ana Souza', email: 'ana@email.com' } })
    const bruno = await prisma.user.create({ data: { name: 'Bruno Lima', email: 'bruno@email.com' } })
    const categoria = await prisma.category.create({ data: { name: 'trabalho' } })
    await prisma.task.create({ data: { title: 'Relatório', userId: ana.id, categoryId: categoria.id } })

    // Act
    const res = await request(app).get('/api/users')

    // Assert
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.count).toBe(2)
    const porId = Object.fromEntries(res.body.data.map((u: { id: string }) => [u.id, u]))
    expect(porId[ana.id].tasks).toHaveLength(1)
    expect(porId[ana.id].tasks[0].title).toBe('Relatório')
    expect(porId[bruno.id].tasks).toEqual([])
  })
})
