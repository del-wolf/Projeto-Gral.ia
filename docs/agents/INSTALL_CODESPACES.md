# Configuração no Codespaces — sequência e aceite

A branch chore/agent-toolchain-v1 contém somente a proposta de ferramentas. Não usar checkout da main como laboratório, nem descartar alterações locais. Primeiro consulte git status --short --branch e git worktree list.

## 1. Worktree de configuração

Execute no terminal Bash do Codespace original:
```bash
git fetch origin refs/heads/chore/agent-toolchain-v1:refs/remotes/origin/chore/agent-toolchain-v1
git worktree add --detach /workspaces/gralia-toolchain origin/chore/agent-toolchain-v1
cd /workspaces/gralia-toolchain
git status --short --branch
```
Se o destino existir, pare e inspecione git worktree list. Não use --force, reset ou clean. Esta worktree é descartável para configuração; não é ambiente isolado de SO. Não abrir outro Codespace pago. Use File > Open Folder, ou terminal, na nova pasta.

## 2. Superpowers e MCO

Superpowers: [upstream](https://github.com/obra/superpowers), revisão consultada 22f0b463e7a5e579904dd6211a520321035526f7. Confirmar se já está instalado antes. No AGY, /plugins ou agy plugin list (ver ajuda da versão); no Codex /plugins. Instalação nativa documentada: agy plugin install https://github.com/obra/superpowers e marketplace oficial do Codex. Conferir a revisão/versão apresentada, licença, hooks e permissões antes de aceitar. A instalação nativa acompanha seu marketplace e não é garantidamente fixada no SHA consultado. Não instalar duas vezes nem permitir auto-update sem revisão. Se já houver outra versão, registrar a existente em vez de sobrescrever.
Skill mco-cli: mco skills status; /skills no AGY, /skills no Codex quando disponível. Copilot excluído. Não repetir instalações já confirmadas.

## 3. Teste dos líderes em repositório sintético

```bash
TEST_DIR=$(mktemp -d /tmp/gralia-review.XXXXXX)
git init -q "$TEST_DIR"
printf '# Gral.ia\nCodex: backend.\nAntigravity: frontend.\n' > "$TEST_DIR/AGENTS.md"
git -C "$TEST_DIR" add AGENTS.md
git -C "$TEST_DIR" -c user.name=Gralia-QA -c user.email=qa@example.invalid -c core.hooksPath=/dev/null commit -qm 'Fixture sintetica'
bash scripts/agents/review.sh leads "$TEST_DIR" 'Leia AGENTS.md e liste as duas responsabilidades.'
```
Conferir dry-run: dois provedores codex/agy, execução read_only, strict, risco efetivo read_only, sem síntese/debate/chain. Só após inspeção e aprovação humana repetir com --execute:
```bash
bash scripts/agents/review.sh leads "$TEST_DIR" 'Leia AGENTS.md e liste as duas responsabilidades.' --execute
```
Registrar resultado e ausência de alteração. Perfis gratuitos: deepseek, mimo, nemotron, free; use apenas cópia mínima sanitizada. Não combinar --agent e --providers; grupos separados por causa da restrição observada no MCO 0.13.0. Não lançar cinco agentes por padrão. Se falhar, preservar logs sem segredos e diagnosticar o adapter, sem liberar sandbox.

## 4. Skills selecionadas

O catálogo skills.lock.tsv contém os caminhos, commits e hashes Git de 19 SKILL.md confirmados na revisão fixada. Não contém cópias de código de terceiros. Para começar:
```bash
bash scripts/agents/stage-skill.sh accessibility-engineering
```
O script baixa somente a revisão fixada, extrai a pasta da skill, preserva referências e registra a proveniência em diretório privado fora do projeto. Não executa scripts de terceiros e não instala. Conferir arquivos, licenças, scripts, chamadas a rede, binários e referências a outras skills (algumas podem exigir dependências externas); só então copiar a pasta indicada inteira para .agents/skills/NOME nesta worktree, sem sobrescrever. Preservar avisos LICENSE/NOTICE aplicáveis; não commitar cópias de terceiros sem revisão de redistribuição. Reabrir agentes no workspace de configuração, conferir skill list e fazer teste em sandbox. Caso nome não seja aceito pelo host (p.ex. stitch::extract-design-md), usar referência manual ou plugin nativo após validação, sem alterar silenciosamente frontmatter.

Ordem de seleção:
- core: accessibility-engineering, security-and-hardening, frontend-ui-engineering, performance-optimization, ci-cd-and-automation.
- frontend: extract-design-md, modern-web-guidance, a11y-debugging.
- polish: review-animations, better-accessibility, better-typography, better-writing. Ativar só para a tarefa, não aplicar sugestões sem medir e conferir DESIGN.md.
- docs: diagram-design, excalidraw-diagram-generator, pdf, docx, pptx, xlsx. Licenças das quatro pastas Anthropic consultadas são Apache-2.0 na revisão atual; checar dependências, fontes e avisos próprios antes de redistribuir.
- supervision: i-have-adhd é opcional, instruções de comunicação apenas, sem hooks. Não incluir informação pessoal em commit. gralia-delegation é skill autoral versionada.

Não copie todo catálogo de uma vez. Use primeiro a skill de acessibilidade e segurança, depois especialistas por necessidade. Propagação para outras worktrees só após validação.

## 5. MCPs

Siga MCP_SETUP.md. Começar pelo Context7; depois Chrome DevTools e shadcn. GitHub leitura com token restrito, se política permitir. Supabase exige projeto DEV sintético confirmado e read_only; se não existe, adiar. Não criar tokens, instalar servidores ou autorizar acesso a dados automaticamente. Não colocar chave em arquivo/terminal compartilhado.

## 6. Auditorias opcionais

Impeccable: npm view impeccable version dist.integrity; escolher e revisar versão exata, depois npx --yes impeccable@VERSAO detect app/src/ --json. Código de saída 2 pode significar achados; 1 é falha de execução. Não habilitar hooks agora. Não aplicar sugestões de marca automaticamente. Agent Browser: npm view agent-browser version dist.integrity; após aprovação npm install -g agent-browser@VERSAO e agent-browser install, confirmar browser e bibliotecas. Executar em perfil isolado na demo sintética (localhost, porta privada); fechar sessão. Nunca usar --no-sandbox para resolver falha. Não instalar Chrome duplicado se já houver alternativa compatível. Os testes de navegador demandam espaço e CPU, conferir df -h.

Elephant-Goldfish: adotar revisão fresca conforme gralia-delegation já nesta fase. Plugin completo opcional depois: agy plugin install https://github.com/google/elephant-goldfish-model; Codex marketplace google/elephant-goldfish-model e plugin egm@egm (ver versão/licença e hooks). Revisão consultada e295575105a0877cf5773d315001192d2993b775. Não tornar uma segunda metodologia automática obrigatória.

## 7. Worktrees funcionais

Só depois de validar o conjunto e reconciliar PRs #7/#9/#10, identificar SHA base aprovado. Uma worktree para cada tarefa/escritor, branch exclusiva, sem força:
```bash
# Exemplo; substituir BASE_APROVADA e ID_TAREFA por valores reais.
git worktree add -b tarefa/ID_TAREFA /workspaces/gralia-ID_TAREFA BASE_APROVADA
```
Não reutilizar nome ou pasta existente. Instalar dependências com npm ci apenas quando necessário; coordenar portas, banco descartável e builds. Um revisor pode ler diff sanitizado, não editar worktree do escritor. Merge/deploy só após gate e aprovação do autor.

## Aceite e registro

Cada item tem status: proposta, baixado, instalado, reconhecido, teste aprovado ou bloqueado. Registrar versão e SHA, ambiente, comando, resultado, evidência sanitizada. Não declarar tudo instalado antes de readback no Codespace. Nenhuma nova assinatura, cobrança, workflow de publicação ou mudança na main nesta etapa.
