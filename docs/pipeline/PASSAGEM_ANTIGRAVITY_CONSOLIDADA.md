# Passagem de tarefa: Consolidação da frente Antigravity na raiz (`feat/interface-nucleo-web`)

## Identificação

- De / para: Antigravity → Codex e Igor
- Repositório e pasta: `del-wolf/Projeto-Gral.ia` (raiz do repositório, após promoção da PR #2 / `v0.2.0-dev.1`)
- Base de origem e commit: `origin/main` (`29a8687`, inclui PR #2, PR #6 e PR #8 / Decisão D22)
- Branch desta entrega: `feat/interface-nucleo-web` (consolidando `feat/notas-front`, `feat/frequencia-reservas-front` e `feat/acessibilidade-polimento-front` sobre a nova estrutura na raiz)
- Tarefas e contrato: Issues `#3` (GRF-07), `#4` (GRF-08) e `#5` (GRF-11) · contrato executável [`app/src/domain/types.ts`](../../app/src/domain/types.ts) (mantido integralmente sem quebras)
- Modo e versão de fixture: `demo` validado no navegador (build `supabase` compilada e auditada com 0 marcadores demo); fixture `1.0`

## Resultado entregue

1. **Boletim e Diário do Professor — [`app/src/components/Academic.tsx`](../../app/src/components/Academic.tsx) (GRF-07 / GRF-08 / GRF-12):**
   - **Compatibilidade integral com os testes integrados da PR #7 (`cypress/e2e/supabase.cy.ts`):** adicionada a coluna dedicada **Situação** (`Sem lançamento`, `Zero lançado`, `Lançada`) antes de **Nota**, mantendo a última célula `<td>` da tabela de notas e da tabela de frequência com a `.status-pill` AAA contendo exatamente `Pendente`, `0,00`, `8,75`, `P · Presente` ou `F · Falta`.
   - **Confirmação real e preservação do formulário:** validação de notas com `grade()` de [`app/src/domain/rules.ts`](../../app/src/domain/rules.ts) antes do envio; erro inline acessível (`.form-error`, `role="alert"`, `aria-invalid`, `aria-describedby`, devolução de foco) preservando seleções e valores digitados; limpeza e sucesso (`role="status"`) apenas após `repo.save(...)` e releitura confirmada (`onChange()`).
   - **Dicas contextuais e regiões acessíveis:** indicação da situação atual ao selecionar aluno + avaliação ou aluno + aula, ganchos estáveis `data-testid` por avaliação e aula e wrappers `.table-wrap` navegáveis por teclado (`tabIndex={0}`, `role="region"`, `aria-labelledby`).

2. **Reservas de Salas e Laboratórios — [`app/src/components/Rooms.tsx`](../../app/src/components/Rooms.tsx) (GRF-11 / GRF-12):**
   - Conversão segura `America/Sao_Paulo` → UTC (com preferência a `Temporal.ZonedDateTime` nativo e fallback validado sem dependências/CDNs externas), exibição com `<time dateTime="...">` em `America/Sao_Paulo`.
   - Validação prévia (`fim > inicio`, data/hora reais e motivo não vazio), erro inline acessível preservando campos em horário inválido, conflito (`RESERVATION_CONFLICT`) ou falha de persistência.
   - Cancelamento individualizado (`cancelingId`, botão `Cancelando…`), pills AAA (`Ocupado` / `Cancelada`), marcação `Minha reserva` apenas para o docente proprietário e ocultação de `motivo` e ações de reserva/cancelamento para `aluno`.

3. **Sessão uniforme e módulos de apoio — [`app/src/App.tsx`](../../app/src/App.tsx), [`app/src/components/Enrollments.tsx`](../../app/src/components/Enrollments.tsx) e [`app/src/components/Admin.tsx`](../../app/src/components/Admin.tsx):**
   - Preservados os textos institucionais atualizados pela PR #2 (`Sistema acadêmico`, `Áreas do Gral.ia`, rodapé contextual).
   - Tratamento centralizado de `SESSION_INVALID` em `App.tsx` propagado para todos os módulos (`Academic`, `Rooms`, `Enrollments`, `Admin`), limpando imediatamente perfil e dados protegidos sem afetar a preservação de formulários em outros erros.
   - `Enrollments.tsx` e `Admin.tsx` reformatados com `aria-busy`, alertas inline `.form-error`, aviso explícito para aluno inativo, `aria-pressed` nas abas de cadastro e pills AAA, preservando integralmente `CT-GR-001` e `CT-GR-002`.

4. **Temas, contraste e alto contraste do sistema — [`app/src/styles.css`](../../app/src/styles.css) (GRF-14):**
   - Tokens/classes `.status-pill` (pendente tracejada, zero lançado, lançada, presente, falta), `.form-error`, `.field-hint`, foco visível em `.table-wrap:focus-visible`, `overflow-wrap: anywhere` para `320px` e `@media (forced-colors: active)`.
   - Todos os 12 novos pares de cor atingem contraste WCAG AAA (`7,69:1` a `11,56:1`) nos temas claro e escuro.

5. **Cobertura E2E da interface — [`cypress/e2e/demo.cy.ts`](../../cypress/e2e/demo.cy.ts) e [`cypress/e2e/keyboard.cy.ts`](../../cypress/e2e/keyboard.cy.ts):**
   - Preservados `CT-GR-001` e `CT-GR-002`.
   - Adicionada cobertura para erro/preservação em notas, frequência, reservas e cadastros, compatibilidade exata de texto da última célula (`have.text`) alinhada à PR #7, privacidade de reservas, reflow `320px` multi-tela, teclado docente/salas e auditoria `axe` WCAG 2.2 AA em 100% das rotas nos temas claro e escuro.

## Contrato e compatibilidade

- Entradas/saídas mantidas ou alteradas: **nenhuma alteração** em `app/src/domain/`, `app/src/data/`, `supabase/`, `fixtures/`, `cypress/e2e/supabase.cy.ts`, `package.json` ou `package-lock.json`.
- Compatibilidade com **PR #7 (`integracao/nota-supabase`)**: verificada estaticamente e espelhada em `demo.cy.ts` (`cy.contains('tr', ...).find('td').last()` retorna texto exato `'Pendente'`, `'0,00'`, `'8,75'`, `'P · Presente'` e `'F · Falta'`).
- Migração nova e estado de aplicação: nenhuma.
- Arquivos de publicação (`demonstracao/`): não modificados nesta branch; recompilar via `npm run build:pages` somente quando Igor decidir publicar uma nova versão (`docs/VERSIONAMENTO.md`).

## Validação observada

| Comando/caso | Commit e ambiente | Resultado | Evidência |
| --- | --- | --- | --- |
| `npm run verificar:versao` | `feat/interface-nucleo-web` · Linux VM (Node v22.23.5, npm 12.2.2) | Aprovado (`0.2.0-dev.1`) | Raiz do repositório |
| `npm run typecheck` e `npm run lint` | `feat/interface-nucleo-web` · Linux VM | Aprovado (saída 0) | Raiz do repositório |
| `npm run test:unit` | `feat/interface-nucleo-web` · Vitest 5.1.0 | Aprovado (36/36) | `rules.test.ts` (22) + `supabase.test.ts` (14) |
| `npm run build:demo` e `npm run build:supabase` | `feat/interface-nucleo-web` · Vite 8.3.8 | Aprovado (saída 0) | Auditoria de `dist/supabase/assets/*.js`: 0 marcadores proibidos |
| `npm run test:e2e:demo` | `feat/interface-nucleo-web` · Cypress 15.21.2 Electron (`demo`) | Aprovado (20/20: `demo.cy.ts` 18/18 + `keyboard.cy.ts` 2/2) | CT-GR-001, CT-GR-002, P3/P4/P5 com `have.text` compatível com PR #7, cadastros/aluno inativo, reflow 320px multi-tela, teclado e `axe` em 100% das rotas (claro e escuro) |
| `npm run test:db` / `npm run test:e2e:supabase` | Stack Supabase local / CI integrado (PR #7) | Não executado nesta frente | Coberto pelo workflow `.github/workflows/integracao.yml` da PR #7 + frente Codex para Issue #5 |
| Leitor de tela manual (NVDA/TalkBack) e zoom físico 200% | Navegador/dispositivo real | Não executado | Roteiro em `docs/VALIDACAO.md` |

## Continuidade

- Próxima ação concreta:
  1. **Igor:** revisar a branch local `feat/interface-nucleo-web` (já alinhada sobre `origin/main` @ `29a8687` e compatível com a PR #7), decidir o push/abertura de PR e a ordem de merge com a PR #7.
  2. **Codex:** após o merge da PR #7 (notas e frequência integradas), avançar na Issue `#5` (corrida real de reservas com duas sessões no modo integrado).
- Pré-requisitos: nenhum bloqueio de contrato ou conflito estrutural com `origin/main` ou PR #7.
- Autoria de edição anterior encerrada: **sim**.
