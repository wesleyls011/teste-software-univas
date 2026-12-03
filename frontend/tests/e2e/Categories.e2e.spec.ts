import { test, expect, unico, emailUnico } from './support/fixtures'

// Jornada J05 (docs/especificacao.md): cadastro, edição e exclusão de categoria
// (mesmas regras de J02, J03 e J04, na tela de Categorias, campos Nome e Descrição).
test.describe('J05 — Cadastro, edição e exclusão de categoria', () => {
  // DEFEITO: RNF01 — o campo Nome da tela de Categorias não está associado ao rótulo "Nome:";
  // getByLabel('Nome:') não o localiza e a jornada não pode ser concluída. Teste marcado com test.fail().
  test.fail('cria uma categoria pela tela e ela continua na lista após recarregar', async ({
    page,
    dados
  }) => {
    const nome = unico('Categoria J05')

    // Passos do usuário
    await page.goto('/categories')
    await page.getByRole('button', { name: 'Adicionar Categoria' }).click()
    await expect(page.getByLabel('Nome:')).toBeVisible()
    await page.getByLabel('Nome:').fill(nome)
    await page.getByLabel('Descrição:').fill('Descrição J05')
    await page.getByRole('button', { name: 'Criar' }).click()

    // Registra a categoria criada para ser excluída ao final do teste
    await dados.registrarCategoriaPorNome(nome)

    // Resultado visível: formulário fechado e categoria na lista
    await expect(page.getByRole('button', { name: 'Criar' })).toBeHidden()
    await expect(page.getByRole('row').filter({ hasText: nome })).toContainText('Descrição J05')

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()
  })

  // DEFEITO: RNF01 — o campo Nome da tela de Categorias não está associado ao rótulo "Nome:".
  // Teste marcado com test.fail().
  test.fail('altera o nome pela tela e o novo nome continua na lista após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API
    const nomeAntigo = unico('Categoria J05')
    const nomeNovo = unico('Editada J05')
    await dados.criarCategoria({ name: nomeAntigo })

    // Passos do usuário
    await page.goto('/categories')
    await page.getByRole('row').filter({ hasText: nomeAntigo }).getByRole('button', { name: 'Editar' }).click()
    await expect(page.getByLabel('Nome:')).toBeVisible()
    await page.getByLabel('Nome:').fill(nomeNovo)
    await page.getByRole('button', { name: 'Atualizar' }).click()

    // Resultado visível: novo nome na lista e o anterior não aparece mais
    await expect(page.getByRole('row').filter({ hasText: nomeNovo })).toBeVisible()
    await expect(page.getByText(nomeAntigo)).toBeHidden()

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nomeNovo })).toBeVisible()
    await expect(page.getByText(nomeAntigo)).toBeHidden()
  })

  test('exclui a categoria ao confirmar e ela não aparece após recarregar', async ({ page, dados }) => {
    // Preparação pela API
    const nome = unico('Categoria J05')
    await dados.criarCategoria({ name: nome })

    // Passos do usuário: Excluir e confirmar
    await page.goto('/categories')
    page.once('dialog', (dialogo) => dialogo.accept())
    await page.getByRole('row').filter({ hasText: nome }).getByRole('button', { name: 'Excluir' }).click()

    // Resultado visível
    await expect(page.getByRole('row').filter({ hasText: nome })).toHaveCount(0)

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Categorias', level: 2 })).toBeVisible()
    await expect(page.getByRole('row').filter({ hasText: nome })).toHaveCount(0)
  })

  test('mantém a categoria ao cancelar a confirmação, inclusive após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API
    const nome = unico('Categoria J05')
    await dados.criarCategoria({ name: nome })

    // Passos do usuário: Excluir e cancelar
    await page.goto('/categories')
    page.once('dialog', (dialogo) => dialogo.dismiss())
    await page.getByRole('row').filter({ hasText: nome }).getByRole('button', { name: 'Excluir' }).click()

    // Resultado visível
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()
  })
})

// Jornada J06 (docs/especificacao.md): categoria em uso (aplica a RN02 e a API03).
test.describe('J06 — Categoria em uso', () => {
  test('exibe erro ao excluir uma categoria com tarefas e ela permanece após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API: categoria com uma tarefa
    const nome = unico('Categoria J06')
    const usuario = await dados.criarUsuario({ name: unico('Usuário J06'), email: emailUnico('j06') })
    const categoria = await dados.criarCategoria({ name: nome })
    await dados.criarTarefa({ title: unico('Tarefa J06'), userId: usuario.id, categoryId: categoria.id })

    // Passos do usuário: Excluir e confirmar
    await page.goto('/categories')
    page.once('dialog', (dialogo) => dialogo.accept())
    await page.getByRole('row').filter({ hasText: nome }).getByRole('button', { name: 'Excluir' }).click()

    // Resultado visível: mensagem de erro e categoria na lista
    await expect(page.getByText(/erro/i)).toBeVisible()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: nome })).toBeVisible()
  })
})
