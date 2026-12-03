import { test, expect, unico, emailUnico } from './support/fixtures'

// Jornada J03 (docs/especificacao.md): edição de usuário.
test.describe('J03 — Edição de usuário', () => {
  test('altera o nome pela tela e o novo nome continua na lista após recarregar', async ({
    page,
    dados
  }) => {
    // Preparação pela API
    const email = emailUnico('j03')
    const nomeAntigo = unico('Usuário J03')
    const nomeNovo = unico('Editado J03')
    await dados.criarUsuario({ name: nomeAntigo, email })

    // Passos do usuário
    await page.goto('/users')
    await page.getByRole('row').filter({ hasText: email }).getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Nome:').fill(nomeNovo)
    await page.getByRole('button', { name: 'Atualizar' }).click()

    // Resultado visível: a linha exibe o novo nome e o anterior não aparece mais
    const linha = page.getByRole('row').filter({ hasText: email })
    await expect(linha).toContainText(nomeNovo)
    await expect(page.getByText(nomeAntigo)).toBeHidden()

    // Após recarregar
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: email })).toContainText(nomeNovo)
    await expect(page.getByText(nomeAntigo)).toBeHidden()
  })
})
