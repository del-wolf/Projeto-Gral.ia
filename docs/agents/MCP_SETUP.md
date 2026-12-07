# MCPs — configuração em ambiente de desenvolvimento

Não habilitar servidores com credenciais no projeto compartilhado. Antes de adicionar, confira codex mcp list, /mcp no AGY e arquivos de configuração existentes, sem imprimir tokens. Faça backup privado antes de editar. Use versões npm exatas revisadas e registre npm view <pacote>@<versão> dist.integrity. Não use @latest em execução automatizada. A configuração do AGY usa mcpServers, command/args para stdio e serverUrl para HTTP; ~/.gemini/config/mcp_config.json global ou .agents/mcp_config.json por workspace. Codex CLI usa codex mcp add e config.toml.

## Context7 — primeiro MCP

Codex: `codex mcp add context7 --url https://mcp.context7.com/mcp/oauth` e `codex mcp login context7` quando solicitado; conferir `codex mcp --help` e `codex mcp list`. AGY: em /mcp adicionar servidor HTTP https://mcp.context7.com/mcp/oauth e autorizar OAuth se suportado. Alternativa plugin oficial Context7. Se OAuth falhar, usar documentação pública, sem comprar créditos ou inserir chave em arquivo versionado.

## Chrome DevTools

Inspecionar versão com `npm view chrome-devtools-mcp version`. Após aprovação, Codex: `codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@VERSAO --headless --isolated --no-usage-statistics`. Para AGY usar command=npx, args equivalentes no gerenciador /mcp. Confirmar opções com --help da versão escolhida. Chrome/Chromium e libs Linux precisam estar presentes; não desativar sandbox. Teste exclusivamente a demo sintética em 127.0.0.1 com porta privada. Não conectar a sessão de navegador pessoal, autenticação real, cookies ou produção.

## shadcn

Revisar versão com npm view shadcn version; servidor stdio `npx -y shadcn@VERSAO mcp`. No Codex `codex mcp add shadcn -- npx -y shadcn@VERSAO mcp`; AGY mesmas args em /mcp. Limitar à consulta dos registries, não executar comandos de instalação gerados sem revisão. components.json existente fica intacto.

## GitHub

Usar [servidor oficial](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md) com endpoint somente leitura https://api.githubcopilot.com/mcp/x/repos/readonly (issues e pull_requests em entradas separadas se necessário). PAT fine-grained restrito ao repositório del-wolf/Projeto-Gral.ia, Contents/Issues/Pull requests read conforme necessidade. Guardar token como Codespaces secret, nunca texto no repo. Codex: conferir suporte a --bearer-token-env-var com codex mcp add --help; se disponível configurar com nome de variável, nunca valor. AGY: configurar apenas se houver forma segura de referência a credencial. Política do Copilot/GitHub pode bloquear; não contornar. Git e gh continuam alternativa. Não usar token administrativo ou o token amplo de Codespaces como substituto.

## Supabase

Somente Codex, após confirmar ID do projeto DEV separado com dados sintéticos. Não escolher projeto institucional. URL https://mcp.supabase.com/mcp?project_ref=DEV_PROJECT_REF&read_only=true (substituir DEV_PROJECT_REF depois de verificar identidade e ambiente). Codex: adicionar via --url, autorizar OAuth pelo navegador, conferir listagem; não habilitar ferramentas de escrita. Mesmo read-only pode expor dados e bypass de escopo de aplicação; nenhum acesso a projeto real. Alternativa: Supabase local descartável, migrations e testes do repo, sem MCP remoto. Nenhuma criação de projeto, cobrança ou alteração de banco nesta etapa.

## Validação

Uma integração por vez. Confirmar ferramentas disponíveis, chamada de leitura com dados públicos/sintéticos, ausência de ferramentas administrativas ou de escrita indevida. Remover entrada específica se falhar (codex mcp remove NOME ou gerenciador /mcp); não apagar config completa. Registrar versão, modo, escopo, resultado e bloqueios sem segredos. Os perfis de revisão gratuitos não recebem MCPs administrativos.
