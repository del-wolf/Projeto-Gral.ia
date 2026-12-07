# Toolkit de apresentações

Branch de trabalho: tools/presentation-skills. Escopo: Codex e Antigravity, sem instalação global ou alterações no aplicativo.

Já incluídos nesta branch: frontend-design (Apache 2.0), pptx-motion-lite (MIT, com script e referências) e a skill autoral gralia-presentation-director. Origem: https://github.com/anthropics/skills/tree/main/skills/frontend-design e https://github.com/yinzige/pptx-motion-lite. Os arquivos de origem foram copiados sem edição. Não houve teste de execução ou auditoria integral.

Para baixar as demais skills do conjunto principal, em um checkout desta branch com acesso à rede e Node/npm disponíveis:

```bash
bash scripts/install-presentation-skills.sh
```

O instalador preserva diretórios existentes que já tenham SKILL.md, tenta cada skill separadamente e retorna erro se qualquer instalação não puder ser confirmada. Não é instalação global, não instala bibliotecas de runtime, nem executa scripts das skills. A CLI e as revisões upstream são resolvidas no momento da instalação; confira as versões, licenças e alterações antes de versionar. O instalador não foi executado nesta sessão por indisponibilidade de terminal conectado com acesso à rede. Não assuma que as demais skills estão instaladas.

Depois, revise `git status --short` e os diffs, valide o conteúdo de cada skill, teste o fluxo de criação de apresentações em ambiente isolado e registre os resultados no PR. Não inclua node_modules, segredos ou dados reais. Para usar, peça ao agente que utilize gralia-presentation-director.
