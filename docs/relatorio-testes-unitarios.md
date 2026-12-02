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
