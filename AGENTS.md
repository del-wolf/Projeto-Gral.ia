# Gral.ia — instruções de desenvolvimento para Codex e Antigravity

O Gral.ia é o sistema acadêmico do Projeto Integrador de Igor Felipe Wolff no CEDUP Renato Ramos da Silva, em Lages. Igor é o autor, supervisor técnico e decisor de integração. Até a apresentação, os agentes implementam integralmente as tarefas; Igor não precisa escrever código (D24). Usem português brasileiro na interface, na documentação e nas passagens de tarefa.

## Ao iniciar uma tarefa

1. No Codex e no Antigravity, abram o mesmo repositório. Na versão web, selecionem a branch da tarefa e confiram o último commit. No VS Code ou terminal, usem `git status --short --branch` e `git rev-parse --short HEAD`. Preservem o trabalho que já estiver em andamento.
2. A branch principal é `main`. A raiz do repositório contém o [package.json](package.json), o frontend em `app/`, o backend em `supabase/` e a documentação em `docs/`. Executem os comandos npm a partir dessa raiz. O coletor de pesquisa está em `pesquisa/`.
3. Consultem primeiro o [cânone consolidado](docs/ESCOPO.md). Em conflito, a decisão expressa do autor prevalece; a especificação GRF v4 é a referência funcional e os RFs antigos são históricos. Consultem as [decisões técnicas](docs/DECISOES.md) e, quando houver um requisito `GRF`, localizem-no na [especificação funcional](docs/ESPECIFICACAO_GRALIA_v4.md). Reaproveitem o código que atende ao requisito. Uma regra dos dados de exemplo só vira política institucional quando confirmada pelo CEDUP.

## Escopo da entrega

| Módulo obrigatório | O que a pessoa deve conseguir fazer |
| --- | --- |
| **Professor** | Acessar as próprias ofertas de disciplina, publicar materiais e registrar avaliações, notas e frequência dos alunos vinculados. |
| **Aluno** | Consultar suas disciplinas, materiais, notas, frequência e agenda. Reconhecer uma nota zero, uma falta e um lançamento pendente. |
| **Reserva de Salas e Laboratórios** | O aluno consulta disponibilidade. O professor cria reservas e cancela as próprias. Os detalhes do solicitante ficam restritos aos perfis autorizados. |

Turmas, ofertas, cadastros e matrículas dão suporte aos três módulos. O administrador técnico configura vínculos. O acesso a notas e frequência cabe aos perfis pedagógicos autorizados. Secretaria fica para uma etapa futura. Biblioteca é opcional. A adaptação Android com Capacitor vem após a validação do núcleo web.

## Infraestrutura e publicação

**Domínio oficial adquirido:** `gralia.com.br`. Hospedagem principal: **Cloudflare Workers Static Assets** (frontend estático React/Vite), com Cloudflare DNS, CDN e HTTPS. **Vercel** é hospedagem secundária; **GitHub Pages** permanece contingência da demo sintética. Backend: Supabase Auth/Data API + PostgreSQL/RLS; região São Paulo (`sa-east-1`) preferencial, a confirmar na instância. GitHub Actions é a estratégia de CI/CD. O frontend deve permanecer portável, sem backend próprio obrigatório. Seleção de provedor não equivale a implantação: DNS, certificados, builds, isolamento de ambientes, configuração de Auth, rollback e contingência precisam ser configurados e testados; nenhum failover automático é presumido. Não utilizar dados reais antes dos controles de segurança e aprovação institucional.

Codex e Antigravity devem manter os builds demo e integrado separados. Não modificar DNS, credenciais, ambiente remoto, workflows de publicação ou recursos pagos sem tarefa e autorização específicas. Manter o endereço de contingência, testar rollback e registrar evidências por provedor/ambiente. A escolha não autoriza deploy.

## Identidade visual (D23)

**D23 — Identidade visual oficial.** Símbolo A — Gralha, aprovado pelo autor, com geometria original da proposta v0.2 preservada. Slogan oficial: **Conhecimento que cria raízes.** O Gral.ia Brand System v1.0 é a referência vigente, com wordmark, mascote B+C, paleta e tipografia Manrope/Inter preservados. A assinatura publicitária secundária “Seu aprendizado. Mais perto.” continua candidata. Não redesenhar ou substituir a marca sem autorização expressa. A aprovação não comprova implantação, registro no INPI, conformidade integral de acessibilidade ou validação de impressão. As propostas anteriores são históricas.

Consultar [ativos e instruções oficiais](docs/brand/README.md); usar os SVGs canônicos sem alterar sua geometria. Validar favicon, marca, contraste e builds demo/integrado antes de publicar.

## Responsabilidades

| Quem | Onde trabalha e o que entrega |
| --- | --- |
| **Codex** | Lidera domínio, autenticação, persistência e banco. Mantém `Repository` em `app/src/domain/types.ts`, as regras em `app/src/domain/rules.ts`, os adaptadores em `app/src/data/` e as migrações e testes em `supabase/`. Informa ao frontend as entradas, o retorno, as permissões e os erros de cada operação. |
| **Antigravity** | Lidera a interface React e TypeScript em `app/src/App.tsx`, `app/src/components/` e `app/src/styles.css`. Consome `Repository`. Implementa os estados de carregamento, vazio, erro e sucesso. Se a tela precisar de outro campo ou comportamento, combina a mudança de contrato com o Codex. |
| **Igor** | Define prioridades, aprova comportamento, supervisiona e valida entregas. Não reservar código obrigatório ao autor nesta fase. Expliquem decisões, resultados, riscos e limitações em linguagem útil à defesa acadêmica. |

Para uma tarefa entre as duas frentes, registrem o comportamento esperado, os arquivos de cada responsável e como comprovar a persistência. Usem o [cartão da tarefa](docs/pipeline/TAREFA_MODELO.md) e o [modelo de contrato](docs/pipeline/CONTRATO_MODELO.md). No mesmo checkout, editem em turnos. Em paralelo, usem branches em worktrees distintas. Coordenem migrações e testes que escrevem na mesma instância de banco.

## Metodologia de conclusão (D24)

**D24 — Desenvolvimento agêntico supervisionado (temporário).** Até a entrega acadêmica, Igor atua como autor, Product Owner e supervisor técnico: define prioridades, valida comportamento, aprova integrações e autoriza publicação. Não há obrigação de escrever código ou assumir trechos de implementação. Codex lidera backend, banco e testes integrados; Antigravity lidera frontend, UX/UI e acessibilidade. Agentes auxiliares podem revisar e executar tarefas isoladas; OpenClaw/Hermes são experimentais e opcionais, sem novas assinaturas obrigatórias. Manter branches independentes, contratos, revisão cruzada e evidências por commit. A retomada da prática de programação será posterior à apresentação. Nenhuma integração de agentes é pré-requisito para entregar o núcleo.

Consultem o [roteiro de integração final](docs/pipeline/INTEGRACAO_FINAL.md). Não fechar issues por aprovação de uma branch isolada: validar o commit candidato integrado e a versão efetivamente distribuída. Não alterar dados reais, credenciais, DNS ou serviços remotos sem autorização específica.

## Toolchain multiagente — candidata em validação

A seleção aprovada consta de [TOOLCHAIN.md](docs/agents/TOOLCHAIN.md). MCO 0.13.0 coordena Codex, Antigravity e OpenCode (DeepSeek V4.1 Flash Free, MiMo V2.6 Flash Free, Nemotron 3.5 Lightning Free); Copilot não integra a equipe. Outros modelos, plugins e ferramentas não são automaticamente autorizados. Superpowers organiza o método de engenharia; especialistas são usados sob demanda. DESIGN.md é o contrato de marca e interface derivado de D23; GEMINI.md direciona Antigravity a este cânone.

A [skill de delegação](.agents/skills/gralia-delegation/SKILL.md) e os perfis de scripts/agents/review.sh são inicialmente de leitura e começam em dry-run. Somente o supervisor autoriza execução real e consumo de cotas. Não delegar recursivamente. Um escritor por worktree, revisores independentes recebem apenas especificação, diff e evidência sanitizados. Não transferir dados de pesquisa, credenciais, dados reais ou repositório indiscriminado a serviços gratuitos. MCPs, skills externas, plugins e hooks só após revisão de permissões e versão. Seguir [configuração Codespaces](docs/agents/INSTALL_CODESPACES.md) e [MCP_SETUP.md](docs/agents/MCP_SETUP.md). Configuração candidata não comprova funcionamento ou autorização de merge/deploy, e não deve atrasar a integração dos módulos obrigatórios.

## Primeira entrega funcional

**O professor lança uma nota e o aluno correto a vê no boletim depois de recarregar a página.** Em `app/src/components/Academic.tsx`, a tela chama `repo.save('notas', …)`. O adaptador em `app/src/data/supabase.ts` confirma a gravação antes da releitura. A cobertura integrada está em desenvolvimento nos PRs #7 e #10. Preservem os casos e evidências existentes e validem novamente a versão combinada com a interface do PR #9.

1. **Codex** verifica a política da tabela `notas` e o vínculo docente–oferta. Prepara contas sintéticas para testar a leitura e a escrita com a sessão de cada perfil.
2. **Antigravity** acompanha o lançamento no diário e a leitura no boletim. Exibe sucesso após a confirmação do banco e conserva o valor digitado quando há erro. Zero e pendência devem ter apresentações distintas.
3. **Codex e Antigravity** implementam e verificam a asserção de nota zero após recarga, em seus arquivos responsáveis. Igor supervisiona e aprova a evidência.

**Aceite da entrega.** `PROF-A` lança zero para `ALUNO-A` em uma avaliação pendente de `OF-PWEB-3A`. Em uma sessão independente, `ALUNO-A` recarrega o boletim e lê zero. `ALUNO-B` não recebe esse registro e o banco rejeita a escrita de `PROF-B`, docente de outra oferta. Confirmem esses quatro resultados no modo integrado.

Depois, verifiquem **frequência** por aula e matrícula, incluindo a pendência. Para **reservas**, usem duas sessões tentando reservar a mesma sala no mesmo intervalo. Apenas uma reserva deve persistir. Horários adjacentes devem ser aceitos e o cancelamento deve liberar o intervalo. Armazenem os instantes em UTC e exibam em `America/Sao_Paulo`.

## Regras de implementação

- **Arquitetura.** Usem React, TypeScript e Vite com os componentes e estilos existentes. O frontend usa o cliente Supabase para autenticação e acesso à API de dados. O PostgreSQL persiste os registros e executa as funções SQL chamadas por RPC. Node.js atende às ferramentas de desenvolvimento. A arquitetura dispensa uma API própria.
- **Permissões e dados.** A identidade vem da sessão autenticada. Apliquem permissões no PostgreSQL por meio de grants e políticas de segurança por linha (RLS). Criem novas migrações para evoluir o esquema preservando os dados existentes. Garantam no banco a unicidade de matrículas e a exclusão de reservas sobrepostas.
- **LGPD e ambientes.** Coletem apenas os dados pessoais necessários à operação. Usem registros fictícios em desenvolvimento, testes e capturas. Nos clientes web e Android, usem a chave publicável. Mantenham credenciais administrativas fora do Git, dos logs e de variáveis `VITE_`. Restrinjam fixtures, seleção fictícia de perfil e reset à build de demonstração. Na demo, o reset limpa só as chaves do Gral.ia. No modo integrado, uma falha de conexão deve aparecer como erro.
- **Interface e acessibilidade.** Reutilizem os componentes, os tokens dos temas claro e escuro e os ativos aprovados da marca, inclusive a gralha-azul quando pertinente. Para WCAG 2.2 AA e eMAG 3.1, verifiquem teclado, foco visível, rótulos, mensagens de erro, contraste e leitura em tela estreita nos dois temas.

## Verificação e passagem de tarefa

Usem Node 24.x e npm 11 ou superior. Antes de executar a distribuição de fontes anterior, consultem no [README da aplicação](docs/EXECUCAO.md) a orientação sobre o [alerta de antivírus do ZIP](docs/REVISAO_DOWNLOAD.md). A leitura e a edição dos fontes podem começar de imediato. Em uma base preparada, instalem as dependências com `npm ci`. Usem `npm run dev:supabase` no desenvolvimento integrado ou `npm run dev:demo` para trabalhar na interface com dados fictícios.

| O que mudou | Como verificar |
| --- | --- |
| TypeScript, domínio ou componentes | `npm run typecheck`, `npm run lint` e `npm run test:unit` (Vitest). |
| Fluxo de tela | `npm run test:e2e:demo` (Cypress). Para acessibilidade, verifiquem também por teclado e leitor de tela conforme a mudança. |
| Banco, permissões ou concorrência | `npm run test:db` com PostgreSQL descartável via Docker. |
| Auth e persistência integrada | `npm run build:supabase` e `npm run test:e2e:supabase` com sessões reais de teste. A suíte recompõe os dados da instância local descartável. Sigam o [roteiro integrado](docs/TESTES_SUPABASE_E2E.md). |
| Apenas documentação | Revisem o diff, os links, os caminhos e os comandos citados. |

Ao alterar matrículas, preservem os [casos CT-GR-001 e CT-GR-002](docs/CASOS_DE_TESTE_GRALIA.md). Na [passagem de tarefa](docs/pipeline/PASSAGEM_MODELO.md), informem branch, commit, arquivos alterados, comportamento entregue, teste executado, resultado e próxima ação. Identifiquem o ambiente de cada evidência. Registrem o motivo de qualquer teste bloqueado ou não executado. Para concluir uma integração, comprovem o fluxo com Auth e API em sessões dos perfis envolvidos. Igor decide o merge e a publicação.

Cada mudança deve deixar um commit que Igor consiga explicar e um PR com os resultados observados. Para uma nova versão, atualizem o pacote, o lockfile e o histórico, executem `npm run verificar:versao` e sigam o [roteiro de evidências](docs/VERSIONAMENTO.md). Ao trabalhar na web, usem o link do PR e o SHA do commit para passar a tarefa ao outro agente.
