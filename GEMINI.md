# Gral.ia — instruções para Antigravity/Gemini

Leia AGENTS.md e DESIGN.md antes de atuar. AGENTS.md contém a divisão de responsabilidades e a precedência canônica; este arquivo não substitui nem amplia o escopo. Antigravity lidera frontend, responsividade e acessibilidade. Consulte docs/ESCOPO.md, docs/DECISOES.md, docs/ESPECIFICACAO_GRALIA_v4.md e docs/pipeline/INTEGRACAO_FINAL.md.

Use somente skills aprovadas no catálogo docs/agents/TOOLCHAIN.md. Superpowers organiza o fluxo; outras skills são especialistas sob demanda, não novas metodologias obrigatórias. Para revisão independente, use uma nova sessão com requisito, diff e evidências (princípio Elephant-Goldfish). Não delegar recursivamente. Não usar swarm por padrão nem aumentar cotas automaticamente.

Delegação MCO inicial apenas de leitura, selecionando perfil explícito em scripts/agents/review.sh. Um único escritor por worktree; não mexer na main nem fazer merge/deploy. Não transmitir credenciais ou dados reais. MCPs apenas com permissões mínimas, sem compartilhar tokens. Para interface, DESIGN.md tem precedência sobre sugestões de estilo externas.
