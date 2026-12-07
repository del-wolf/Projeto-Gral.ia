# Gral.ia — Portal acadêmico

O Gral.ia reúne disciplinas, materiais, notas, frequência e reserva de espaços em um portal para alunos e professores. É o Projeto Integrador de **Igor Felipe Wolff**, do curso Técnico em Desenvolvimento de Sistemas do CEDUP Renato Ramos da Silva, em Lages/SC. A proposta complementa os registros oficiais da instituição.

[Página do projeto](https://del-wolf.github.io/Projeto-Gral.ia/) · [Abrir demonstração](https://del-wolf.github.io/Projeto-Gral.ia/demonstracao/) · [Evidências para a apresentação](docs/VERSIONAMENTO.md) · [Escopo aprovado](docs/ESCOPO.md)

## Identidade visual

**Conhecimento que cria raízes.** Símbolo oficial A — Gralha e mascote B+C preservado. [Brand System v1.0](docs/brand/README.md) · [Decisão D23](docs/DECISOES.md).

## Domínio e hospedagem

**Domínio oficial adquirido:** `gralia.com.br`. Hospedagem principal: **Cloudflare Workers Static Assets** (frontend estático React/Vite), com Cloudflare DNS, CDN e HTTPS. **Vercel** é hospedagem secundária; **GitHub Pages** permanece contingência da demo sintética. Backend: Supabase Auth/Data API + PostgreSQL/RLS; região São Paulo (`sa-east-1`) preferencial, a confirmar na instância. GitHub Actions é a estratégia de CI/CD. O frontend deve permanecer portável, sem backend próprio obrigatório. Seleção de provedor não equivale a implantação: DNS, certificados, builds, isolamento de ambientes, configuração de Auth, rollback e contingência precisam ser configurados e testados; nenhum failover automático é presumido. Não utilizar dados reais antes dos controles de segurança e aprovação institucional.

Os links GitHub Pages acima continuam sendo as referências públicas já registradas até validação do domínio próprio. Consulte [cânone](docs/ESCOPO.md) e [decisão D22](docs/DECISOES.md).

## Entrega do projeto

| Área | O que atende |
| --- | --- |
| Aluno | Consulta disciplinas, materiais, notas, frequência, agenda e disponibilidade de salas. |
| Professor | Acompanha suas ofertas de disciplina, publica materiais e registra avaliações, notas e frequência. |
| Reserva de salas e laboratórios | Permite ao professor criar e cancelar suas reservas. O banco aplica a regra de conflito entre horários da mesma sala. |

Turmas, ofertas, matrículas e permissões sustentam essas três áreas. Secretaria está prevista para uma etapa futura. Biblioteca é opcional. O Android com Capacitor vem após a validação do núcleo web.

## Código e execução

| Caminho | Conteúdo |
| --- | --- |
| [app/src](app/src/) | Interface em React e TypeScript, regras de domínio e adaptadores de dados. |
| [supabase](supabase/) | PostgreSQL, migrações SQL, políticas de acesso por linha e testes de banco. |
| [cypress](cypress/) | Testes de navegador nos modos de demonstração e integrado. Os testes unitários com Vitest acompanham os fontes. |
| [docs](docs/) | Requisitos, decisões, testes e documentação acadêmica. |
| [pesquisa](pesquisa/) | Coletor histórico de UX e integração com Apps Script. |

Use Node 24.x e npm 11 ou superior. A partir da raiz do clone, abra a demonstração local com dados fictícios.

```sh
npm ci
npm run dev:demo
```

Para o modo integrado, configure a URL e a chave publicável da sua instância de desenvolvimento e use `npm run dev:supabase`. O projeto guarda as migrações e o código de integração no Git. Credenciais e registros individuais ficam nos ambientes apropriados. [Guia de execução e testes](docs/EXECUCAO.md) · [Roteiro de integração com Supabase](docs/TESTES_SUPABASE_E2E.md)

O GitHub Pages serve os arquivos estáticos da raiz. O comando `npm run build:pages` recompila a demonstração em `demonstracao/`. Essa pasta é versionada para que cada entrega pública possa ser associada aos fontes que a geraram.

## Desenvolvimento e evidências

A branch de integração é `main`. Cada mudança indica o requisito ou problema, os arquivos afetados, a verificação realizada e o ambiente usado. Até a entrega acadêmica, Igor supervisiona e aprova as entregas; Codex implementa domínio e banco, e Antigravity implementa a interface (D24). [Integração final](docs/pipeline/INTEGRACAO_FINAL.md). [AGENTS.md](AGENTS.md) · [Especificação GRF v4](docs/ESPECIFICACAO_GRALIA_v4.md) · [Decisões técnicas](docs/DECISOES.md)

O registro de testes identifica o que foi observado na demonstração, no PostgreSQL local e na integração com Auth e API. WCAG 2.2 AA, eMAG e proteção de dados orientam a implementação e as verificações. [Estado da implementação](docs/STATUS_IMPLEMENTACAO.md)

A pesquisa de UX que originou o projeto segue disponível em seu próprio endereço. [Formulário](https://del-wolf.github.io/Projeto-Gral.ia/pesquisa/) · [Documentação do coletor](docs/pesquisa/README_COLETOR.md)
