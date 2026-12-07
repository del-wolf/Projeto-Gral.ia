---
name: gralia-delegation
description: Planejar delegação MCO e revisão independente de uma tarefa do Gral.ia, com aprovação humana, escopo mínimo e modelos gratuitos explícitos.
---

# Delegação supervisionada do Gral.ia

Leia AGENTS.md, docs/agents/TOOLCHAIN.md e DESIGN.md quando pertinente. Este fluxo é específico deste projeto; nenhuma skill externa prevalece sobre seu cânone.

- Identifique GRF, branch, SHA, arquivos permitidos, riscos e critério de aceite.
- Um escritor por worktree. Codex lidera backend e Antigravity frontend. Auxiliares podem revisar ou implementar tarefa isolada após autorização explícita. Não delegar recursivamente, não usar Copilot ou fallback pago.
- Para revisão, selecione somente o perfil necessário: leads, deepseek, mimo, nemotron ou free. Use uma cópia mínima sintética/sanitizada e os comandos de scripts/agents/review.sh. Primeiro dry-run. A autorização de usar esta skill não autoriza a flag --execute. Solicite aprovação do supervisor para consumir cota e transferir conteúdo.
- Nunca envie dados reais, .env, tokens, credenciais, cookies, logs pessoais, arquivos de pesquisa nem repositório indiscriminado a modelo gratuito.
- Revisão Elephant-Goldfish: líder com contexto elabora plano; revisor em nova sessão recebe somente escopo, especificação, diff e evidências necessárias, sem a justificativa persuasiva da sessão anterior. Registra achados por gravidade, caminho, linha, reprodução e incerteza. Líder decide com evidências; supervisor aprova integração.
- Use os gates do projeto e não confunda um relatório de IA com teste executado. Sem merge, push, deploy, mudanças de infraestrutura, instalação automática ou acesso ao banco remoto por delegação.
- Comunicação: ação recomendada primeiro; passos numerados quando necessários; resultado observado, pendências e próximo comando. Nunca inventar resultados, tempos ou ocultar bloqueios.
