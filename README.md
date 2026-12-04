# Gral.ia — Portal acadêmico

Projeto Integrador do curso Técnico em Desenvolvimento de Sistemas do CEDUP Renato Ramos da Silva, Lages/SC. O Gral.ia complementa os sistemas institucionais existentes, sem substituir seus registros oficiais.

## Escopo da entrega final

- **Aluno:** disciplinas vinculadas, materiais, notas, frequência, agenda e consulta de espaços.
- **Professor:** ofertas atribuídas, materiais, avaliações, notas, frequência e reservas.
- **Reserva de salas e laboratórios:** disponibilidade, criação e cancelamento de reservas próprias pelo professor; prevenção atômica de conflitos.

Cadastros, ofertas, matrículas e permissões são infraestrutura de apoio; o administrador técnico não constitui um módulo de secretaria. Secretaria fica para evolução futura; biblioteca é opcional, fora do aceite obrigatório.

## Aplicação e documentação

A aplicação está em [prototipo-gralia/](./prototipo-gralia/), com React, TypeScript, Vite, Supabase Auth, PostgreSQL e Cypress. Vitest e testes SQL complementam a qualidade. Capacitor é a etapa Android posterior à validação do núcleo web.

- [README da aplicação](./prototipo-gralia/README.md)
- [Especificação funcional v4 (GRF)](./prototipo-gralia/docs/ESPECIFICACAO_GRALIA_v4.md)
- [Decisões técnicas](./prototipo-gralia/docs/DECISOES.md)
- [Instruções dos agentes](./AGENTS.md)
- [Consolidação de escopo](./docs/ESCOPO.md)

Use Node 24.x e npm 11+. Para iniciar a demonstração com dados fictícios, após conferir as instruções de instalação:

```sh
cd prototipo-gralia
npm ci
npm run dev:demo
```

O modo integrado utiliza `npm run dev:supabase` e exige configuração própria. A demo não comprova autenticação, RLS ou concorrência no servidor. Consulte o README da aplicação para testes, configuração e limitações; não trate requisitos aprovados como resultados de testes.

## Pesquisa e discovery

O formulário histórico continua preservado na raiz, inclusive para manter sua publicação existente.

- [Documentação do coletor de pesquisa](./docs/pesquisa/README_COLETOR.md)
- [Formulário](./index.html)
- [Apps Script](./Gralia_AppsScript.js)
- [Guia de implantação do coletor](./IMPLANTACAO.md)

A coleta investigou também gestão e biblioteca; esses perfis de pesquisa não ampliam o escopo obrigatório do produto.

## Contribuições e rastreabilidade

Consulte AGENTS.md antes de editar. Registre decisões, alterações, ambiente de teste e resultados por commit. Não publique dados acadêmicos reais, respostas identificáveis, tokens ou chaves privadas.

As metas de acessibilidade WCAG 2.2 AA/eMAG e os requisitos de proteção de dados exigem verificação, não constituem certificação.
