# Evidências de controle de versão

**Gral.ia · Projeto Integrador · Igor Felipe Wolff · CEDUP Renato Ramos da Silva**

A atividade pede evidência do uso de controle de versão **ao longo do desenvolvimento**. Os marcos abaixo abrem os registros reais do GitHub. O histórico inclui a pesquisa, a distribuição das fontes, a definição de escopo e a promoção do produto à branch principal.

| Data | O que mudou | Evidência |
| --- | --- | --- |
| 16/09/2026 | O projeto começou a versionar os arquivos e publicou o formulário como página inicial. | [Primeiro commit](https://github.com/del-wolf/Projeto-Gral.ia/commit/c8f9c815164f06e52ecb90294443b9f851c4bb4e) · [Entrada pública do formulário](https://github.com/del-wolf/Projeto-Gral.ia/commit/dcdac77372a341da59457f435bd7566575ce1b53) |
| 23/09/2026 | O coletor recebeu mudanças no formulário e na integração com Apps Script. | [Diferenças da etapa de pesquisa](https://github.com/del-wolf/Projeto-Gral.ia/compare/dcdac77372a341da59457f435bd7566575ce1b53...62fdc2f684ccf2796e906f26dbef6c829509a1bd) |
| 17/11/2026 | A versão 0.1.0 entrou no histórico com React, migrações, testes e manifesto de dependências. | [Commit das fontes](https://github.com/del-wolf/Projeto-Gral.ia/commit/e589d0c86931ac8a0b17a9fdc8d6caeacfa15e41) |
| 24/11/2026 | O projeto documentou o contrato entre frontend e banco e a divisão do trabalho entre Igor e os agentes. | [Commit do processo de desenvolvimento](https://github.com/del-wolf/Projeto-Gral.ia/commit/9642408bd933815ec751d85ed6fd8f2c7c7d8ccd) |
| 04/12/2026 | O PR #1 levou o guia dos agentes e as fontes à `main`. O cânone reconciliou a especificação com os três módulos obrigatórios. | [PR #1](https://github.com/del-wolf/Projeto-Gral.ia/pull/1) · [Merge](https://github.com/del-wolf/Projeto-Gral.ia/commit/5e808ab14cf695ac21cc22f98acf02765b5c42ac) · [Escopo e requisitos GRF](https://github.com/del-wolf/Projeto-Gral.ia/commit/a1666f7413feb22fe9c020ded0d1e8246a22ab5e) |
| 04/12/2026 | O pacote passou para a raiz, o formulário foi preservado em `pesquisa/` e a demonstração ganhou um endereço próprio. | [Commit da reorganização](https://github.com/del-wolf/Projeto-Gral.ia/commit/3aba6cae0dba5b58c5be1b820e8fb14c2ed5de98) · [PR #2 e arquivos alterados](https://github.com/del-wolf/Projeto-Gral.ia/pull/2/files) |

## Roteiro para a apresentação

1. Abra o **primeiro commit** e mostre a data e o autor que o GitHub registra. Depois, abra o commit das fontes de novembro e localize a aplicação, o banco e os testes.
2. No **PR #2**, mostre **Commits** para explicar a sequência de trabalho. Em **Files changed**, abra um arquivo movido e uma alteração de conteúdo. O Git permite seguir a origem dos dois.
3. Abra a **versão de desenvolvimento**, confira sua identificação no manifesto e mostre o resultado na demonstração. O site usa dados fictícios do navegador. Uma demonstração de autenticação ou das políticas do banco exige o ambiente integrado.

[Commits da main](https://github.com/del-wolf/Projeto-Gral.ia/commits/main/) · [Versões publicadas](https://github.com/del-wolf/Projeto-Gral.ia/releases) · [Manifesto atual](../package.json) · [Demonstração](https://del-wolf.github.io/Projeto-Gral.ia/demonstracao/)

## Verificação da versão 0.2.0-dev.1

Na preparação do PR #2, o Vitest aprovou **36 de 36 testes**. O ESLint, a conferência de tipos e a compilação dos modos de demonstração e Supabase terminaram com sucesso.

O Chromium executou oito verificações na cópia local dos arquivos do Pages. Entre elas, o professor lançou nota zero, o aluno correto leu a nota após recarregar o boletim, uma reserva persistiu e pôde ser cancelada, e a página coube em uma tela de 360 px. O navegador abriu o formulário histórico sem enviar respostas. Esses resultados descrevem o ambiente de demonstração. A validação de Auth e das permissões em um projeto Supabase tem [roteiro próprio](TESTES_SUPABASE_E2E.md).

Após o merge, o GitHub criou a [pré-versão v0.2.0-dev.1](https://github.com/del-wolf/Projeto-Gral.ia/releases/tag/v0.2.0-dev.1) no [commit 1685152](https://github.com/del-wolf/Projeto-Gral.ia/commit/168515253e72953d030b9c9ec2b13831ca1321dc). A [verificação da versão](https://github.com/del-wolf/Projeto-Gral.ia/actions/runs/47445673353) e a [publicação no Pages](https://github.com/del-wolf/Projeto-Gral.ia/actions/runs/47445671986) terminaram com sucesso. As oito verificações também passaram no Chromium com os arquivos obtidos do endereço público por HTTPS.

[Baixar o resumo para a banca em PDF](evidencias/versionamento/Gralia_Evidencias_de_Versionamento.pdf) · [Resultados do navegador e identificação dos arquivos publicados](evidencias/versionamento/v0.2.0-dev.1.json)

## Reproduzir a consulta no Git

Execute na raiz de um clone. O histórico do formulário acompanha sua mudança de pasta.

```sh
git fetch --tags origin
git log --graph --decorate --oneline origin/main
git log --follow --oneline -- pesquisa/index.html
git show --stat 3aba6cae0dba5b58c5be1b820e8fb14c2ed5de98
```

## Registrar as próximas entregas

Faça commits por mudança que possa ser explicada e revisada. No PR, registre o requisito ou problema, a alteração, o ambiente de teste, o resultado observado e o que falta verificar. O histórico abrange a interface, as regras de domínio, as migrações, os dados sintéticos, os testes, a documentação e os arquivos que publicam a demonstração. Credenciais e respostas individuais da pesquisa ficam fora do Git.

Ao preparar uma versão, atualize `package.json`, `package-lock.json` e o [histórico de versões](../CHANGELOG.md). Recompile a demonstração com `npm run build:pages` quando houver mudanças visíveis. Vincule a tag e as notas de versão ao commit integrado. Consulte o [guia de execução](EXECUCAO.md) para distinguir a evidência da demo, do SQL local e do Supabase integrado.

## Próxima etapa de infraestrutura (D22)

**Domínio oficial adquirido:** `gralia.com.br`. Hospedagem principal: **Cloudflare Workers Static Assets** (frontend estático React/Vite), com Cloudflare DNS, CDN e HTTPS. **Vercel** é hospedagem secundária; **GitHub Pages** permanece contingência da demo sintética. Backend: Supabase Auth/Data API + PostgreSQL/RLS; região São Paulo (`sa-east-1`) preferencial, a confirmar na instância. GitHub Actions é a estratégia de CI/CD. O frontend deve permanecer portável, sem backend próprio obrigatório. Seleção de provedor não equivale a implantação: DNS, certificados, builds, isolamento de ambientes, configuração de Auth, rollback e contingência precisam ser configurados e testados; nenhum failover automático é presumido. Não utilizar dados reais antes dos controles de segurança e aprovação institucional.

A decisão documental não cria versão do software, não substitui as evidências existentes e não comprova implantação. Cada futuro deploy deve identificar commit, digest, provedor, domínio, modo demo/integrado, resultado de smoke tests e procedimento de rollback.
