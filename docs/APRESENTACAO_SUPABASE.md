# Banco da apresentação

O projeto autorizado é `gralia-apresentacao` (`lpcmbussswibfgomxzgm`, `sa-east-1`). Use apenas os dados sintéticos da fixture acadêmica 1.0. O histórico remoto registra as migrações `20261116053503_gralia_core` e `20261207085110_serializar_reservas_por_sala`.

## Autenticação e seed

Na configuração de Auth do projeto, desabilite o cadastro público e o acesso anônimo. Configure `GRALIA_APRESENTACAO_SECRET_KEY` no ambiente privado. Para a apresentação publicada, aponte `GRALIA_APRESENTACAO_ARQUIVO_SENHAS` para um JSON privado com uma senha aleatória distinta de pelo menos 16 caracteres por alias (`ADMIN-QA`, `PROF-A`, `PROF-B`, `ALUNO-A` e `ALUNO-B`). Guarde esse arquivo fora do repositório, com leitura restrita ao proprietário. O procedimento anterior com `GRALIA_APRESENTACAO_SENHA` continua disponível para ambientes de teste com uma senha compartilhada.

Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` em `.env.supabase.local` na raiz, usando apenas a URL e a chave publicável desse projeto. Execute na raiz:

```sh
node --env-file=.env.supabase.local scripts/seed-apresentacao.mjs
```

O script exige o destino exato e verifica o estado de Auth antes da primeira escrita. Cria as contas ausentes da fixture, resolve os UUIDs do Auth, insere linhas acadêmicas em ordem de dependência e confere os vínculos existentes. Preserva os dados e senhas já cadastrados. Em caso de falha parcial, corrija a causa e rode de novo. O procedimento também cria a reserva-base pela RPC com sessão docente, caso ainda não exista.

Use `--verificar` para exercitar sessões distintas de administrador, dois professores e dois alunos. Na primeira execução com a avaliação A3-PWEB pendente, o ensaio verifica a recusa ao outro docente e lança zero. O zero fica registrado para releitura e o script preserva uma nota que já exista. O ensaio também verifica o isolamento da nota e a projeção de disponibilidade. A suíte Cypress integrada local tem seu próprio procedimento de reset descartável.

## Build e artefato

```sh
npm run build:supabase
```

`dist/supabase` contém os ativos estáticos. A configuração [wrangler.apresentacao.jsonc](../wrangler.apresentacao.jsonc) aponta para esse diretório e habilita o fallback de SPA. Use esse arquivo de configuração na etapa de publicação autorizada. [Cloudflare Workers Static Assets para SPA](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)

## Ambiente publicado

O portal de apresentação está em [gralia.com.br](https://gralia.com.br/). A publicação de 7 de dezembro de 2026 usa Cloudflare Workers Static Assets com o Worker `gralia-apresentacao` e o Supabase de apresentação. A versão ativa no painel da Cloudflare é `afba6bf4`. O frontend foi compilado a partir de `2a7d1a4`.

Dois testes Cypress passaram no domínio público usando contas sintéticas com sessões independentes. O professor entrou, abriu a oferta OF-PWEB-3A, visualizou o formulário de reserva e saiu. O aluno entrou, abriu a mesma oferta, consultou a tela de salas e saiu. O teste conferiu que apenas o professor recebe o formulário de reserva. O cadastro público permanece desativado.
