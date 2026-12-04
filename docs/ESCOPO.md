# Cânone de escopo e consolidação documental

Revisão 1.1 — 04/12/2026. Consolidação da decisão de 17/11/2026 e da especificação v4. Não representa comprovação de implementação.

## Escopo obrigatório
Aluno, professor e reserva de salas/laboratórios. Secretaria futura; biblioteca opcional. Admin técnico mínimo, catálogo, ofertas e matrículas são apoio e não constituem secretaria.

## Matriz vigente
A referência funcional é [GRF v4](../prototipo-gralia/docs/ESPECIFICACAO_GRALIA_v4.md). Não renumerar requisitos históricos.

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
React, TypeScript, Vite, Supabase Auth/API, PostgreSQL/RLS, Cypress, Vitest e Git/GitHub. Node para ferramentas; sem API própria obrigatória. Capacitor posterior ao núcleo web. Hospedagem definitiva a validar (não confundir proposta Vercel/Cloudflare com deploy confirmado). O pacote e lockfile determinam versões efetivas. Não usar stack antiga MySQL/Drizzle/tRPC como referência de implementação.

## UX e regras
Referência visual: pacote UX/UI de 26/11, paleta #102A43, #1D5FA7, #D3A547, #F5F8FC, #17212F; Manrope/Inter e mascote B+C. A adoção efetiva no código requer verificação. F01–F04 são fluxos de produto; D01 é percurso acadêmico de demonstração. Dados sintéticos e seleção fictícia só na demo. Nota pendente não é zero; frequência pendente não é falta. Professor escreve apenas na oferta atribuída; aluno lê apenas seus dados. Reserva deve impedir sobreposição no banco, com intervalos adjacentes permitidos. Aluno consulta disponibilidade sem dados de terceiros. Convenções acadêmicas não são regulamento oficial do CEDUP.

## Evidências e governança
Decisão expressa do autor > cânone > decisões técnicas e GRF v4 > UX atual > trabalhos acadêmicos > legado. Em divergência, registrar decisão, atualizar requisito e teste. Separar demo, teste SQL local e teste Auth/API integrado. WCAG 2.2 AA/eMAG e LGPD são requisitos, não certificações. Pesquisa histórica: 34 registros brutos versus 29 no recorte V3; exclusões ainda não reconciliadas. Não publicar respostas individuais ou credenciais.

## Registro de alterações
- 17/11: secretaria adiada, biblioteca opcional, três módulos obrigatórios.
- 26/11: fluxogramas e pranchas atualizados para aluno, professor e reservas.
- 04/12: reconciliação RF/GRF, esclarecimento da infraestrutura técnica, referência visual e separação da pesquisa; atualização do README sem apagar coletor ou código.
