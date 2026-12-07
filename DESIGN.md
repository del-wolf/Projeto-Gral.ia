---
name: Gral.ia
colors:
  primary: "#1D5FA7"
  secondary: "#102A43"
  tertiary: "#D3A547"
  neutral: "#F5F8FC"
  text: "#17212F"
  white: "#FFFFFF"
typography:
  h1:
    fontFamily: Manrope
  body-md:
    fontFamily: Inter
rounded:
  sm: 8px
  md: 12px
  lg: 14px
spacing:
  sm: 10px
  md: 16px
  lg: 24px
---

# Gral.ia — contrato visual v1.0

## Overview

Portal acadêmico complementar para o ensino técnico. Conhecimento que cria raízes. A marca oficial D23 é o símbolo A — Gralha, com o mascote B+C. A referência acima é a identidade aprovada; valores de espaçamento/raio são síntese operacional do CSS atual, não nova aprovação gráfica. Convenção inspirada em [DESIGN.md](https://github.com/google-labs-code/design.md); não se afirma validação formal do esquema alpha.

## Colors

Paleta de marca: azul escuro #102A43, azul #1D5FA7, dourado #D3A547, fundo claro #F5F8FC, texto #17212F, branco #FFFFFF. Dourado é acento, não cor de texto sem medição. Símbolo oficial e suas variantes em docs/brand/. Brand System v1.0 no Drive prevalece. Não recolorir o mascote nem alterar geometria das matrizes.

### Estado observado do CSS (main 88fb06a)

| Token | Claro | Escuro |
|---|---|---|
| bg | #F5F8FC | #101C2A |
| surface | #FFFFFF | #17293B |
| text | #17212F | #EDF3FC |
| muted | #52657A | #B4C5D9 |
| border | #CED9E5 | #52677E |
| soft | #EDF3F9 | #223B52 |
| primary | #1D5FA7 | #286BB2 |
| danger | #A91F32 | #AD2F40 |
| focus | #066A92 | #8BDCF1 |
| success | #126044 | #A5E5C6 |

As cores observadas não são certificação WCAG nem autorização para trocar tokens. Conferir contraste textual 4,5:1 (texto normal), 3:1 (texto grande) e contraste não textual aplicável 3:1; medir fundo real, estados e ambos os temas. Registrar divergências com evidência e propor correções em PR separado.

## Typography

Manrope para títulos, Inter para UI; fallback system-ui. O CSS atual prioriza Inter e usa fontes locais/sistema; presença de arquivo ou carregamento das famílias ainda precisa ser verificada. Preservar escala e hierarquia existentes, português brasileiro, linguagem clara e textos que não dependem de cor.

## Layout and components

Reutilizar React, Tailwind, Radix e componentes atuais. Navegação por perfil, cartões, tabelas acadêmicas, formulários e diálogos. Layout responsivo; largura de 320 CSS px, zoom e teclado são gates. Campos atuais têm altura mínima de 46px; alvo mínimo WCAG 2.2 deve ser auditado em todos os controles aplicáveis. Não esconder foco, mensagens de erro, zero ou pendência. Tabelas: semântica, cabeçalhos e rolagem localizada quando necessária.

## Motion and states

Animação funcional e discreta; respeitar prefers-reduced-motion. Preservar loading, vazio, erro, sucesso, acesso negado e sessão expirada. Não sinalizar sucesso antes da persistência. Diferenciar zero e nota pendente, presença/falta/pendência.

## Do's and Don'ts

- Seguir D23 e os módulos obrigatórios de aluno, professor e reserva de salas.
- Auditar com Chrome DevTools/axe/Cypress e inspeção manual; ausência de violações automáticas não comprova conformidade.
- Usar Extract DESIGN.md somente para gerar relatório de divergências em arquivo separado. Não substituir este contrato.
- Usar Impeccable, Emil e Jakub para crítica pontual. Sem glassmorphism, nova paleta, biblioteca de animação ou reformulação global por iniciativa dos agentes.
- Consultar shadcn como referência; não instalar componentes/dependências sem aprovação e teste.
- Sem dados reais, segredos, páginas autenticadas de terceiros ou gravação em serviços remotos durante auditorias.
