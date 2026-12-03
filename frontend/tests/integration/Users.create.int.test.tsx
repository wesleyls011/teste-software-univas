import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import Users from '../../src/components/Users'
import { server } from '../msw/server'

// Componente Users + API — criação de usuário (docs/especificacao.md):
// RF08 + API01 (201) e RF09 + API01 (409).

// Sem globals do Vitest, a Testing Library não desmonta o componente automaticamente.
afterEach(cleanup)

const ana = {
  id: 'u1',
  name: 'Ana Souza',
  email: 'ana@email.com',
  createdAt: '2026-11-01T10:00:00.000Z',
  tasks: [],
}

describe('Users + API — criação de usuário (RF08 / API01)', () => {
  it('envia Nome e Email no POST, fecha o formulário e exibe o novo usuário na lista recarregada', async () => {
    // Arrange: "banco" do handler começa só com Ana
    const usuarios = [ana]
    let corpoRecebido: unknown = null
    server.use(
      http.get('*/api/users', () =>
        HttpResponse.json({ success: true, count: usuarios.length, data: usuarios }),
      ),
      http.post('*/api/users', async ({ request }) => {
        corpoRecebido = await request.json()
        const novo = {
          id: 'u2',
          name: 'Bruno Lima',
          email: 'bruno@email.com',
          createdAt: '2026-11-02T10:00:00.000Z',
          tasks: [],
        }
        usuarios.unshift(novo)
        return HttpResponse.json({ success: true, data: novo }, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))

    // Act
    await user.type(screen.getByLabelText(/nome/i), 'Bruno Lima')
    await user.type(screen.getByLabelText(/email/i), 'bruno@email.com')
    await user.click(screen.getByRole('button', { name: 'Criar' }))

    // Assert: a lista recarregada exibe o novo usuário
    const linha = (await screen.findByText('Bruno Lima')).closest('tr')!
    expect(within(linha).getByText('bruno@email.com')).toBeInTheDocument()
    // Assert: o formulário foi fechado
    expect(screen.queryByRole('button', { name: 'Criar' })).not.toBeInTheDocument()
    // Assert: os dados digitados foram enviados à API
    expect(corpoRecebido).toEqual({ name: 'Bruno Lima', email: 'bruno@email.com' })
  })
})

describe('Users + API — email já cadastrado (RF09 / API01)', () => {
  function usarApiCom409() {
    server.use(
      http.get('*/api/users', () =>
        HttpResponse.json({ success: true, count: 1, data: [ana] }),
      ),
      http.post('*/api/users', () =>
        HttpResponse.json({ success: false, error: 'Email already exists' }, { status: 409 }),
      ),
    )
  }

  async function tentarCriarAnaNovamente() {
    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))
    await user.type(screen.getByLabelText(/nome/i), 'Outra Ana')
    await user.type(screen.getByLabelText(/email/i), 'ana@email.com')
    await user.click(screen.getByRole('button', { name: 'Criar' }))
  }

  // DEFEITO: RF09 — com 409 deve aparecer "Email já cadastrado".
  // O componente exibe uma mensagem genérica de erro ao salvar. Teste mantido e marcado com it.fails.
  it.fails('exibe a mensagem "Email já cadastrado" quando a API responde 409', async () => {
    usarApiCom409()

    await tentarCriarAnaNovamente()

    expect(await screen.findByText('Email já cadastrado')).toBeInTheDocument()
  })

  it('mantém o formulário aberto com os dados digitados quando a API responde 409', async () => {
    usarApiCom409()

    await tentarCriarAnaNovamente()

    // Aguarda a resposta da API: o componente exibe alguma mensagem de erro (.error)
    expect(await screen.findByText(/erro|cadastrado/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/nome/i)).toHaveValue('Outra Ana')
    expect(screen.getByLabelText(/email/i)).toHaveValue('ana@email.com')
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })
})
