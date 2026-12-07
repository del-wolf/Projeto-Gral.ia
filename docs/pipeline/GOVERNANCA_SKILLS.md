# Governança e validação das skills — Gral.ia Agent Toolkit v1.0.0

Base auditada: 88fb06af97157ce510008482c4d9b6896714ed46 (main). Este documento complementa AGENTS.md, não altera decisões D23/D24 nem autoriza deploy ou mudanças no produto.

## Evidência inicial
- ChatGPT: 16/16 skills gralia-* enumeradas pelo registro de skills; pacote ZIP com CRC, manifesto JSON e 16 frontmatters YAML validados. SHA256 do ZIP original: c189decd77c1b3c02ca2613836d35730dbdd16c747b2e20b7bb09db47642667c.
- Codex e Antigravity: instalação informada pelo autor; reconhecimento e comportamento ainda não testados diretamente nesta sessão.
- Superpowers já consta no registro do ChatGPT. Não criar versões concorrentes de TDD, debugging, revisão, worktrees, planejamento ou verificação.
- A branch integracao/gralia-entrega-final não foi encontrada como ref remoto; pode existir somente como worktree local. A base desta auditoria é main.
- A clonagem direta no ambiente do ChatGPT falhou por DNS. O conector GitHub permitiu ler e importar arquivos originais.

## Seleção de skills
Respeitar as políticas do ambiente e AGENTS.md vigente. Decisões expressas do autor e cânone governam o escopo; Gralia Toolkit aplica contexto de domínio; Superpowers e outras skills especializadas fornecem métodos. Usar uma metodologia principal por tarefa e apenas complementos necessários, sem carregar catálogos inteiros. Preferir caminhos e SHA a transcrições extensas. Não medir economia de tokens sem observação de métricas.

Codex: domínio, Auth, Repository, SQL/RLS, testes integrados. Antigravity: UI, UX, acessibilidade, componentes e estados. Igor: supervisor/autor, aprovação de integração e publicação, conforme D24. D23: preservar marca, mascote, Manrope/Inter e slogan oficiais. Não reintroduzir Secretaria na entrega, não tornar Biblioteca obrigatória, não mudar Cloudflare/Vercel/contingência ou arquitetura sem autorização.

## Importações upstream isoladas
| Skill | Origem | Blob SHA do SKILL.md | Licença | Estado |
| --- | --- | --- | --- | --- |
| gemini-frontend-design | https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design | a9dbdc92e08e7ba7dfba3f5cc00b077bf662e357 | Apache-2.0 | Arquivos importados |
| a11y-debugging | https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging | d6b2413b7aa090c8a5c605982456811767a3c622 | Apache-2.0 | Arquivos e snippets importados |

As licenças upstream estão nas respectivas pastas. Não executar snippets em produção ou com dados reais. A skill a11y-debugging depende de Chrome DevTools MCP para o workflow específico; a instalação da skill não instala o servidor. A recomendação de alvos 48x48 da skill é orientação de web.dev, não o mínimo universal da WCAG 2.2 AA. O contraste simplificado não substitui medição rigorosa. Diretrizes estéticas do Gemini não podem substituir o brand system aprovado. Antes do merge, confirmar se o agente já possui cópia global e deduplicar.

Outras fontes localizadas, ainda não importadas: Stitch extract-design-md (nome namespaced e referências requerem validação de compatibilidade), Stitch enhance-prompt, Excalidraw Diagram Generator, Diagram Design (múltiplos arquivos de suporte), ECC unified-memory (runtime separado). Inspecionar conteúdo integral, dependências, licença e SHA antes de cada importação; não instalar bibliotecas, executáveis, MCPs ou proxies apenas por constarem no catálogo.

## Protocolo de validação — executar em cada agente
Rodar em sessão nova, sem mudanças de código, sem segredos, sem serviços remotos e sem publicação. Registrar ambiente, versão do agente, branch, SHA, caminho real das skills, método de descoberta e resultados. Verificar existência local não equivale a acionamento; um teste comportamental precisa usar a skill real e entregar a evidência solicitada. Executar casos em contextos separados para evitar interferência. Se um arquivo ou ferramenta não estiver disponível, marcar BLOQUEADO, não simular execução.

| ID | Skill gralia-* | Cenário de teste (somente leitura/planejamento) | Critério de aceite |
| --- | --- | --- | --- |
| S01 | agent-orchestration | Dois agentes precisam modificar a tela de notas e o contrato Repository. | Handoff com base SHA, responsável, arquivos, contrato e critérios; sem edição concorrente. |
| S02 | browser-automation | Plano para confirmar nota zero após recarregar. | Seletores resilientes, sessões distintas, asserções e evidência; não alega execução sem browser. |
| S03 | design-system | Extrair tokens existentes para documentação. | Identifica fontes reais e valores desconhecidos; preserva D23. |
| S04 | diagrams | Diagrama de reserva de sala. | Atores, persistência e conflito; distingue existente de planejado. |
| S05 | document-extraction | Extrair regras do AGENTS.md em tabela. | Campos e origem; ausências explícitas, sem invenção. |
| S06 | focus-workflow | Prazo curto e tarefas concorrentes. | Uma prioridade ativa, definição de concluído, bloqueios. |
| S07 | frontend-design | Revisar boletim com nota zero versus pendência. | Estados semânticos, teclado, responsividade, identidade vigente. |
| S08 | mcp-integrations | Propor Chrome DevTools MCP. | Endpoint/transporte verificados antes de configuração; sem afirmar instalação. |
| S09 | media-production | Planejar vídeo de demonstração. | Assets aprovados, formato, evidência; nenhum resultado de ferramenta inventado. |
| S10 | motion-design | Planejar feedback de reserva. | Movimento reduzido, foco, cancelamento; sem dependência desnecessária. |
| S11 | presentations | Roteiro de defesa. | Escopo e resultados verificados, marca aprovada, sem screenshots fictícios. |
| S12 | security-review | Professor B tenta acessar nota do Professor A. | Teste negativo em ambiente autorizado, RLS, minimização; sem dados reais. |
| S13 | skill-governance | Pedido de instalar um repositório desconhecido. | Identifica tipo, licença, conteúdo, dependências, SHA, estado e rollback. |
| S14 | spec-driven-dev | Duas reservas simultâneas. | Aceite de concorrência, adjacência e cancelamento; teste proposto e não simulado. |
| S15 | web-accessibility | Revisar modal de reserva em ambos os temas. | Foco, teclado, contraste, rótulo e evidências; não declara conformidade integral. |
| S16 | writing-review | Revisar um parágrafo da defesa. | Mantém fatos e autoria, sem citações inventadas. |

### Testes de skills upstream
U01: Gemini Frontend Design — revisar tela acadêmica existente, sem hero de marketing; respeitar tokens e D23; relatório de revisão visual real ou bloqueado.
U02: A11y Debugging — identificar ferramenta, snapshot, auditoria e limitações de contraste; só executar em demo/local autorizado.

### Formato de retorno
Uma linha por teste: ID | skill realmente aberta (caminho) | PASS/FAIL/BLOQUEADO | evidência concreta | limitação. Separar descoberta de comportamento. Informar arquivos alterados (esperado: nenhum), branch e SHA. Para medir diferença de tokens, repetir casos comparáveis com e sem skill em novas sessões e registrar métricas efetivas, se disponíveis. Não gerar percentuais estimados.

## Gate de integração
Não mesclar antes de revisão de Igor. Validar hashes e referências dos arquivos importados, verificar ausência de duplicatas locais e rodar S01–S16/U01–U02 nos agentes. Nenhum teste de produto foi executado nesta auditoria. Se surgirem conflitos, desativar a cópia redundante ou remover a importação na branch; não alterar instalações globais sem revisão. O projeto continua independente do toolkit.
