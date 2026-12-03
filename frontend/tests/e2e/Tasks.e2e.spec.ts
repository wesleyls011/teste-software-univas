import { test, expect, unico, emailUnico } from './support/fixtures'

// Jornada J08 (docs/especificacao.md): tarefa concluída (aplica a RN01 e a API05).
test.describe('J08 — Tarefa concluída', () => {
  // DEFEITO: RN01 / API05 — a alteração COMPLETED → Pendente é aceita e, após recarregar, a tarefa
  // aparece como PENDING. Teste marcado com test.fail().
  test.fail('recusa alterar uma tarefa Concluída para Pendente e mantém COMPLETED após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API: tarefa com status COMPLETED
    const titulo = unico('Tarefa J08')
    const usuario = await dados.criarUsuario({ name: unico('Usuário J08'), email: emailUnico('j08') })
    const categoria = await dados.criarCategoria({ name: unico('Categoria J08') })
    await dados.criarTarefa({ title: titulo, userId: usuario.id, categoryId: categoria.id, status: 'COMPLETED' })

    // Passos do usuário: Editar, Status = Pendente, Atualizar
    await page.goto('/tasks')
    await page.getByRole('row').filter({ hasText: titulo }).getByRole('button', { name: 'Editar' }).click()
    // O campo Status não tem rótulo associado (RNF01): localizado pelo combobox que oferece "Concluída"
    await page
      .getByRole('combobox')
      .filter({ has: page.getByRole('option', { name: 'Concluída' }) })
      .selectOption({ label: 'Pendente' })
    await page.getByRole('button', { name: 'Atualizar' }).click()

    // Após recarregar: a lista continua exibindo COMPLETED
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: titulo })).toContainText('COMPLETED')
  })
})
