import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Users from '../../src/components/Users'
import { api } from '../../src/services/api'

// Componente Users — requisitos RF01, RF02, RF04, RF05, RF06 e RF07 (docs/especificacao.md).
// RF03 já é verificado pelo teste de referência Users.error.test.tsx.

// Sem globals do Vitest, a Testing Library não desmonta o componente automaticamente.
afterEach(cleanup)

const ana = {
  id: '1',
  name: 'Ana Souza',
  email: 'ana@email.com',
  createdAt: '2026-01-10T12:00:00.000Z',
  tasks: [{ id: 't1' }, { id: 't2' }],
}
const bruno = {
  id: '2',
  name: 'Bruno Lima',
  email: 'bruno@email.com',
  createdAt: '2026-01-11T12:00:00.000Z',
  tasks: [{ id: 't3' }],
}
const carla = {
  id: '3',
  name: 'Carla Dias',
  email: 'carla@email.com',
  createdAt: '2026-01-12T12:00:00.000Z',
  tasks: [],
}

// Resposta do Axios contendo o JSON do backend ({ success, count, data })
function mockLista(usuarios: object[]) {
  return vi.spyOn(api, 'get').mockResolvedValue({
    data: { success: true, count: usuarios.length, data: usuarios },
  })
}

describe('Users — carregamento (RF01)', () => {
  it('exibe "Carregando usuários..." enquanto a lista é carregada', () => {
    // Arrange: a requisição não termina durante o teste
    vi.spyOn(api, 'get').mockReturnValue(new Promise(() => {}))

    // Act
    render(<Users />)

    // Assert
    expect(screen.getByText('Carregando usuários...')).toBeInTheDocument()
  })
})

describe('Users — lista (RF02)', () => {
  it.each([
    { usuario: ana, tarefas: '2', tecnica: 'partição (várias tarefas)' },
    { usuario: bruno, tarefas: '1', tecnica: 'valor-limite (uma tarefa)' },
    { usuario: carla, tarefas: '0', tecnica: 'valor-limite (sem tarefas)' },
  ])(
    'exibe nome, email e $tarefas tarefa(s) na linha de $usuario.name ($tecnica)',
    async ({ usuario, tarefas }) => {
      // Arrange
      mockLista([ana, bruno, carla])

      // Act
      render(<Users />)
      const linha = (await screen.findByText(usuario.name)).closest('tr')!

      // Assert: nome, email e quantidade de tarefas na mesma linha
      expect(within(linha).getByRole('cell', { name: usuario.name })).toBeInTheDocument()
      expect(within(linha).getByRole('cell', { name: usuario.email })).toBeInTheDocument()
      expect(within(linha).getByRole('cell', { name: tarefas })).toBeInTheDocument()
    },
  )

  it('não exibe "Carregando usuários..." após o carregamento', async () => {
    mockLista([ana])

    render(<Users />)
    await screen.findByText('Ana Souza')

    expect(screen.queryByText('Carregando usuários...')).not.toBeInTheDocument()
  })
})

describe('Users — formulário de criação (RF04)', () => {
  it('não exibe o formulário antes de clicar em "Adicionar Usuário"', async () => {
    mockLista([])

    render(<Users />)
    await screen.findByRole('button', { name: 'Adicionar Usuário' })

    expect(screen.queryByLabelText(/nome/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar' })).not.toBeInTheDocument()
  })

  it('exibe os campos Nome e Email e o botão Criar ao clicar em "Adicionar Usuário"', async () => {
    // Arrange
    mockLista([])
    const user = userEvent.setup()
    render(<Users />)

    // Act
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))

    // Assert
    expect(screen.getByRole('textbox', { name: /nome/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })
})

describe('Users — cancelar (RF05)', () => {
  it('fecha o formulário ao clicar em "Cancelar"', async () => {
    // Arrange
    mockLista([])
    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))
    await user.type(screen.getByLabelText(/nome/i), 'Ana Souza')
    await user.type(screen.getByLabelText(/email/i), 'ana@email.com')

    // Act
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    // Assert
    expect(screen.queryByLabelText(/nome/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar' })).not.toBeInTheDocument()
  })

  it('limpa os campos: ao reabrir após cancelar, Nome e Email estão vazios', async () => {
    // Arrange
    mockLista([])
    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))
    await user.type(screen.getByLabelText(/nome/i), 'Ana Souza')
    await user.type(screen.getByLabelText(/email/i), 'ana@email.com')

    // Act
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.click(screen.getByRole('button', { name: 'Adicionar Usuário' }))

    // Assert
    expect(screen.getByLabelText(/nome/i)).toHaveValue('')
    expect(screen.getByLabelText(/email/i)).toHaveValue('')
  })
})

describe('Users — edição (RF06)', () => {
  it('abre o formulário preenchido com os dados do usuário da linha e o botão "Atualizar"', async () => {
    // Arrange
    mockLista([ana, bruno])
    const user = userEvent.setup()
    render(<Users />)
    const linha = (await screen.findByText('Bruno Lima')).closest('tr')!

    // Act
    await user.click(within(linha).getByRole('button', { name: 'Editar' }))

    // Assert
    expect(screen.getByLabelText(/nome/i)).toHaveValue('Bruno Lima')
    expect(screen.getByLabelText(/email/i)).toHaveValue('bruno@email.com')
    expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar' })).not.toBeInTheDocument()
  })
})

describe('Users — acessibilidade do formulário (RF07)', () => {
  it.each([
    { rotulo: /nome/i, valor: 'Ana Souza' },
    { rotulo: /email/i, valor: 'ana@email.com' },
  ])('localiza o campo pelo rótulo $rotulo e permite digitar nele', async ({ rotulo, valor }) => {
    // Arrange
    mockLista([])
    const user = userEvent.setup()
    render(<Users />)
    await user.click(await screen.findByRole('button', { name: 'Adicionar Usuário' }))

    // Act
    await user.type(screen.getByLabelText(rotulo), valor)

    // Assert
    expect(screen.getByLabelText(rotulo)).toHaveValue(valor)
  })
})
