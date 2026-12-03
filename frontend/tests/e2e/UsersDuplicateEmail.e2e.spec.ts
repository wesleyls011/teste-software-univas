import { test, expect, unico, emailUnico } from './support/fixtures'

// Jornada J07 (docs/especificacao.md): email já cadastrado (aplica o RF09 e a API01).
test.describe('J07 — Email já cadastrado', () => {
  // DEFEITO: RF09 / J07 — a mensagem "Email já cadastrado" não é exibida. Teste marcado com test.fail().
  test.fail('exibe "Email já cadastrado" ao cadastrar um usuário com email existente', async ({
    page,
    dados
  }) => {
    // Preparação pela API
    const email = emailUnico('j07')
    await dados.criarUsuario({ name: unico('Usuário J07'), email })

    // Passos do usuário
    await page.goto('/users')
    await page.getByRole('button', { name: 'Adicionar Usuário' }).click()
    await page.getByLabel('Nome:').fill(unico('Outro J07'))
    await page.getByLabel('Email:').fill(email)
    await page.getByRole('button', { name: 'Criar' }).click()

    // Resultado visível
    await expect(page.getByText('Email já cadastrado')).toBeVisible()
  })
})
