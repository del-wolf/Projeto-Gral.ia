# Integração final — núcleo web Gral.ia

## Objetivo e autoridade

Entregar uma versão única, segura e demonstrável, com professor, aluno e reservas. D24: Igor supervisiona, valida e aprova; agentes implementam. Escopo, D22 e D23 permanecem vigentes. Sem biblioteca, secretaria, IA de produto ou APK como bloqueadores da entrega.

## Snapshot verificado

Base de referência `25f2edf37288d5326f205bb0a6a62584cca3e2e0` (main, PR #11 integrado). PRs #7, #9 e #10 abertos, GitHub indicou mergeabilidade falsa na consulta. Não executar merge cego, force-push ou fechar PR/issue para mascarar conflito. Os resultados de CI são associados aos heads indicados em [STATUS_IMPLEMENTACAO.md](../STATUS_IMPLEMENTACAO.md).

## Ordem de integração

1. Codex: comparar os PRs #7 e #10 (o segundo deriva da frente de notas). Confirmar ancestralidade, cobertura de CT-GR-001/002/006/013, frequência e CT-GR-026. Reconciliar a suíte integrada, workflow e preparação de fixtures contra main, preservando mudanças válidas da base. Não duplicar a mesma alteração.
2. Antigravity: reconciliar PR #9 sobre a base atual. Preservar melhorias de acessibilidade, mensagens, estados e o símbolo A de D23 já integrado. Não sobrescrever favicon, HTML ou bundles mais novos por cópias de outra branch.
3. Em branch de integração dedicada, integrar as duas frentes revisadas, registrar origem de cada mudança e resolver conflitos com comparação de três vias. Recompilar `demonstracao/` com Node 24.x/npm compatível, sem editar bundles minificados manualmente; comparar a saída com a árvore versionada. Não adicionar dependência ou modificar lockfile para mascarar problemas.
4. Executar verificações da tabela seguinte na mesma revisão candidata. Corrigir falhas e repetir; documentar bloqueios. Solicitar merge após gates e aprovação humana.

## Gates de aceite

| Gate | Evidência exigida |
|---|---|
| Instalação e checks | Node 24.x, npm 11+, lockfile respeitado; `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:unit`. |
| Demo e compilação | `npm run build:demo`, `npm run build:supabase`, `npm run build:pages`, `npm run test:e2e:demo`; sem marcadores da fixture, reset ou seleção fictícia no bundle integrado; comparação de artefatos. |
| Banco e integração | `npm run test:db` e `npm run test:e2e:supabase` somente em stack descartável local ou CI; guardas ativas. Nunca dados reais ou --remote. |
| GRF-07 / issue #3 | PROF-A registra zero e decimal; ALUNO-A vê após nova sessão/recarga; ALUNO-B isolado; PROF-B negado. |
| GRF-08 / issue #4 | Presença, falta e pendência distintas; sem duplicação; isolamento aluno/docente; persistência. |
| GRF-11 / issue #5 | Duas sessões em disputa: uma reserva ativa; adjacência, cancelamento próprio e reutilização; aluno sem detalhes pessoais de terceiros. |
| Segurança e acessibilidade | Revisar alerta de antivírus antes de distribuir ZIP de fontes; segredos ausentes no cliente, permissões, logout e falha sem fallback; teclado, foco, reflow, contraste e axe nos dois temas. Testes manuais pendentes não podem virar certificação. |
| Identidade | Favicon igual a `docs/brand/favicon.svg`; símbolo A, slogan, contraste e caminhos corretos; evitar alterações visuais não autorizadas. |
| Release | SHA, versão, changelog, logs JUnit/JSON, capturas sanitizadas, build reproduzível, digest e plano de rollback. Sem aprovação automática por CI parcial. |

## Passagem aos agentes

Codex entrega PR com migrações/contratos e testes integrados; Antigravity entrega PR de UI e smoke tests. Cada passagem indica SHA base/head, arquivos, critérios aceitos, comandos, resultados reais e bloqueios. ChatGPT consolida documentação e roteiro acadêmico. Agentes auxiliares são opcionais e gratuitos; nenhum orquestrador é pré-requisito.

## Publicação

Após integração validada, aprovar release acadêmica, testar demonstração sintética no GitHub Pages e manter contingência. Cloudflare Workers Static Assets e domínio gralia.com.br seguem D22; DNS/HTTPS/deploy próprio são tarefas separadas. Não publicar modo integrado com dados reais. Não afirmar conformidade integral, implantação institucional ou teste não executado.

## Próximas ações

- [ ] Reconciliar #7/#10 com main.
- [ ] Reconciliar #9 com a integração, preservando D23.
- [ ] Executar gates combinados.
- [ ] Resolver issues #3/#4/#5 com evidências.
- [ ] Validar release e demonstração publicada.
- [ ] Consolidar trabalho escrito e defesa.
