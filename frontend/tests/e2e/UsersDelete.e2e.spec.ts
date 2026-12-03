import { test, expect, unico, emailUnico } from './support/fixtures'

// Jornada J04 (docs/especificacao.md): exclusão de usuário.
test.describe('J04 — Exclusão de usuário', () => {
  test('exclui o usuário ao confirmar e ele não aparece após recarregar', async ({ page, dados }) => {
    // Preparação pela API
    const email = emailUnico('j04')
    await dados.criarUsuario({ name: unico('Usuário J04'), email })

    // Passos do usuário: Excluir e confirmar
    await page.goto('/users')
    page.once('dialog', (dialogo) => dialogo.accept())
    await page.getByRole('row').filter({ hasText: email }).getByRole('button', { name: 'Excluir' }).click()

    // Resultado visível: linha removida
    await expect(page.getByRole('row').filter({ hasText: email })).toHaveCount(0)

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Usuários', level: 2 })).toBeVisible()
    await expect(page.getByRole('row').filter({ hasText: email })).toHaveCount(0)
  })

  test('mantém o usuário ao cancelar a confirmação, inclusive após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API
    const email = emailUnico('j04')
    await dados.criarUsuario({ name: unico('Usuário J04'), email })

    // Passos do usuário: Excluir e cancelar
    await page.goto('/users')
    page.once('dialog', (dialogo) => dialogo.dismiss())
    await page.getByRole('row').filter({ hasText: email }).getByRole('button', { name: 'Excluir' }).click()

    // Resultado visível: linha permanece
    await expect(page.getByRole('row').filter({ hasText: email })).toBeVisible()

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: email })).toBeVisible()
  })
})
