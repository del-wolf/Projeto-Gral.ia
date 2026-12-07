---
name: gralia-presentation-director
description: Planejar, criar, animar, revisar ou exportar apresentações acadêmicas e técnicas do Gral.ia; coordenar habilidades de slides, narrativa, identidade visual e validação.
---

# Gral.ia Presentation Director

## Fontes obrigatórias
Leia AGENTS.md, docs/ESCOPO.md, docs/DECISOES.md e docs/brand/README.md. Confira o estado do código, commit e evidências antes de afirmar implementação. Não invente funcionalidades, resultados, métricas, testes ou telas. Distinga implementado, planejado e opcional. Autor: Igor Felipe Wolff; instituição: CEDUP Renato Ramos da Silva. Use o professor responsável pela atividade apenas se confirmado.

## Direção visual
Use os ativos oficiais do Brand System, slogan "Conhecimento que cria raízes.", símbolo aprovado e mascote aprovado; não redesenhe a marca. Preserve a paleta e tipografia oficiais, português brasileiro, contraste, acessibilidade e legibilidade em projeção. Prefira composição 16:9, uma mensagem por slide, evidências reais com dados sintéticos e notas do apresentador. Evite cards repetitivos, enfeites genéricos e excesso de texto.

## Orquestração
- Narrativa: problema, solução, escopo, demonstração, arquitetura, evidências e conclusão, ajustados ao trabalho.
- HTML animado: frontend-slides ou Slidev; use anim-slides para diagramas e animações com propósito, respeitando prefers-reduced-motion. Só use GSAP, Motion ou outras dependências em projeto isolado de apresentação quando necessário.
- PPTX editável: ppt-master ou pptx; aplique pptx-motion-lite em uma cópia, sem substituir original, para transições e revelações nativas.
- Direção artística: frontend-design; preserve a identidade oficial acima de preferências genéricas.
- Vídeo opcional: remotion-best-practices; não substitua o deck navegável por vídeo.
- Qualidade: slide-design, renderização e revisão visual de cada slide, verificação de overflow, contraste, navegação e fontes.
- Se uma skill não estiver disponível, reporte isso e use a alternativa existente; não afirme instalação ou execução sem verificar.

## Entrega
Separe a apresentação do app. Não altere app, banco, segredos, deploy ou workflows para produzir slides. Prepare HTML offline quando solicitado, PPTX editável quando possível e PDF estático como contingência. Não prometa que exportar HTML preservará animações nativas. Teste o deck em tela cheia e em modo offline; confira PPTX no PowerPoint quando disponível. Documente os formatos, fontes, limitações e testes de fato executados. Não use dados pessoais reais em capturas.
