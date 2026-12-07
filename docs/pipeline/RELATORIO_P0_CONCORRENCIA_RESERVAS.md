# Relatório de conclusão — P0 de concorrência de reservas

- **Status:** concluído e registrado em commit local após aprovação de Igor.
- **Requisito:** GRF-11 e decisão D10.
- **Branch:** `agentes/codex-final`
- **Base:** `0502cb94729740b17fbba0047adc9bf47c2a8439`
- **Commit da correção:** `1d0df76bc84a787848fcd0b3997e3ce5878ce2b3`

## Causa e correção

Duas transações que inseriam reservas sobrepostas da mesma sala podiam chegar à verificação da constraint GiST com gravações ainda abertas. Quando cada transação aguardava a outra, o PostgreSQL encerrava uma delas com `40P01` (deadlock), em vez de retornar o conflito de exclusão `23P01`.

A migração, criada pela CLI local do Supabase, atualiza `private.validar_reserva`. O gatilho `BEFORE INSERT` adquire um `pg_advisory_xact_lock` derivado do ID da sala antes da gravação no GiST. A RPC `public.reservar_sala` e o `INSERT` direto passam por esse gatilho. Depois da espera, o banco revalida se o início ainda está no futuro e se a sala está ativa. O lock é liberado no commit ou rollback. A constraint GiST continua a impedir sobreposições em reservas ativas, com intervalos semiabertos que admitem horários adjacentes. [Migração](../../supabase/migrations/20261207085110_serializar_reservas_por_sala.sql)

O cancelamento retira o intervalo do conjunto de reservas ativas e conserva o histórico. O `UPDATE` pode já deter o bloqueio da linha quando o gatilho é executado. Por isso, esse caminho dispensa o lock consultivo e evita introduzir a ordem inversa de aquisição. Permanecem o `SECURITY INVOKER`, o `search_path` vazio, os grants por coluna e as políticas RLS. O adaptador Supabase já converte `23P01` em `RESERVATION_CONFLICT`. [Adaptador](../../app/src/data/supabase.ts)

## Validação observada

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| `npm run test:db`, primeira rodada | 49/49 casos aprovados | [Resultado](../evidencias/db-2026-12-07T08-52-24-800Z/resultado.json) · [Ambiente](../evidencias/db-2026-12-07T08-52-24-800Z/ambiente.json) |
| `npm run test:db`, segunda rodada em outro contêiner | 49/49 casos aprovados | [Resultado](../evidencias/db-2026-12-07T08-53-39-416Z/resultado.json) · [Ambiente](../evidencias/db-2026-12-07T08-53-39-416Z/ambiente.json) |
| `npm run verify` | Typecheck, lint, Vitest 36/36, builds demo e Supabase e inspeção do bundle integrado aprovados | [Resultado](../evidencias/2026-12-07T08-52-15-725Z-checks/resultado.json) |

Em cada rodada SQL, tanto a corrida por RPC quanto a corrida por `INSERT` direto confirmaram uma operação, retornaram `23P01` à outra e deixaram exatamente uma reserva ativa. O executor registra o SQLSTATE e o diagnóstico de cada sessão, preserva os 44 casos existentes e acrescenta cinco. A cobertura confirma adjacência, salas independentes, liberação do lock após rollback, cancelamento, privacidade e RLS. O início vencido durante a espera foi rejeitado com `23514`. [Executor SQL](../../supabase/tests/run.mjs)

A tentativa inicial foi bloqueada pela permissão do socket Docker. As duas rodadas válidas executaram em PostgreSQL descartável, com identidades simuladas para RLS. Cypress Demo, Cypress Supabase, GoTrue e API HTTP ficaram fora desta rodada. [Registro do bloqueio](../evidencias/db-2026-12-07T08-52-11-200Z/resultado.json)

## Riscos residuais e continuidade

Transações longas podem atrasar outras reservas da mesma sala. Transações SQL personalizadas que operem em várias salas podem entrar em deadlock ao adquirir locks em ordem inversa. O commit permanece local. A validação do candidato integrado com Auth e API, o merge e a publicação seguem sob decisão de Igor.
