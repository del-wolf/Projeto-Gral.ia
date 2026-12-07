# Cânone de escopo e consolidação documental

Revisão 1.4 — 07/12/2026. Consolidação da decisão de 17/11/2026 e da especificação v4. Não representa comprovação de implementação.

## Escopo obrigatório
Aluno, professor e reserva de salas/laboratórios. Secretaria futura; biblioteca opcional. Admin técnico mínimo, catálogo, ofertas e matrículas são apoio e não constituem secretaria.

## Matriz vigente
A referência funcional é [GRF v4](ESPECIFICACAO_GRALIA_v4.md). Não renumerar requisitos históricos.

| Requisito v3 | Correspondência atual | Situação |
|---|---|---|
| RF01 | GRF-10 | Agenda da oferta |
| RF02, RF04 | GRF-06, GRF-09 | Disciplinas e materiais |
| RF03 | GRF-07, GRF-08 | Desempenho |
| RF05 | GRF-08 | Frequência; falta justificada adiada |
| RF06 | GRF-07 | Notas |
| RF07, RF08 | GRF-11 | Reservas e conflitos |
| RF09 | GRF-05 | Matrícula técnica mínima; gestão institucional futura |
| RF10 | GRF-04 | Catálogo de apoio |
| RF11 | GRF-11 | Consulta operacional |
| RF12, RF13 | — | Biblioteca opcional |
| RF14 (proposto) | GRF-09 | Publicação de materiais já contemplada por links |
| RF15 (proposto) | — | Alerta de frequência não aprovado |

## Arquitetura
React, TypeScript, Vite, Supabase Auth/API, PostgreSQL/RLS, Cypress, Vitest e Git/GitHub. Node para ferramentas; sem API própria obrigatória. Capacitor posterior ao núcleo web. O pacote e lockfile determinam versões efetivas. Não usar stack antiga MySQL/Drizzle/tRPC como referência de implementação.

## Infraestrutura e domínio (decisão aprovada)
**Domínio oficial adquirido:** `gralia.com.br`. Hospedagem principal: **Cloudflare Workers Static Assets** (frontend estático React/Vite), com Cloudflare DNS, CDN e HTTPS. **Vercel** é hospedagem secundária; **GitHub Pages** permanece contingência da demo sintética. Backend: Supabase Auth/Data API + PostgreSQL/RLS; região São Paulo (`sa-east-1`) preferencial, a confirmar na instância. GitHub Actions é a estratégia de CI/CD. O frontend deve permanecer portável, sem backend próprio obrigatório. Seleção de provedor não equivale a implantação: DNS, certificados, builds, isolamento de ambientes, configuração de Auth, rollback e contingência precisam ser configurados e testados; nenhum failover automático é presumido. Não utilizar dados reais antes dos controles de segurança e aprovação institucional.

O site oficial previsto é `gralia.com.br`; `app`, `demo`, `staging`, `docs`, `pesquisa` e `status` são subdomínios candidatos, não serviços já ativos. Até validação de DNS/HTTPS, preservar os endereços existentes do GitHub Pages.

## Identidade visual (D23)
**D23 — Identidade visual oficial.** Símbolo A — Gralha, aprovado pelo autor, com geometria original da proposta v0.2 preservada. Slogan oficial: **Conhecimento que cria raízes.** O Gral.ia Brand System v1.0 é a referência vigente, com wordmark, mascote B+C, paleta e tipografia Manrope/Inter preservados. A assinatura publicitária secundária “Seu aprendizado. Mais perto.” continua candidata. Não redesenhar ou substituir a marca sem autorização expressa. A aprovação não comprova implantação, registro no INPI, conformidade integral de acessibilidade ou validação de impressão. As propostas anteriores são históricas.

[Manual e matrizes oficiais](brand/README.md).

## UX e regras
Referência visual: pacote UX/UI de 26/11, paleta #102A43, #1D5FA7, #D3A547, #F5F8FC, #17212F; Manrope/Inter e mascote B+C. A adoção efetiva no código requer verificação. F01–F04 são fluxos de produto; D01 é percurso acadêmico de demonstração. Dados sintéticos e seleção fictícia só na demo. Nota pendente não é zero; frequência pendente não é falta. Professor escreve apenas na oferta atribuída; aluno lê apenas seus dados. Reserva deve impedir sobreposição no banco, com intervalos adjacentes permitidos. Aluno consulta disponibilidade sem dados de terceiros. Convenções acadêmicas não são regulamento oficial do CEDUP.

## Metodologia de conclusão (D24)
**D24 — Desenvolvimento agêntico supervisionado (temporário).** Até a entrega acadêmica, Igor atua como autor, Product Owner e supervisor técnico: define prioridades, valida comportamento, aprova integrações e autoriza publicação. Não há obrigação de escrever código ou assumir trechos de implementação. Codex lidera backend, banco e testes integrados; Antigravity lidera frontend, UX/UI e acessibilidade. Agentes auxiliares podem revisar e executar tarefas isoladas; OpenClaw/Hermes são experimentais e opcionais, sem novas assinaturas obrigatórias. Manter branches independentes, contratos, revisão cruzada e evidências por commit. A retomada da prática de programação será posterior à apresentação. Nenhuma integração de agentes é pré-requisito para entregar o núcleo.

Prioridade: integração e estabilização dos três módulos obrigatórios. Não expandir o escopo nesta fase.

## Evidências e governança
Decisão expressa do autor > cânone > decisões técnicas e GRF v4 > UX atual > trabalhos acadêmicos > legado. Em divergência, registrar decisão, atualizar requisito e teste. Separar demo, teste SQL local e teste Auth/API integrado. WCAG 2.2 AA/eMAG e LGPD são requisitos, não certificações. Pesquisa histórica: 34 registros brutos versus 29 no recorte V3; exclusões ainda não reconciliadas. Não publicar respostas individuais ou credenciais.

## Registro de alterações
- 17/11: secretaria adiada, biblioteca opcional, três módulos obrigatórios.
- 26/11: fluxogramas e pranchas atualizados para aluno, professor e reservas.
- 04/12: reconciliação RF/GRF, esclarecimento da infraestrutura técnica, referência visual e separação da pesquisa; atualização do README sem apagar coletor ou código.
- 05/12: domínio gralia.com.br adquirido pelo autor; Cloudflare Workers Static Assets principal, Vercel secundária e GitHub Pages contingência da demo. Decisão D22; ativação pendente.
- 07/12: símbolo A e slogan oficial confirmados pelo autor; Brand System v1.0 (D23); adoção no código e publicação a validar.
- 07/12: D24 formaliza a supervisão humana temporária; PR #11 integra o favicon oficial. Validação da publicação e integração funcional permanecem separadas.
