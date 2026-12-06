# Passagem de tarefa: Consolidação da frente Antigravity na raiz (`feat/interface-nucleo-web`)

## Identificação

- De / para: Antigravity → Codex e Igor
- Repositório e pasta: `del-wolf/Projeto-Gral.ia` (raiz do repositório, após promoção da PR #2 / `v0.2.0-dev.1`)
- Base de origem e commit: `origin/main` (`29a8687`, inclui PR #2, PR #6 e PR #8 / Decisão D22)
- Branch e PR desta entrega: `feat/interface-nucleo-web` · PR `#9` (`https://github.com/del-wolf/Projeto-Gral.ia/pull/9`) · commits de código `1068bb7` (consolidação inicial) e `161806f` (endurecimento pós-revisão e reconstrução de `demonstracao/`)
- Tarefas e contrato: Issues `#3` (GRF-07), `#4` (GRF-08) e `#5` (GRF-11) · contrato executável [`app/src/domain/types.ts`](../../app/src/domain/types.ts) (mantido integralmente sem quebras)
- Modo e versão de fixture: `demo` validado no navegador (build `supabase` compilada e auditada com 0 marcadores demo); fixture `1.0`

## Resultado entregue

1. **Boletim e Diário do Professor — [`app/src/components/Academic.tsx`](../../app/src/components/Academic.tsx) (GRF-07 / GRF-08 / GRF-12):**
   - **Compatibilidade integral com os testes integrados da PR #7 (`cypress/e2e/supabase.cy.ts`):** adicionada a coluna dedicada **Situação** (`Sem lançamento`, `Zero lançado`, `Lançada`) antes de **Nota**, mantendo a última célula `<td>` da tabela de notas e da tabela de frequência com a `.status-pill` AAA contendo exatamente `Pendente`, `0,00`, `8,75`, `P · Presente` ou `F · Falta`.
   - **Confirmação real e preservação do formulário:** validação de notas com `grade()` de [`app/src/domain/rules.ts`](../../app/src/domain/rules.ts) antes do envio; erro inline acessível (`.form-error`, `role="alert"`, `aria-invalid`, `aria-describedby`, devolução de foco) preservando seleções e valores digitados; limpeza imediata do erro e de `aria-invalid` ao editar qualquer campo (`clearError`); reset e sucesso (`role="status"`) apenas após `repo.save(...)` e releitura confirmada (`onChange()`).
   - **Dicas contextuais e regiões acessíveis:** indicação da situação atual ao selecionar aluno + avaliação ou aluno + aula, ganchos estáveis `data-testid` por avaliação e aula e wrappers `.table-wrap` navegáveis por teclado (`tabIndex={0}`, `role="region"`, `aria-labelledby`).

2. **Reservas de Salas e Laboratórios — [`app/src/components/Rooms.tsx`](../../app/src/components/Rooms.tsx) (GRF-11 / GRF-12):**
   - Conversão segura `America/Sao_Paulo` → UTC (com preferência a `Temporal.ZonedDateTime` nativo e fallback validado sem dependências/CDNs externas), exibição com `<time dateTime="...">` em `America/Sao_Paulo`.
   - Validação prévia (`fim > inicio`, data/hora reais e motivo não vazio), erro inline acessível preservando campos em horário inválido, conflito (`RESERVATION_CONFLICT`) ou falha de persistência, com limpeza do erro e de `aria-invalid` ao editar os campos.
   - Cancelamento individualizado (`cancelingId`, botão `Cancelando…`), pills AAA (`Ocupado` / `Cancelada`), marcação `Minha reserva` apenas para o docente proprietário e ocultação de `motivo` e ações de reserva/cancelamento para `aluno` (compatível com a suíte integrada da PR #10).

3. **Sessão uniforme e módulos de apoio — [`app/src/App.tsx`](../../app/src/App.tsx), [`app/src/components/Enrollments.tsx`](../../app/src/components/Enrollments.tsx) e [`app/src/components/Admin.tsx`](../../app/src/components/Admin.tsx):**
   - Preservados os textos institucionais atualizados pela PR #2 (`Sistema acadêmico`, `Áreas do Gral.ia`, rodapé contextual).
   - Tratamento centralizado de `SESSION_INVALID` escopado por época de sessão (`sessionEpochRef`) em `App.tsx`, evitando que rejeições assíncronas antigas derrubem uma sessão mais recente; `refresh()` sempre relança falhas após limpar a sessão, impedindo falsos sucessos nos módulos filhos.
   - `Enrollments.tsx` prioriza `onSessionError` antes do descarte de buscas substituídas (`findStudent`), exibe aviso explícito para aluno inativo e preserva `CT-GR-001` e `CT-GR-002`.
   - `Admin.tsx` bloqueia troca de categoria e edição durante `saving`, protege erros/resets por `formSession` e limpa `formError`/`aria-invalid` ao editar campos.

4. **Temas, contraste e alto contraste do sistema — [`app/src/styles.css`](../../app/src/styles.css) (GRF-14):**
   - Tokens/classes `.status-pill` (pendente tracejada, zero lançado, lançada, presente, falta), `.form-error`, `.field-hint`, foco visível em `.table-wrap:focus-visible`, `overflow-wrap: anywhere` para `320px` e `@media (forced-colors: active)`.
   - Todos os 12 novos pares de cor atingem contraste WCAG AAA (`7,69:1` a `11,56:1`) nos temas claro e escuro; bordas de erro no tema escuro (`[aria-invalid="true"]`, `.form-error` e `.message.error`) usam `#f28492` (`5,99:1` sobre `#17293b`, acima do mínimo `3:1` de WCAG 2.2 1.4.11).

5. **Cobertura E2E da interface — [`cypress/e2e/demo.cy.ts`](../../cypress/e2e/demo.cy.ts) e [`cypress/e2e/keyboard.cy.ts`](../../cypress/e2e/keyboard.cy.ts):**
   - Preservados `CT-GR-001` e `CT-GR-002`.
   - Adicionada cobertura para erro/preservação e limpeza de `aria-invalid` em notas, frequência, reservas e cadastros, compatibilidade exata de texto da última célula (`have.text`) alinhada à PR #7, privacidade de reservas alinhada à PR #10, reflow `320px` multi-tela, teclado docente/salas e auditoria `axe` WCAG 2.2 AA nas 8 rotas auditadas em ambos os temas claro e escuro (`entrada`, `home-admin`, `matriculas`, `cadastros`, `disciplinas-prof`, `salas`, `ajuda` e `boletim-aluno` — 16 auditorias).

## Contrato e compatibilidade

- Entradas/saídas mantidas ou alteradas: **nenhuma alteração** em `app/src/domain/`, `app/src/data/`, `supabase/`, `fixtures/`, `cypress/e2e/supabase.cy.ts`, `package.json` ou `package-lock.json`.
- Compatibilidade com **PR #7 (`integracao/nota-supabase`)**: verificada estaticamente e espelhada em `demo.cy.ts` (`cy.contains('tr', ...).find('td').last()` retorna texto exato `'Pendente'`, `'0,00'`, `'8,75'`, `'P · Presente'` e `'F · Falta'`).
- Compatibilidade com **PR #10 (`codex/grf-11-reservas`)**: verificada contra `cypress/e2e/reservas-supabase.cy.ts` (seletor `form[aria-label="Criar reserva"]`, alerta de conflito, preservação dos 5 campos e ocultação de `motivo`/ações para `ALUNO-A`).
- Migração nova e estado de aplicação: nenhuma.
- Arquivos de publicação (`demonstracao/`): reconstruídos via `npm run build:pages` no commit `161806f` para manter `demonstracao/` sincronizado com `app/src/`, conforme exigido por `.github/workflows/versao.yml` (`git diff --exit-code -- demonstracao/`). A versão do pacote permanece em `0.2.0-dev.1`.

## Validação observada

| Comando/caso | Commit e ambiente | Resultado | Evidência |
| --- | --- | --- | --- |
| `npm run verificar:versao` | `161806f` (`feat/interface-nucleo-web`) · Linux VM (Node v22.23.5, npm 12.2.2) | Aprovado (`0.2.0-dev.1`) | Raiz do repositório |
| `npm run typecheck` e `npm run lint` | `161806f` (`feat/interface-nucleo-web`) · Linux VM | Aprovado (saída 0) | Raiz do repositório |
| `npm run test:unit` | `161806f` (`feat/interface-nucleo-web`) · Vitest 5.1.0 | Aprovado (36/36) | `rules.test.ts` (22) + `supabase.test.ts` (14) |
| `npm run build:demo`, `npm run build:supabase` e `npm run build:pages` | `161806f` (`feat/interface-nucleo-web`) · Vite 8.3.8 | Aprovado (saída 0) | Auditoria de `dist/supabase/assets/*.js`: 0 marcadores proibidos; `demonstracao/` sincronizado |
| `npm run test:e2e:demo` | `161806f` (`feat/interface-nucleo-web`) · Cypress 15.21.2 Electron (`demo`) | Aprovado (20/20: `demo.cy.ts` 18/18 + `keyboard.cy.ts` 2/2) | CT-GR-001, CT-GR-002, P3/P4/P5 com `have.text` compatível com PR #7 e reservas compatíveis com PR #10, cadastros/aluno inativo, reflow 320px multi-tela, teclado e `axe` nas 8 rotas auditadas em claro e escuro |
| `npm run test:db` / `npm run test:e2e:supabase` | Stack Supabase local descartável (Docker + Auth/Data API) | **Não executado** nesta branch | Motivo: esta frente altera apenas interface/demo sob responsabilidade do Antigravity, o ambiente desta VM não possui stack Supabase local descartável provisionada e o workflow `Verificar e registrar versão` não executa `test:db` nem `test:e2e:supabase`. Resultados isolados das PRs `#7` e `#10` não comprovam a revisão combinada: é obrigatório executar a validação integrada (Auth, Data API e RLS com `ADMIN-QA`, `PROF-A`, `PROF-B`, `ALUNO-A` e `ALUNO-B`) sobre a revisão combinada frontend + backend antes de concluir a integração. |
| Leitor de tela manual (NVDA/TalkBack) e zoom físico 200% | Navegador/dispositivo real | **Não executado** | Motivo: exige leitor de tela/zoom físico fora do ambiente headless; seguir o roteiro em `docs/VALIDACAO.md`. |

## Continuidade

- Próxima ação concreta:
  1. **Igor:** revisar a PR `#9` (`feat/interface-nucleo-web`), confirmar o verde dos checks e decidir a ordem de merge com a PR `#7` (notas/frequência) e a PR `#10` (reservas integradas).
  2. **Validação combinada obrigatória (pós-merge de frontend + backend):** executar `npm run test:db` e `npm run test:e2e:supabase` (ou o workflow `.github/workflows/integracao.yml`) sobre a revisão combinada contendo as alterações de interface da PR `#9` e os testes integrados das PRs `#7`/`#10`, comprovando os fluxos de Auth e Data API com as sessões reais dos perfis envolvidos (`PROF-A`, `PROF-B`, `ALUNO-A`, `ALUNO-B` e `ADMIN-QA`) antes de declarar a integração concluída.
  3. **Codex:** finalizar a PR `#10` (`codex/grf-11-reservas`), já verificada estaticamente como compatível com `Rooms.tsx`.
- Pré-requisitos: nenhum bloqueio de contrato ou conflito estrutural com `origin/main`, PR `#7` ou PR `#10`.
- Autoria de edição anterior encerrada: **sim**.
