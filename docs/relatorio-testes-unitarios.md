# Relatório — Testes unitários com IA generativa

**Aluno(s):** Wesley Sanches
**Ferramenta de IA utilizada:** Claude Code
**Unidade testada:** `backend/src/utils/taskRules.ts` — RN01 e `backend/src/utils/normalize.ts` — RN03

## 1. Tabela de casos (elaborada antes de usar a IA)

### RN01 — `canTransition(from, to)`

| # | Entrada (`from` → `to`) | Resultado esperado | Técnica (partição, valor-limite, inválido) | Regra |
|---|-------------------------|--------------------|--------------------------------------------|-------|
| 1 | `PENDING` → `IN_PROGRESS` | `true` | partição (transição permitida) | RN01 |
| 2 | `PENDING` → `CANCELLED` | `true` | partição (cancelar antes de iniciar) | RN01 |
| 3 | `IN_PROGRESS` → `COMPLETED` | `true` | partição (transição permitida) | RN01 |
| 4 | `IN_PROGRESS` → `CANCELLED` | `true` | partição (transição permitida) | RN01 |
| 5 | `PENDING` → `COMPLETED` | `false` | inválido (transição não listada) | RN01 |
| 6 | `IN_PROGRESS` → `PENDING` | `false` | inválido (transição não listada) | RN01 |
| 7 | `COMPLETED` → `PENDING` | `false` | inválido (status final) | RN01 |
| 8 | `COMPLETED` → `IN_PROGRESS` | `false` | inválido (status final) | RN01 |
| 9 | `COMPLETED` → `CANCELLED` | `false` | inválido (status final) | RN01 |
| 10 | `CANCELLED` → `PENDING` | `false` | inválido (status final) | RN01 |
| 11 | `CANCELLED` → `IN_PROGRESS` | `false` | inválido (status final) | RN01 |
| 12 | `CANCELLED` → `COMPLETED` | `false` | inválido (status final) | RN01 |
| 13 | `PENDING` → `PENDING` | `false` | valor-limite (mesmo status) | RN01 |
| 14 | `IN_PROGRESS` → `IN_PROGRESS` | `false` | valor-limite (mesmo status) | RN01 |
| 15 | `COMPLETED` → `COMPLETED` | `false` | valor-limite (mesmo status) | RN01 |
| 16 | `CANCELLED` → `CANCELLED` | `false` | valor-limite (mesmo status) | RN01 |

### RN03 — `normalizeName(name)`

| # | Entrada | Resultado esperado | Técnica (partição, valor-limite, inválido) | Regra |
|---|---------|--------------------|--------------------------------------------|-------|
| 1 | `"  Trabalho   da  Faculdade "` | `"trabalho da faculdade"` | partição (exemplo da especificação) | RN03 |
| 2 | `" Trabalho da\tFaculdade "` | `"trabalho da faculdade"` | partição (tabulação interna) | RN03 |
| 3 | `"Trabalho\nda\n\nFaculdade"` | `"trabalho da faculdade"` | partição (quebras de linha internas) | RN03 |
| 4 | `"\t Trabalho \n"` | `"trabalho"` | partição (tabulação e quebra de linha nas bordas) | RN03 |
| 5 | `"TRABALHO"` | `"trabalho"` | partição (somente maiúsculas) | RN03 |
| 6 | `"trabalho da faculdade"` | `"trabalho da faculdade"` | partição (já normalizado) | RN03 |
| 7 | `"a b"` | `"a b"` | valor-limite (um único espaço interno) | RN03 |
| 8 | `""` | `""` | valor-limite (string vazia) | RN03 |
| 9 | `"   "` | `""` | valor-limite (apenas espaços) | RN03 |
| 10 | `"Trabalho"` e `" trabalho "` | mesmo nome normalizado | partição (nomes duplicados) | RN03 |

## 2. Prompt utilizado

```
Contexto: funções canTransition em backend/src/utils/taskRules.ts (regra RN01) e
normalizeName em backend/src/utils/normalize.ts (regra RN03) de docs/especificacao.md.
Use a implementação apenas para conhecer a assinatura das funções.
Tarefa: escreva testes unitários em backend/tests/unit/taskRules.test.ts e
backend/tests/unit/normalize.test.ts.
Casos obrigatórios (definidos por mim): as tabelas de casos da seção 1 deste relatório
(RN01: 16 casos; RN03: 10 casos).
Restrições: siga o AGENTS.md. Não altere src/. Um teste que segue a especificação e
falha não pode ser alterado para passar: registre o defeito e marque com it.fails.
Saída: execute npm test e liste cada teste com o caso da tabela que ele verifica.
```

## 3. Revisão do teste gerado

| Problema encontrado no teste gerado | Ajuste solicitado ou realizado |
|-------------------------------------|--------------------------------|
| No `it.each` de "mesmo status" (RN01, casos 13–16), o nome do teste usava `(%s → %s)` com um único parâmetro, gerando um nome incorreto na saída do Vitest. | Nome alterado para `retorna false ao manter o mesmo status %s`. |
| O caso 2 de RN01 (`PENDING` → `CANCELLED`) falhou, embora siga a especificação. | Teste mantido sem alterar o valor esperado, marcado com `it.fails` e com comentário indicando a regra violada (ver seção 5). |

Checklist aplicado: cada caso da tabela tem um teste; valores esperados vêm da especificação;
asserções com `toBe`; há valores-limite e casos inválidos; nomes `it` em português;
`git status` sem alterações em `src/`; nenhum `.skip`/`.only`/`.todo`.

## 4. Resultados

- Testes criados: 26 (16 em `taskRules.test.ts`, 10 em `normalize.test.ts`) | aprovados: 25 | reprovados: 1 (`PENDING` → `CANCELLED`, marcado com `it.fails`)
- Cobertura de linhas da unidade: 100 % (`taskRules.ts` e `normalize.ts`)
- Score de mutação (backend): 87,23 % em `src/utils` (41 mortos, 6 sobreviventes)
  - `normalize.ts`: 100 % (6 de 6)
  - `taskRules.ts`: 83,78 % (31 de 37)
  - Os 6 sobreviventes estão na linha `if (from === 'COMPLETED' || from === 'CANCELLED') return false`.
    Os casos com origem `COMPLETED` e `CANCELLED` (7 a 12 e 15 a 16) já estão na tabela; mesmo
    sem essa linha, a função retorna `false` para eles, pois as linhas seguintes só retornam
    `true` para origem `PENDING` ou `IN_PROGRESS`. São mutantes equivalentes: nenhum novo caso
    de entrada consegue distingui-los do código original.

## 5. Defeitos encontrados (divergências entre especificação e código)

| Regra | Comportamento especificado | Comportamento observado | Teste que evidencia |
|-------|----------------------------|-------------------------|---------------------|
| RN01 | `PENDING` → `CANCELLED` é permitido ("uma tarefa pendente pode ser cancelada antes de ser iniciada"): retorna `true` | retorna `false` | `canTransition > permite cancelar uma tarefa pendente (PENDING → CANCELLED)` (`it.fails`) |

---

# Aula 11 — Testes unitários do frontend

**Ferramenta de IA utilizada:** Claude Code
**Unidade testada:** `frontend/src/components/Users.tsx` — RF01, RF02, RF04, RF05, RF06 e RF07 (RF03 é o teste de referência)

## 1. Tabela de casos (elaborada antes de usar a IA)

| # | Requisito | Preparação (mock) | Ação do usuário | Resultado esperado |
|---|-----------|-------------------|-----------------|--------------------|
| 1 | RF01 | `api.get` não responde (promessa pendente) | — | Texto "Carregando usuários..." visível |
| 2 | RF01 | `api.get` devolve lista com Ana | — | Após o carregamento, "Carregando usuários..." não aparece |
| 3 | RF02 | `api.get` devolve Ana (2 tarefas), Bruno (1), Carla (0) | — | Linha de Ana: nome, email e `2` (partição) |
| 4 | RF02 | idem | — | Linha de Bruno: nome, email e `1` (valor-limite) |
| 5 | RF02 | idem | — | Linha de Carla: nome, email e `0` (valor-limite: sem tarefas) |
| 6 | RF04 | `api.get` devolve lista vazia | — (não clicar) | Formulário não exibido (sem campo Nome nem botão "Criar") |
| 7 | RF04 | `api.get` devolve lista vazia | Clicar em "Adicionar Usuário" | Campos Nome e Email e botão "Criar" visíveis |
| 8 | RF05 | `api.get` devolve lista vazia | Abrir, digitar Nome e Email, clicar em "Cancelar" | Formulário fechado |
| 9 | RF05 | `api.get` devolve lista vazia | Abrir, digitar, "Cancelar", abrir de novo | Campos Nome e Email vazios |
| 10 | RF06 | `api.get` devolve Ana e Bruno | Clicar em "Editar" na linha de Bruno | Nome = "Bruno Lima", Email = "bruno@email.com", botão "Atualizar" (sem "Criar") |
| 11 | RF07 | `api.get` devolve lista vazia | Abrir, digitar no campo localizado pelo rótulo "Nome" | Campo contém o texto digitado |
| 12 | RF07 | `api.get` devolve lista vazia | Abrir, digitar no campo localizado pelo rótulo "Email" | Campo contém o texto digitado |

## 2. Prompt utilizado

```
Contexto: componente frontend/src/components/Users.tsx, requisitos RF01, RF02, RF04,
RF05, RF06 e RF07 de docs/especificacao.md (RF03 já tem o teste de referência).
Tarefa: escreva testes em frontend/tests/unit/Users.test.tsx.
Casos obrigatórios (definidos por mim): a tabela de casos da seção 1 (Aula 11) deste
relatório (12 casos: preparação/mock, ação do usuário e resultado esperado).
Restrições: siga o AGENTS.md. Use getByRole ou getByLabelText e userEvent; mocks com
vi.spyOn(api, 'get'). Não altere src/. Se algum teste não puder passar sem alterar src/,
interrompa e explique o motivo.
Saída: execute npm test e relacione cada teste a uma linha da tabela.
```

## 3. Revisão do teste gerado

| Problema encontrado no teste gerado | Ajuste solicitado ou realizado |
|-------------------------------------|--------------------------------|
| Na primeira execução, 9 de 12 testes falharam com "Found multiple elements": o projeto não habilita `globals` no Vitest, então a Testing Library não desmonta o componente após cada teste e os `render` se acumulavam no DOM. O problema era do teste, não do componente. | Adicionado `afterEach(cleanup)` no arquivo de teste. Nenhum valor esperado foi alterado. |

Sinais de alerta verificados: sem `container.querySelector`, sem `fireEvent`, sem `data-testid`,
sem verificação de estado interno (`showForm`), sem snapshot e sem `setTimeout`/espera fixa
(`findBy...` para as atualizações assíncronas). `git status` sem alterações em `src/`.

## 4. Resultados

- Testes criados: 12 | aprovados: 12 | reprovados: 0 (com o teste de referência RF03: 13 aprovados)
- Cobertura de linhas da unidade: 66,66 % de `Users.tsx` (as linhas não cobertas são o envio do formulário e a exclusão: RF08/RF09 e exclusão, fora do escopo desta atividade)
- Resultado da sabotagem manual (frontend): 4 de 4 sabotagens detectadas

| Sabotagem em `Users.tsx` | Requisito | Testes que falharam |
|--------------------------|-----------|---------------------|
| Remover `setShowForm(false)` de `handleCancel` | RF05 | `fecha o formulário ao clicar em "Cancelar"` |
| Trocar o texto `'Criar'` por `'Salvar'` | RF04 | `exibe os campos Nome e Email e o botão Criar ao clicar em "Adicionar Usuário"` |
| Trocar `user.tasks?.length \|\| 0` por `1` | RF02 | `exibe nome, email e 2 tarefa(s) na linha de Ana Souza` e `exibe nome, email e 0 tarefa(s) na linha de Carla Dias` |
| Alterar a mensagem de erro de carregamento | RF03 | `exibe mensagem de erro quando a API falha` (teste de referência) |

As sabotagens foram aplicadas uma por vez em uma cópia do frontend fora do repositório, de
modo que `src/` não foi alterado.

## 5. Defeitos encontrados (divergências entre especificação e código)

| Regra | Comportamento especificado | Comportamento observado | Teste que evidencia |
|-------|----------------------------|-------------------------|---------------------|
| — | Nenhum defeito encontrado para RF01, RF02, RF04, RF05, RF06 e RF07 | — | — |
