# Gral.ia — matriz de auditoria de acessibilidade v0.1

**Estado:** planejamento integral e triagem estática parcial; nenhuma nova execução de navegador, leitor de tela, banco ou teste de usuários. Não é declaração de conformidade. Data da auditoria: 07/12/2026. Base main: `88fb06af97157ce510008482c4d9b6896714ed46`. PR #9, aberto e não mergeável na consulta: `486df87c01ec7be678c22ba1c171a463b02c80d2`. D24: Antigravity implementa UI/acessibilidade, Codex integra e testa Auth/API, autor supervisiona e aprova.

## Fontes e metodologia
- [WCAG 2.2 normativa](https://www.w3.org/TR/WCAG22/) / [tradução pt-BR](https://www.w3.org/Translations/WCAG22-pt-BR/): 55 critérios A/AA ativos. 4.1.1 foi removido na WCAG 2.2, mas validação estrutural permanece útil e consta do eMAG.
- [eMAG 3.1](https://emag.governoeletronico.gov.br/): 45 recomendações e elementos padronizados.
- [WCAG-EM 2.0, W3C Group Note de 23/07/2026](https://www.w3.org/TR/WCAG-EM/): escopo, exploração, seleção de amostra, avaliação, relatório; metodologia complementar, não norma de conformidade.
- [Axe-core 4.14.0 API](https://github.com/dequelabs/axe-core/blob/v4.14.0/doc/API.md): tags e resultados.
- Fischer, Lundell e Gamalielsson (2025), [DOI](https://doi.org/10.1007/s10209-025-01263-x): estudo de ferramentas automatizadas em sites públicos suecos, cobertura limitada. Metadata conferida via Pendar, texto consultado via CoChat. Vigo, Brown e Conway (2013), [DOI](https://doi.org/10.1145/2461121.2461124): resumo consultado, evidencia limitações de testes exclusivamente automatizados. Não extrapolar resultados para versão atual do axe ou percentual do Gral.ia.
- Referências internas: [VALIDACAO.md](VALIDACAO.md), [STATUS_IMPLEMENTACAO.md](STATUS_IMPLEMENTACAO.md), [INTEGRACAO_FINAL.md](pipeline/INTEGRACAO_FINAL.md), [PR #9](https://github.com/del-wolf/Projeto-Gral.ia/pull/9).

## Achados confirmados pela inspeção
1. A main histórica registra 15/15 E2E demo; o PR #9 relata 20/20 E2E em revisão anterior. Não transferir resultados entre SHAs. O CI de versão consultado pela atualização de integração não comprova novo E2E integrado.
2. No head do PR #9, `cypress/e2e/demo.cy.ts`, CT-GR-039, contém 16 chamadas de auditoria em oito contextos: entrada, home-admin, matrículas, cadastros, disciplinas-prof, salas-prof, ajuda-prof, boletim-aluno, cada um nos dois temas. A revisão antiga sobre falta de modo escuro em entrada/home/ajuda foi tratada no código; passagem formal corrigida, descrição do PR ainda afirma 100% das rotas. Não declarar 100%.
3. Filtro de tags omite `wcag21a` na main e no candidato. Incluir `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`; reexecutar e registrar resultados completos (passes, violations, incomplete, inapplicable). Uma regra automatizada inaplicável não equivale a critério normativo inaplicável.
4. O candidato contém aria-invalid/describedby, alertas inline, foco programático, autocomplete de login, região de tabela e epoch de sessão. São indícios de implementação, não resultados de conformidade; verificar interação e estado real integrado.
5. Testes manuais NVDA/TalkBack, zoom 200%, estados, erros, foco não encoberto, alvos e espaçamento não comprovados nesta rodada. A publicação demo não foi recuperada pela consulta web; não inferir indisponibilidade pública.

## Matriz WCAG 2.2 — 55 critérios
Legenda de triagem: **S** indício estático parcial; **H** evidência histórica parcial reportada; **P** pendente de avaliação; **NA?** candidato a não aplicável, exige inventário e justificativa por escopo. Nenhuma letra é aprovação do critério inteiro. As descrições são sínteses operacionais, não substituem texto normativo.

| Critério | Nível | Tema | Triagem | Teste/aceite a executar |
|---|---|---|---|---|
| 1.1.1 | A | Alternativas textuais | S | Inspecionar imagens, mascote, logotipo e ícones; conferir nomes acessíveis. |
| 1.2.1 | A | Áudio/vídeo isolados gravados | NA? | Inventariar mídias; exigir alternativa se presentes. |
| 1.2.2 | A | Legendas gravadas | NA? | Verificar vídeos com áudio, inclusive site institucional. |
| 1.2.3 | A | Alternativa ou audiodescrição | NA? | Verificar mídia sincronizada gravada. |
| 1.2.4 | AA | Legendas ao vivo | NA? | Verificar existência de transmissões ao vivo. |
| 1.2.5 | AA | Audiodescrição gravada | NA? | Verificar vídeo sincronizado gravado. |
| 1.3.1 | A | Informações e relações | S | Inspecionar labels, headings, table caption/scope, regiões e estados. |
| 1.3.2 | A | Sequência significativa | P | Ler DOM/árvore de acessibilidade na ordem visual e lógica. |
| 1.3.3 | A | Características sensoriais | P | Instruções e estados não dependem de forma, posição, som ou cor. |
| 1.3.4 | AA | Orientação | P | Retrato/paisagem em navegador móvel; sem restrição injustificada. |
| 1.3.5 | AA | Finalidade dos campos | S | Login usa autocomplete no candidato; inventariar campos pessoais aplicáveis. |
| 1.4.1 | A | Uso da cor | S | Estados de notas e frequência têm texto; verificar todos os indicadores. |
| 1.4.2 | A | Controle de áudio | NA? | Inventariar áudio automático e controles. |
| 1.4.3 | AA | Contraste textual | H | Recalcular pares reais nos dois temas, inclusive hover, erro e placeholder. |
| 1.4.4 | AA | Texto a 200% | P | Zoom/redimensionamento real com todos os fluxos. |
| 1.4.5 | AA | Imagens de texto | P | Preferir texto real; avaliar exceções de logotipo. |
| 1.4.10 | AA | Reflow | H | 320 CSS px e casos verticais aplicáveis; tabelas com rolagem localizada. |
| 1.4.11 | AA | Contraste não textual | S | Medir contornos, foco e controles ativos contra cores adjacentes. |
| 1.4.12 | AA | Espaçamento do texto | P | Aplicar 1,5× linha, 2× parágrafo, 0,12em letras, 0,16em palavras. |
| 1.4.13 | AA | Conteúdo hover/foco | P | Testar dispensável, hoverável, persistente quando aplicável. |
| 2.1.1 | A | Teclado | H | Percorrer entrada, menus, diário, boletim, reservas, ajuda sem mouse. |
| 2.1.2 | A | Sem armadilha de teclado | H | Testar modal, Esc, retorno do foco e demais componentes. |
| 2.1.4 | A | Atalhos de caractere | NA? | Inventariar atalhos de tecla única e permitir desativar/remapear ou foco. |
| 2.2.1 | A | Tempo ajustável | P | Avaliar expiração de sessão, aviso, extensão e exceções normativas. |
| 2.2.2 | A | Pausar/parar/ocultar | NA? | Inventariar conteúdo automático móvel ou atualização contínua. |
| 2.3.1 | A | Limite de flashes | P | Verificar animações e mídia; sem flashes acima dos limiares. |
| 2.4.1 | A | Ignorar blocos | H | Skip link testado historicamente; conferir todos os contextos. |
| 2.4.2 | A | Título da página | P | Verificar título do documento em cada rota SPA, erro e login. |
| 2.4.3 | A | Ordem de foco | H | Sequência Tab/Shift+Tab natural, foco após navegação e erros. |
| 2.4.4 | A | Finalidade de links | S | Links de materiais, navegação e ajuda têm propósito no contexto. |
| 2.4.5 | AA | Múltiplas formas de localização | P | Avaliar páginas do conjunto; exceção para etapas de processo. |
| 2.4.6 | AA | Títulos e rótulos | S | Hierarquia e nomes que descrevem finalidade; testar todos os perfis. |
| 2.4.7 | AA | Foco visível | H | Inspecionar foco em temas, alto contraste e todos controles. |
| 2.4.11 | AA | Foco não encoberto (mínimo) | P | Tab com sidebar/topbar/modal/zoom; não completamente oculto. |
| 2.5.1 | A | Gestos de ponteiro | NA? | Inventariar gestos multiponto e dependentes de trajetória. |
| 2.5.2 | A | Cancelamento do ponteiro | P | Conferir acionamento na liberação ou exceções/cancelamento. |
| 2.5.3 | A | Rótulo no nome | P | Nome acessível inclui texto visível para voz e leitor de tela. |
| 2.5.4 | A | Acionamento por movimento | NA? | Inventariar sensores de movimento. |
| 2.5.7 | AA | Movimentos de arraste | NA? | Inventariar drag-and-drop e oferecer alternativa de ponteiro simples. |
| 2.5.8 | AA | Tamanho mínimo do alvo | P | Medir 24×24 CSS px ou exceções/espacamento normativo. |
| 3.1.1 | A | Idioma da página | P | Verificar lang=pt-BR em todos os documentos e modos. |
| 3.1.2 | AA | Idioma de partes | P | Identificar trechos estrangeiros aplicáveis, respeitando exceções. |
| 3.2.1 | A | Ao receber foco | P | Sem mudança de contexto inesperada ao focar controle. |
| 3.2.2 | A | Ao inserir dados | P | Seleções/filtros não deslocam contexto inesperadamente. |
| 3.2.3 | AA | Navegação consistente | S | Comparar menus/ordem em páginas do mesmo perfil. |
| 3.2.4 | AA | Identificação consistente | P | Comparar nomes, ícones e funções equivalentes. |
| 3.2.6 | A | Ajuda consistente | S | Ajuda e privacidade existe no candidato; conferir posição/ordem relativa. |
| 3.3.1 | A | Identificação de erros | S | Alertas inline em notas, frequência, reservas e cadastros; testar erros de rede. |
| 3.3.2 | A | Rótulos/instruções | S | Labels e dicas de nota/horário; inventariar todos os campos. |
| 3.3.3 | AA | Sugestão de correção | S | Erros acionáveis, valor preservado e foco pertinente; verificar segurança. |
| 3.3.4 | AA | Prevenção de erros em dados | P | Verificar reversão, revisão ou confirmação para alterações abrangidas. |
| 3.3.7 | A | Entrada redundante | P | Dados já fornecidos no mesmo processo reaproveitados salvo exceções. |
| 3.3.8 | AA | Autenticação acessível mínima | S | Login candidato tem autocomplete; testar colar, gerenciador, MFA/recuperação. |
| 4.1.2 | A | Nome, função, valor | S | Conferir controles nativos, ARIA e mudanças de estado no leitor de tela. |
| 4.1.3 | AA | Mensagens de status | S | Verificar anúncios de sucesso, erro, espera e ausência de anúncio duplicado. |

## Matriz eMAG 3.1 — 45 recomendações
Todas as linhas iniciam como **Pendente de validação individual**. Cruzar com WCAG e reutilizar evidência quando equivalente; não deduzir aprovação de um grupo. Recomendações específicas podem exceder WCAG.

| ID | Verificação operacional |
|---|---|
| 1.1 | Padrões Web; validar HTML inclusive erros de estrutura |
| 1.2 | HTML lógico/semântico; landmarks e controles nativos |
| 1.3 | Níveis de cabeçalho; estrutura em todos os perfis |
| 1.4 | Ordem de leitura e tabulação |
| 1.5 | Âncoras para blocos; skip links |
| 1.6 | Tabelas somente para dados |
| 1.7 | Separação de links adjacentes |
| 1.8 | Áreas de informação identificáveis |
| 1.9 | Não abrir nova instância sem solicitação; links externos |
| 2.1 | Todas as funções pelo teclado |
| 2.2 | Objetos programáveis acessíveis |
| 2.3 | Sem atualização periódica automática inadequada |
| 2.4 | Sem redirecionamento automático inadequado |
| 2.5 | Alternativa a limites de tempo |
| 2.6 | Sem intermitência de tela perigosa |
| 2.7 | Controle sobre alterações temporais |
| 3.1 | Idioma principal |
| 3.2 | Mudanças de idioma |
| 3.3 | Título descritivo |
| 3.4 | Localização no site |
| 3.5 | Descrição clara dos links |
| 3.6 | Alternativas textuais das imagens |
| 3.7 | Mapas de imagem acessíveis, se houver |
| 3.8 | Documentos em formatos acessíveis |
| 3.9 | Título/resumo de tabelas quando apropriado |
| 3.10 | Associação célula/cabeçalho |
| 3.11 | Leitura e compreensão |
| 3.12 | Explicação de siglas e termos incomuns |
| 4.1 | Contraste mínimo |
| 4.2 | Não depender de cor/característica sensorial |
| 4.3 | Redimensionar sem perder função |
| 4.4 | Foco visualmente evidente |
| 5.1 | Alternativa para vídeo |
| 5.2 | Alternativa para áudio |
| 5.3 | Audiodescrição de vídeo gravado |
| 5.4 | Controle de som |
| 5.5 | Controle de animação |
| 6.1 | Texto alternativo para botões de imagem |
| 6.2 | Associar etiqueta ao campo; verificar for/id conforme recomendação |
| 6.3 | Ordem lógica de navegação |
| 6.4 | Sem alteração automática de contexto |
| 6.5 | Instruções para dados |
| 6.6 | Identificar/descrever erros e confirmar envio |
| 6.7 | Agrupar campos relacionados |
| 6.8 | Alternativas de segurança ao CAPTCHA |

### Elementos padronizados eMAG (além das 45 recomendações)
Verificar atalhos padronizados, primeira folha de contraste, barra de acessibilidade, mapa do sítio e página sobre recursos de acessibilidade. Registrar aderência, adaptação fundamentada ou não aplicabilidade, sem inventar selo de conformidade. A aplicabilidade institucional e de requisitos complementares deve ser confirmada com o responsável. Avaliar ABNT NBR 17225:2025 em etapa complementar com acesso legítimo à norma.

## Escopo de estados e processos
- Site institucional, pesquisa pública, demo sintética, modo integrado em ambiente descartável e documentação pública: identificar superfícies separadas e versões, sem incluir APK não entregue.
- Login/logout, sessão expirada, espera, erro de rede, acesso negado, vazio, formulário inválido, sucesso, confirmação/cancelamento, estado carregado, perfil trocado, tema claro/escuro.
- ADMIN-QA: início, cadastros/ofertas, matrícula vazia/válida/duplicada/inativo; PROF-A/PROF-B: início, disciplinas, diário, notas zero/pendente/decimal, frequência, material, agenda, reserva conflito/adjacência/cancelamento; ALUNO-A/ALUNO-B: início, boletim, disponibilidade de salas e ajuda; não expor dados de terceiros.
- Desktop Windows Chrome/Firefox + NVDA; Android Chrome + TalkBack; Safari/VoiceOver quando disponível; teclado sem mouse; zoom 200%; 320 CSS px; alto contraste/forced colors, movimento reduzido, espaçamento. Usabilidade com participantes com deficiência quando viável, não substitui conformidade técnica.
- Não usar dados reais, não executar reset em produção, não coletar JWT/credenciais em logs.

## Backlog e gates
| ID | Prioridade | Responsável | Aceite |
|---|---|---|---|
| A11Y-01 | P0 | Antigravity | Corrigir tag wcag21a, conservar testes, registrar relatório por tela/tema/estado e revisar incomplete. |
| A11Y-02 | P0 | Antigravity | Testes teclado e foco em todos processos obrigatórios, modal, erros, expiração e navegação; inspecionar foco não encoberto e alvos. |
| A11Y-03 | P0 | Codex + Antigravity | Reconciliar PRs #7/#9/#10, executar gates de integração em commit único; confirmar erro/recarga/isolamento sem falsos sucessos. |
| A11Y-04 | P0 | Antigravity + Igor | NVDA e zoom 200% no núcleo; evidências, bugs e correções; declarar bloqueios se não executável. |
| A11Y-05 | P0 | Antigravity | Contraste real, reflow, espaçamento, labels, títulos, estados e forced colors nos dois temas. |
| A11Y-06 | P0 | Codex + Antigravity | Autenticação acessível real, permitir colagem/gerenciador e avaliar tempo de sessão/recuperação sem enfraquecer segurança. |
| A11Y-07 | P1 | Antigravity | Completar eMAG: mapa, barra, atalhos seguros, contraste e página de acessibilidade; documentos acessíveis. |
| A11Y-08 | P1 | Igor + Antigravity | TalkBack/VoiceOver, usuários reais, teste de superfícies públicas, revisão NBR. |
| A11Y-09 | P0 | ChatGPT + Igor | Corrigir alegações no PR/documentos; anexar evidências por SHA, status e limitações. |

P0 significa requisito de estabilização/avaliação prioritária, não certificação. Qualquer barreira bloqueante identificada em P1 sobe para P0. Não ampliar escopo de produto; D23 e D24 vigentes.

## Registro de evidência
Para cada critério x superfície x papel x tema x estado: identificador, SHA/build/URL, data, navegador/SO/AT/versões, precondição, ação, esperado, observado, resultado (aprovado/reprovado/bloqueado/não executado/não aplicável justificado), referência a evidência sanitizada, issue e reteste. Aprovar apenas evidência real no escopo declarado. Não calcular porcentagem de conformidade a partir de número de regras axe ou de testes Cypress.

**Gate de declaração:** requisitos de conformidade do W3C (páginas completas, processos completos, tecnologias com suporte à acessibilidade e não interferência); validar todos os critérios aplicáveis, escopo e versão. Até lá: 'desenvolvido com referência à WCAG 2.2 AA e ao eMAG 3.1; avaliação parcial registrada, conformidade integral não comprovada'.
