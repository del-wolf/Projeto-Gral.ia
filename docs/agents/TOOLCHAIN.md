# Gral.ia — Toolchain multiagente v1.0 (proposta de integração)

Base: main 88fb06af97157ce510008482c4d9b6896714ed46. Autor aprovou a seleção de ferramentas. A configuração nesta branch é candidata, não comprova instalação no Codespace nem altera a versão do produto. Não bloqueia a entrega acadêmica.

## Estado observado

Codespaces Linux; MCO 0.13.0, Codex 0.174.0, AGY 1.5.25, OpenCode 2.4.5. Login Codex e AGY confirmado pelo autor; DeepSeek, MiMo e Nemotron responderam individualmente e houve execução conjunta auxiliar. Diagnóstico MCO reconheceu as CLIs; skill mco-cli corresponde à referência instalada em ~/.agents/skills/mco-cli. AGY listou diretório compartilhado, confirmação do item ainda pendente. Execução coordenada Codex+AGY ainda não comprovada. Copilot fora da equipe mesmo se doctor indicar ready. Não instalar outros provedores por causa de overall_ok=false.

## Ordem e autoridade

1. Validar Superpowers e MCO. 2. Criar worktrees por tarefa; configurar delegação somente leitura. 3. DESIGN.md e GEMINI.md. 4. Seleção de skills. 5. MCPs com escopo mínimo. 6. Auditorias visuais e navegador. 7. Documentação e revisão independente. 8. Testes e aceite humano. Nenhum agente cria merge, deploy ou novas credenciais autonomamente.

## Catálogo aprovado — instalação gradual

| Recurso | Seleção e uso | Ativação |
|---|---|---|
| [Superpowers](https://github.com/obra/superpowers) | Metodologia principal; revisão, plano, TDD, worktrees | Plugin nativo Codex/AGY, verificar versão e hooks |
| [Addy Osmani](https://github.com/addyosmani/agent-skills) | accessibility-engineering, security-and-hardening, frontend-ui-engineering, performance-optimization, ci-cd-and-automation | Copiar só pastas revisadas; não instalar meta-skill/lifecycle global |
| [GitHub gitignore](https://github.com/github/gitignore) | Comparar Node e Python conforme ferramentas; conservar regras existentes | Revisão pontual, sem substituir .gitignore |
| [Context7](https://github.com/upstash/context7) | Documentação atualizada | MCP OAuth ou plugin oficial; sem chave no Git |
| DESIGN.md | Marca D23 e tokens observados | Criado nesta branch |
| [Extract DESIGN.md](https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-design/skills/extract-design-md) | Relatório de divergências, nunca substituir cânone | Copiar skill após revisão |
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) | Boas práticas web | Skill selecionada; CLI auxiliar requer aprovação da versão |
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Navegador headless isolado | MCP local pinado; não conectar a Chrome pessoal |
| [A11y Debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging) | Depuração acessível | Skill selecionada |
| [shadcn MCP](https://ui.shadcn.com/docs/mcp) | Consulta registry/componentes, sem instalar componentes | MCP local pinado; inspeção de tools |
| [Impeccable](https://github.com/pbakaus/impeccable) | Detector audit-only; false positives registrados | CLI pinado; não habilitar hook automático agora |
| [Emil](https://github.com/emilkowalski/skills) | review-animations | Sob demanda; movimento reduzido |
| [Jakub](https://github.com/jakubkrehel/skills) | better-accessibility, better-typography, better-writing | Sob demanda; não redesenhar |
| [Agent Browser](https://github.com/vercel-labs/agent-browser) | Navegação de demo local sintética | CLI pinado, Chrome isolado |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Diagramas HTML/SVG com identidade | Skill após revisão scripts e rede |
| [Excalidraw](https://github.com/github/awesome-copilot/tree/main/skills/excalidraw-diagram-generator) | Diagramas editáveis | Skill independente, não requer Copilot |
| [Anthropic](https://github.com/anthropics/skills) | PDF/DOCX/PPTX/XLSX | Conferir licença de cada diretório e dependências; não redistribuir sem licença |
| [I Have ADHD](https://github.com/ayghri/i-have-adhd) | Comunicação objetiva, ações primeiro | Skill opcional local, sem hooks; não registrar informação pessoal |
| [Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp) | Apenas projeto DEV sintético | project_ref explícito + read_only=true; sem produção |
| [GitHub MCP](https://github.com/github/github-mcp-server) | Repositório, issues, PRs em leitura | Token fino restrito ao repo/readonly; se bloqueado, manter gh/Git |
| [Elephant-Goldfish](https://github.com/google/elephant-goldfish-model) | Revisão independente sem conversa anterior | Princípio operacional agora; plugin completo após teste, sem metodologia concorrente |
| Git worktrees | Um escritor por árvore e tarefa | Comando seguro no guia |
| MCO | Perfis persistentes de leitura com modelos free explícitos | scripts/agents/review.sh; nenhuma configuração global sobrescrita |

## Procedimento de aprovação de terceiros

Baixar fonte em área de staging fora do repositório, registrar commit/versão e licença. Inspecionar SKILL.md, scripts, hooks, binários, rede, dependências e política de dados. Nenhum comando baixado é executado automaticamente. Copiar a pasta completa aprovada (incluindo referências e assets) para o diretório de skills escolhido; conservar avisos de licença. Não copiar links simbólicos sem inspeção nem sobrescrever uma skill existente. Revisar diferenças de versões. Não instalar catálogos inteiros ou ativar hooks globais sem necessidade. Skills instruem agentes: não equivalem a controle de segurança.

## Limites de segurança e custos

Use dados fictícios e sessões isoladas. Provedores gratuitos podem receber conteúdo enviado ao serviço; só transmitir snippets/diffs previamente sanitizados e autorizados, nunca arquivos de pesquisa, dados acadêmicos reais, .env, chaves, cookies, logs pessoais ou tokens. Não habilitar yolo, auto aprovação ampla, fallback pago ou delegação recursiva. Uma worktree não é sandbox de SO; compartilha objetos Git e ambiente. MCO read_only traduz permissões por CLI, não garante isolamento absoluto. Para revisores gratuitos, preferir cópia descartável de escopo mínimo sem .git da aplicação, sem credenciais. Custos alvo R$0 adicional, monitorar cotas Codespaces e agentes.

## Evidência mínima de uma tarefa

ID/GRF, SHA de base, responsável e arquivos permitidos; prompt sanitizado, modelo/versão, resultado e testes reais, diff, revisão independente e bloqueios. Revisor não edita. O autor aprova merge. Resultados em logs privados fora do Git, somente evidências sanitizadas no PR. Não interpretar dry-run, doctor ou skill instalada como teste de colaboração.
