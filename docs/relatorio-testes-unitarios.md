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

---

# Aula 12 — Testes de integração

**Ferramenta de IA utilizada:** Claude Code
**Unidades testadas:** backend — API03, API04 e API05 (`backend/tests/integration/`); frontend — RF08 e RF09 do componente `Users` (`frontend/tests/integration/`)

## 1. Tabela de casos (elaborada antes de usar a IA)

### Backend (Supertest + PostgreSQL de teste)

| # | Contrato | Estado inicial | Requisição | Resposta esperada | Efeito no banco |
|---|----------|----------------|------------|-------------------|-----------------|
| 1 | API03 | Categoria sem tarefas | `DELETE /api/categories/:id` | `200`, `success: true` | Categoria removida |
| 2 | API03 | Categoria com 1 tarefa | `DELETE /api/categories/:id` | `400`, `success: false` | Categoria e tarefa mantidas |
| 3 | API03 | Uma categoria qualquer | `DELETE /api/categories/inexistente` | `404`, `success: false` | Nenhum (1 categoria continua) |
| 4 | API04 | Nenhuma categoria | `POST /api/categories` `{ name: "Estudos" }` | `201`, `success: true` | Categoria criada |
| 5 | API04 | Categoria `"trabalho"` | `POST /api/categories` `{ name: "trabalho" }` | `409`, `success: false` | Nenhuma categoria criada |
| 6 | API04 | Categoria `" trabalho "` | `POST /api/categories` `{ name: "Trabalho" }` | `409` | Nenhuma categoria criada |
| 7 | API05 | Tarefa `PENDING` | `PUT /api/tasks/:id` `{ status: "IN_PROGRESS" }` | `200`, `data.status = IN_PROGRESS` | Status gravado `IN_PROGRESS` |
| 8 | API05 | Tarefa `COMPLETED` | `PUT /api/tasks/:id` `{ status: "PENDING" }` | `400`, `success: false` | Tarefa permanece `COMPLETED` |
| 9 | API05 | Uma tarefa qualquer | `PUT /api/tasks/inexistente` | `404`, `success: false` | Nenhum (1 tarefa continua) |
| 10 | API02 | Ana com 1 tarefa, Bruno sem tarefas | `GET /api/users` | `200`, `count: 2`, Ana com `tasks` de 1 item, Bruno com `tasks: []` | Nenhum (caso incluído após sabotagem não detectada, ver seção 4) |

### Frontend (Testing Library + MSW)

| # | Requisito | Estado inicial (handler MSW) | Ação do usuário | Resultado esperado | Corpo da requisição |
|---|-----------|------------------------------|-----------------|--------------------|---------------------|
| 11 | RF08 / API01 | `GET` devolve Ana; `POST` responde `201` e passa a incluir o novo usuário no `GET` | Abrir, digitar "Bruno Lima" e "bruno@email.com", clicar em "Criar" | Formulário fechado; lista recarregada exibe Bruno | `{ name: "Bruno Lima", email: "bruno@email.com" }` |
| 12 | RF09 / API01 | `GET` devolve Ana; `POST` responde `409` | Abrir, digitar "Outra Ana" e "ana@email.com", clicar em "Criar" | Mensagem "Email já cadastrado" | — |
| 13 | RF09 / API01 | idem | idem | Formulário aberto com "Outra Ana" e "ana@email.com" | — |

## 2. Prompt utilizado

Backend:

```
Contexto: rotas DELETE /api/categories/:id, POST /api/categories e PUT /api/tasks/:id,
contratos API03, API04 e API05 e regras RN01, RN02 e RN03 de docs/especificacao.md.
Tarefa: escreva testes de integração em backend/tests/integration/categories.int.test.ts
e backend/tests/integration/tasks.int.test.ts.
Casos obrigatórios (definidos por mim): casos 1 a 9 da tabela de backend da seção 1
(Aula 12), com estado inicial, resposta esperada e efeito no banco.
Restrições: siga o AGENTS.md (seção Testes de integração). Use request(app) e os helpers
de helpers/db.ts. Não use vi.mock. Não altere src/.
Saída: execute npm run test:integration e relacione cada teste a uma linha da tabela.
```

Frontend:

```
Contexto: componente frontend/src/components/Users.tsx, requisitos RF08 e RF09 e
contrato API01 de docs/especificacao.md.
Tarefa: escreva testes de integração em
frontend/tests/integration/Users.create.int.test.tsx.
Casos obrigatórios (definidos por mim): casos 11 a 13 da tabela de frontend da seção 1
(Aula 12).
Restrições: siga o AGENTS.md (seção Testes de integração). Simule a API com MSW
(server.use(http...)), no formato { success, data } do contrato; não use vi.spyOn(api).
Verifique o corpo da requisição recebida pelo handler. Use getByRole/getByLabelText e
userEvent. Não altere src/.
Saída: execute npm run test:integration e relacione cada teste a uma linha da tabela.
```

## 3. Revisão do teste gerado

| Problema encontrado no teste gerado | Ajuste solicitado ou realizado |
|-------------------------------------|--------------------------------|
| Os testes de 404 (casos 3 e 9) falharam: a API respondeu `500`. Os testes seguem o contrato, logo é defeito, não erro de teste. | Testes mantidos sem alterar o valor esperado, marcados com `it.fails` e com comentário indicando o contrato violado. |
| Um `it.fails` também passaria se o teste falhasse por outro motivo (ex.: banco fora do ar). | Cada `it.fails` foi executado temporariamente como `it` para confirmar o motivo da falha: caso 3 `expected 500 to be 404`; caso 6 `expected 201 to be 409`; caso 8 `expected 200 to be 400`; caso 9 `expected 500 to be 404`; caso 12 mensagem "Email já cadastrado" não encontrada. |
| Frontend: sem `globals` no Vitest, a Testing Library não desmonta o componente entre os testes (mesmo problema da Aula 11). | `afterEach(cleanup)` no arquivo de teste. |
| Caso 13: para esperar a resposta do `POST` antes de verificar o formulário, o teste aguarda uma mensagem de erro com `findByText(/erro\|cadastrado/i)`. É uma espera, não a asserção principal. | Mantido; as asserções do caso são os valores dos campos e o botão "Criar". |
| A sabotagem "remover `include: { tasks }` de `getUsers`" não foi detectada (nenhum teste verificava `tasks` em `GET /api/users`). | Novo caso 10 (API02) em `backend/tests/integration/users.list.int.test.ts`. |

Sinais de alerta verificados: sem `vi.mock` do Prisma nem `vi.spyOn(api)`; status, corpo e efeito
no banco verificados; cada teste cria o próprio cenário (`resetDb()` no `beforeEach`);
`testDatabase.ts` não alterado (banco `teste_software_test_db`); handlers do MSW no formato do
contrato; corpo do `POST` verificado com `await request.json()`; `git status` sem alterações em `src/`.

## 4. Resultados

- Testes criados: 13 (backend 10, frontend 3) | aprovados: 8 | reprovados: 5 (marcados com `it.fails`)
  - backend (com o teste de referência `users.int.test.ts`): 8 aprovados, 4 `it.fails`
  - frontend (com o teste de referência `Users.load.int.test.tsx`): 3 aprovados, 1 `it.fails`
- Resultado da sabotagem manual: 4 de 4 detectadas (a 3ª somente após incluir o caso 10)

| Sabotagem | Arquivo | Regra | Testes que falharam |
|-----------|---------|-------|---------------------|
| Remover a checagem `canDeleteCategory` | `categoryController.ts` | API03 | `responde 400 ao excluir uma categoria com 1 tarefa e mantém categoria e tarefa no banco` |
| Trocar o status `409` por `400` | `userController.ts` | API01 | `responde 409 ao repetir um email já cadastrado` (teste de referência) |
| Remover `include: { tasks: ... }` de `getUsers` | `userController.ts` | API02 | Nenhum na 1ª execução. Após incluir o caso 10: `responde 200 e cada usuário traz a lista tasks (vazia quando não houver tarefas)` |
| Remover `fetchUsers()` após salvar | `Users.tsx` | RF08 | `envia Nome e Email no POST, fecha o formulário e exibe o novo usuário na lista recarregada` |

As sabotagens foram aplicadas uma por vez em uma cópia do projeto fora do repositório, de modo
que `src/` não foi alterado.

## 5. Defeitos encontrados (divergências entre especificação e código)

| Regra | Comportamento especificado | Comportamento observado | Teste que evidencia |
|-------|----------------------------|-------------------------|---------------------|
| API03 | `DELETE /api/categories/inexistente` responde `404` | Responde `500` | `responde 404 ao excluir uma categoria inexistente` (`it.fails`) |
| API04 / RN03 | `POST` com `"Trabalho"` quando existe `" trabalho "` responde `409` e não cria categoria | Responde `201` e cria a categoria | `responde 409 para "Trabalho" quando já existe " trabalho " e não cria outra` (`it.fails`) |
| API05 / RN01 / RN04 | `COMPLETED` → `PENDING` responde `400` e a tarefa permanece `COMPLETED` | Responde `200` e grava `PENDING` | `recusa COMPLETED → PENDING com 400 e mantém a tarefa inalterada no banco` (`it.fails`) |
| API05 | `PUT /api/tasks/inexistente` responde `404` | Responde `500` | `responde 404 ao alterar uma tarefa inexistente` (`it.fails`) |
| RF09 | Com `409`, a mensagem "Email já cadastrado" é exibida | A mensagem não é exibida (o componente mostra uma mensagem genérica de erro ao salvar) | `exibe a mensagem "Email já cadastrado" quando a API responde 409` (`it.fails`) |

---

# Aula 13 — Testes E2E

**Ferramenta de IA utilizada:** Claude Code (prompt direto, sem os agentes do Playwright)
**Jornadas testadas:** obrigatórias J03, J04, J05 e J06; complementares J07 e J08 (`frontend/tests/e2e/`)

## 1. Tabela de casos (elaborada antes de usar a IA)

| # | Jornada | Preparação (API) | Passos do usuário | Resultado visível | Após recarregar |
|---|---------|------------------|-------------------|-------------------|-----------------|
| 1 | J03 | Usuário com nome e email únicos | Clicar em "Editar" na linha, alterar Nome, clicar em "Atualizar" | Linha exibe o novo nome; nome anterior não aparece | Novo nome aparece; nome anterior não aparece |
| 2 | J04 | Usuário com email único | Clicar em "Excluir" na linha e confirmar | Linha removida da lista | Usuário não aparece |
| 3 | J04 | Usuário com email único | Clicar em "Excluir" na linha e cancelar | Linha permanece | Usuário aparece |
| 4 | J05 | — (registrar para limpeza a categoria criada pela tela) | "Adicionar Categoria", preencher Nome e Descrição, "Criar" | Formulário fechado; categoria na lista com a descrição | Categoria aparece |
| 5 | J05 | Categoria com nome único | "Editar" na linha, alterar Nome, "Atualizar" | Novo nome na lista; nome anterior não aparece | Novo nome aparece; nome anterior não aparece |
| 6 | J05 | Categoria com nome único | "Excluir" na linha e confirmar | Linha removida | Categoria não aparece |
| 7 | J05 | Categoria com nome único | "Excluir" na linha e cancelar | Linha permanece | Categoria aparece |
| 8 | J06 | Usuário, categoria e 1 tarefa nessa categoria | "Excluir" na linha da categoria e confirmar | Mensagem de erro; categoria permanece | Categoria aparece |
| 9 | J07 | Usuário com email único | "Adicionar Usuário", preencher Nome e o mesmo Email, "Criar" | Mensagem "Email já cadastrado" | — |
| 10 | J08 | Usuário, categoria e tarefa com status `COMPLETED` | "Editar" na linha da tarefa, Status = "Pendente", "Atualizar" | Alteração recusada | Linha da tarefa exibe `COMPLETED` |

## 2. Prompt utilizado

```
Contexto: jornadas J03, J04, J05, J06, J07 e J08 de docs/especificacao.md, telas /users,
/categories e /tasks. A aplicação está em execução (docker compose).
Tarefa: escreva os testes E2E em frontend/tests/e2e/UsersEdit.e2e.spec.ts (J03),
UsersDelete.e2e.spec.ts (J04), Categories.e2e.spec.ts (J05 e J06),
UsersDuplicateEmail.e2e.spec.ts (J07) e Tasks.e2e.spec.ts (J08).
Casos obrigatórios (definidos por mim): a tabela da seção 1 (Aula 13), com preparação,
passos do usuário, resultado visível e após recarregar.
Restrições: siga o AGENTS.md (seção Testes E2E). Use a fixture dados, getByRole/getByLabel
e page.once('dialog'). Sem waitForTimeout. Não altere src/ nem a configuração.
Um teste que segue a jornada e falha não pode ser alterado para passar: registre o
defeito e marque com test.fail().
Saída: execute npm run test:e2e e relacione cada teste a uma linha da tabela.
```

## 3. Revisão do teste gerado

| Problema encontrado no teste gerado | Ajuste solicitado ou realizado |
|-------------------------------------|--------------------------------|
| J08: `getByLabel('Status:')` não encontra o campo (o `<label>` da tela de Tarefas não está associado ao `<select>`), e o teste parava por timeout antes de chegar à jornada. | Localizador corrigido (ajuste de localizador, como o healer pode fazer): `getByRole('combobox').filter({ has: getByRole('option', { name: 'Concluída' }) })`. Asserção e valor esperado mantidos. Depois disso o teste falhou pelo motivo da jornada: após recarregar a tarefa aparece `PENDING` (defeito). |
| J05 (cadastro e edição): `getByLabel('Nome:')` não encontra o campo, porque os rótulos da tela de Categorias não estão associados aos campos. Não há localizador por papel ou rótulo que distinga Nome de Descrição (ambos `textbox` sem nome acessível), e CSS/posição não são permitidos. | Divergência com o RNF01: registrada como defeito e testes marcados com `test.fail()`. |
| Com `test.fail()`, os testes de J05 ainda eram reportados como falha, porque o Playwright não considera timeout (30 s no `fill`) uma falha esperada. | Incluída antes do `fill` a asserção com espera automática `await expect(page.getByLabel('Nome:')).toBeVisible()` (verifica o RNF01). A falha passou a ser uma asserção (5 s). |
| J06 preparava o email com `Date.now()` escrito à mão. | Trocado por `emailUnico('j06')` da fixture. |
| Teste de referência J02 (`Users.e2e.spec.ts`, não alterado): chama `dados.registrarUsuarioPorEmail(email)` logo após clicar em "Criar", sem aguardar a gravação. Quando a busca pela API ocorre antes do `POST` terminar, o usuário não é registrado para limpeza e permanece no banco da aplicação (condição de corrida). Após as execuções desta atividade, 5 usuários `j02.…@teste.com` ficaram no banco. O teste J05 (cadastro) usa o mesmo padrão com `registrarCategoriaPorNome`, mas falha antes de criar a categoria (RNF01). | Os 5 usuários foram excluídos pela API. O teste de referência foi mantido sem alteração; a correção seria registrar o dado só depois da asserção de que ele aparece na lista. |

Sinais de alerta verificados: sem `waitForTimeout`; sem seletores CSS/`nth`; nenhum teste depende do
seed, da quantidade de registros ou de dados de outro teste (valores com `unico()`/`emailUnico()`);
categoria criada pela tela registrada com `registrarCategoriaPorNome`; sem `{ force: true }`,
`timeout` ou `retries` alterados; `playwright.config.ts` e `src/` não alterados; nenhum valor
esperado alterado.

## 4. Resultados

- Testes criados: 10 | aprovados: 6 | reprovados: 4 (marcados com `test.fail()`: J05 cadastro, J05 edição, J07 e J08)
  - suíte completa (com J01 e J02 de referência): 14 testes, todos com o resultado esperado
- Estabilidade (`npx playwright test --repeat-each=5`): 70 de 70 execuções com o resultado esperado; nenhum teste intermitente
- Resultado da sabotagem controlada: 4 de 4 detectadas

| Sabotagem | Jornada | Testes que falharam |
|-----------|---------|---------------------|
| Remover `fetchUsers()` após salvar (`Users.tsx`) | J02, J03 | `J02 — cria um usuário pela tela e ele continua na lista após recarregar`; `J03 — altera o nome pela tela e o novo nome continua na lista após recarregar` |
| Trocar o texto do link "Categorias" (`App.tsx`) | J01 | `J01 — leva do Dashboard à tela de Categorias` |
| Ignorar o `window.confirm` na exclusão (`Users.tsx`) | J04 (caso 2) | `J04 — mantém o usuário ao cancelar a confirmação, inclusive após recarregar` |
| Remover a checagem `canDeleteCategory` (backend) | J06 | `J06 — exibe erro ao excluir uma categoria com tarefas e ela permanece após recarregar` |

As sabotagens foram aplicadas uma por vez em cópias do frontend e do backend fora do repositório,
executadas em outras portas (`E2E_BASE_URL` e `E2E_API_URL`), de modo que `src/` não foi alterado.
Antes das sabotagens, as cópias sem alteração produziram o mesmo resultado da aplicação no Docker.

## 5. Defeitos encontrados (divergências entre especificação e código)

| Regra | Comportamento especificado | Comportamento observado | Teste que evidencia |
|-------|----------------------------|-------------------------|---------------------|
| RNF01 / J05 | Na tela de Categorias, os campos Nome e Descrição são localizáveis pelo rótulo | `getByLabel('Nome:')` não encontra o campo; não é possível concluir o cadastro e a edição de categoria seguindo a jornada | `J05 — cria uma categoria pela tela...` e `J05 — altera o nome pela tela...` (`test.fail()`) |
| RNF01 | Na tela de Tarefas, os campos são localizáveis pelo rótulo | `getByLabel('Status:')` não encontra o campo | Observado na revisão do teste de J08 |
| RF09 / API01 / J07 | Mensagem "Email já cadastrado" ao cadastrar email existente | A mensagem não é exibida | `J07 — exibe "Email já cadastrado" ao cadastrar um usuário com email existente` (`test.fail()`) |
| RN01 / API05 / J08 | Alteração de `COMPLETED` para Pendente é recusada; após recarregar, `COMPLETED` | A alteração é aceita; após recarregar a tarefa aparece como `PENDING` | `J08 — recusa alterar uma tarefa Concluída para Pendente e mantém COMPLETED após recarregar` (`test.fail()`) |
