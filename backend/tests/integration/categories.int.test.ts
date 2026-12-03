import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import app from '../../src/app'
import { prisma, resetDb, seedUserAndCategory } from './helpers/db'

// Contratos API03 (DELETE /api/categories/:id, aplica a RN02) e
// API04 (POST /api/categories, aplica a RN03) — docs/especificacao.md.
beforeEach(async () => {
  await resetDb()
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('DELETE /api/categories/:id (API03)', () => {
  it('exclui uma categoria sem tarefas, responde 200 e remove do banco', async () => {
    // Arrange
    const categoria = await prisma.category.create({ data: { name: 'estudos' } })

    // Act
    const res = await request(app).delete(`/api/categories/${categoria.id}`)

    // Assert: resposta
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    // Assert: efeito no banco
    expect(await prisma.category.findUnique({ where: { id: categoria.id } })).toBeNull()
  })

  it('responde 400 ao excluir uma categoria com 1 tarefa e mantém categoria e tarefa no banco', async () => {
    // Arrange
    const { user, category } = await seedUserAndCategory()
    const tarefa = await prisma.task.create({
      data: { title: 'Relatório', userId: user.id, categoryId: category.id },
    })

    // Act
    const res = await request(app).delete(`/api/categories/${category.id}`)

    // Assert: resposta
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(typeof res.body.error).toBe('string')
    // Assert: efeito no banco
    expect((await prisma.category.findUnique({ where: { id: category.id } }))?.name).toBe('trabalho')
    expect((await prisma.task.findUnique({ where: { id: tarefa.id } }))?.title).toBe('Relatório')
  })

  // DEFEITO: API03 — categoria inexistente deve responder 404; a API responde 500.
  // Teste mantido e marcado com it.fails.
  it.fails('responde 404 ao excluir uma categoria inexistente', async () => {
    // Arrange
    await prisma.category.create({ data: { name: 'estudos' } })

    // Act
    const res = await request(app).delete('/api/categories/inexistente')

    // Assert
    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(await prisma.category.count()).toBe(1)
  })
})

describe('POST /api/categories (API04)', () => {
  it('cria uma categoria com nome inédito, responde 201 e grava no banco', async () => {
    // Act
    const res = await request(app).post('/api/categories').send({ name: 'Estudos' })

    // Assert: resposta
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.name).toBe('Estudos')
    // Assert: efeito no banco
    expect(await prisma.category.count()).toBe(1)
    expect((await prisma.category.findUnique({ where: { id: res.body.data.id } }))?.name).toBe('Estudos')
  })

  it('responde 409 para nome idêntico ao de uma categoria existente e não cria outra', async () => {
    // Arrange
    await prisma.category.create({ data: { name: 'trabalho' } })

    // Act
    const res = await request(app).post('/api/categories').send({ name: 'trabalho' })

    // Assert
    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(await prisma.category.count()).toBe(1)
  })

  // DEFEITO: API04/RN03 — "Trabalho" coincide com " trabalho " após a normalização: deve responder 409.
  // Teste mantido e marcado com it.fails.
  it.fails('responde 409 para "Trabalho" quando já existe " trabalho " e não cria outra', async () => {
    // Arrange
    await prisma.category.create({ data: { name: ' trabalho ' } })

    // Act
    const res = await request(app).post('/api/categories').send({ name: 'Trabalho' })

    // Assert
    expect(res.status).toBe(409)
    expect(await prisma.category.count()).toBe(1)
  })
})
