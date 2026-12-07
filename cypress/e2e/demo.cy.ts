/// <reference types="cypress" />
import type { Repository, State } from '../../app/src/domain/types'

type DemoHook = { repo: Repository; reset: () => Promise<void> }
const hook = () => cy.window().its('__graliaTest').should('exist') as Cypress.Chainable<DemoHook>
const control = (label: string) => cy.contains('label', label).then(($label) => {
  const id = $label.attr('for')
  return id ? cy.get(`#${id}`) : cy.wrap($label).find('input,select,textarea')
})
const login = (alias = 'ADMIN-QA') => {
  control('Conta de teste').select(alias)
  cy.contains('button', 'Entrar na demonstração').click()
  cy.contains('button', 'Sair').should('be.visible')
}
const search = (matricula = 'QA2026001') => {
  control('Matrícula do aluno').clear().type(matricula)
  cy.contains('button', 'Buscar aluno').click()
}
const targetRows = (state: State) => {
  const student = state.alunos.find((item) => item.matricula === 'QA2026001')!
  const offer = state.ofertas_disciplina.find((item) => item.codigo === 'OF-TEST-3A')!
  return state.matriculas.filter((item) => item.aluno_id === student.id && item.oferta_id === offer.id && item.status === 'ativa')
}
const selectOffer = (code = 'OF-TEST-3A') => {
  cy.contains('label', code).find('input[type="checkbox"]').check()
  return cy.contains('label', code).find('input[type="checkbox"]').should('be.checked')
}

describe('Gral.ia — fluxos reais da demonstração local', () => {
  beforeEach(() => {
    cy.clock(new Date('2026-11-16T12:00:00Z').getTime(), ['Date'])
    cy.visit('/')
    hook().then((test) => test.reset())
    cy.reload()
  })

  it('CT-GR-001 matrícula válida: persiste exatamente um vínculo e limpa a seleção', () => {
    cy.screenshot('apresentacao/entrada-gralia', {capture:'fullPage'})
    login()
    cy.screenshot('apresentacao/visao-geral-admin', {capture:'fullPage'})
    cy.contains('a', 'Matrículas').click()
    hook().then((test) => test.repo.read()).then((state) => expect(targetRows(state)).to.have.length(0))
    search()
    cy.contains('Aluno Teste A').should('be.visible')
    selectOffer()
    cy.contains('button', 'Registrar matrícula').click()
    cy.get('[role="status"]').should('contain.text', 'Matrícula')
    control('Matrícula do aluno').should('have.value', '')
    cy.get('input[type="checkbox"]:checked').should('have.length', 0)
    hook().then((test) => test.repo.read()).then((state) => expect(targetRows(state)).to.have.length(1))
    cy.reload()
    search()
    cy.get('[data-testid="enrollment-list"]').should('contain.text', 'OF-TEST-3A')
    hook().then((test) => test.repo.read()).then((state) => expect(targetRows(state)).to.have.length(1))
    cy.screenshot('CT-GR-001/matricula-persistida', { capture: 'fullPage' })
    hook().then((test) => test.repo.read()).then((state) => cy.task('recordCase', {
      id: 'CT-GR-001', titulo: 'Matricular aluno em uma oferta válida', objetivo: 'Confirmar persistência de exatamente um vínculo ativo.',
      pre_condicoes: 'Fixture 1.0 restaurada independentemente; ADMIN-QA ativo; par começa com zero vínculos.', dados: { matricula: 'QA2026001', oferta: 'OF-TEST-3A' },
      passos: ['Entrar como ADMIN-QA', 'Buscar aluno', 'Selecionar OF-TEST-3A', 'Registrar uma vez', 'Conferir anúncio e limpeza', 'Recarregar e consultar repositório independentemente'],
      esperado: { vinculos_ativos: 1, selecao_limpa: true, persistencia_apos_recarga: true },
      observado: { vinculos_ativos: targetRows(state).length, anuncio_e_limpeza: 'verificados por assertions Cypress', recarga_e_lista: 'verificadas por assertions Cypress' },
      status: 'APROVADO — demo local', prioridade: 'Alta', severidade: null, ambiente: 'Cypress demo; localStorage; Electron headless; detalhes em ambiente.json', responsavel: 'Execução automatizada Codex; autoria Igor Felipe Wolff', evidencia: 'screenshots/demo.cy.ts/CT-GR-001/matricula-persistida.png',
    }))
  })

  it('CT-GR-002 nenhuma oferta: botão desabilitado, ajuda e zero chamadas de criação', () => {
    login()
    cy.contains('a', 'Matrículas').click()
    hook().then((test) => cy.spy(test.repo, 'enroll').as('enroll'))
    search()
    cy.contains('Aluno Teste A').should('be.visible')
    cy.contains('button', 'Registrar matrícula').should('be.disabled')
    cy.contains(/selecione.*oferta/i).should('be.visible')
    cy.get('@enroll').should('not.have.been.called')
    hook().then((test) => test.repo.read()).then((state) => {
      expect(targetRows(state)).to.have.length(0)
      expect(state.matriculas).to.have.length(2)
    })
    cy.screenshot('CT-GR-002/sem-oferta-selecionada', { capture: 'fullPage' })
    hook().then((test) => test.repo.read()).then((state) => cy.get('@enroll').its('callCount').then((count) => cy.task('recordCase', {
      id: 'CT-GR-002', titulo: 'Bloquear matrícula sem oferta selecionada', objetivo: 'Impedir envio pela UI sem criar vínculos.',
      pre_condicoes: 'Fixture 1.0 restaurada independentemente; ADMIN-QA ativo; par começa com zero vínculos.', dados: { matricula: 'QA2026001', ofertaIds: [] },
      passos: ['Entrar como ADMIN-QA', 'Buscar aluno', 'Manter seleção vazia', 'Conferir botão desabilitado e instrução', 'Contar chamadas do repositório e vínculos'],
      esperado: { novas_matriculas: 0, chamadas_criacao_pela_tela: 0, botao_desabilitado: true },
      observado: { vinculos_ativos_par_alvo: targetRows(state).length, total_matriculas: state.matriculas.length, chamadas_criacao_pela_tela: count, botao_e_instrucao: 'verificados por assertions Cypress' },
      status: 'APROVADO — UI demo local; rejeição vazia do serviço é teste unitário separado; RPC requer integração', prioridade: 'Alta', severidade: null, ambiente: 'Cypress demo; localStorage; Electron headless; detalhes em ambiente.json', responsavel: 'Execução automatizada Codex; autoria Igor Felipe Wolff', evidencia: 'screenshots/demo.cy.ts/CT-GR-002/sem-oferta-selecionada.png',
    })))
  })

  it('CT-GR-004 e CT-GR-005 mudança da busca invalida aluno e seleção anteriores', () => {
    login()
    cy.contains('a', 'Matrículas').click()
    search()
    selectOffer()
    control('Matrícula do aluno').clear().type('QA9999999')
    cy.contains('button', 'Registrar matrícula').should('be.disabled')
    cy.get('input[type="checkbox"]:checked').should('have.length', 0)
    cy.contains('button', 'Buscar aluno').click()
    cy.contains(/não encontrado|nenhum aluno/i).should('be.visible')
    hook().then((test) => test.repo.read()).then((state) => expect(targetRows(state)).to.have.length(0))
  })

  it('CT-GR-034 erro de armazenamento preserva formulário e não anuncia sucesso', () => {
    login()
    cy.contains('a', 'Matrículas').click()
    search()
    selectOffer()
    cy.window().then((win) => {
      const original = win.Storage.prototype.setItem
      cy.stub(win.Storage.prototype, 'setItem').callsFake(function (this: Storage, key: string, value: string) {
        if (key === 'gralia.demo.state.v1') throw new DOMException('Falha controlada de quota', 'QuotaExceededError')
        return original.call(this, key, value)
      }).as('storageFailure')
    })
    cy.contains('button', 'Registrar matrícula').click()
    cy.get('[role="alert"]').should('be.visible')
    control('Matrícula do aluno').should('have.value', 'QA2026001')
    cy.get('input[type="checkbox"]:checked').should('have.length', 1)
    hook().then((test) => test.repo.read()).then((state) => expect(targetRows(state)).to.have.length(0))
  })

  it('CT-GR-006 e CT-GR-027 aluno recebe acesso negado ao endereço admin e logout encerra sessão', () => {
    login('ALUNO-A')
    cy.visit('/#/matriculas')
    cy.contains(/acesso negado/i).should('be.visible')
    cy.contains('button', 'Sair').click()
    cy.contains('button', 'Entrar na demonstração').should('be.visible')
    cy.reload()
    cy.contains('button', 'Entrar na demonstração').should('be.visible')
  })

  it('CT-GR-029 aluno A e B recebem apenas as próprias ofertas', () => {
    login('ALUNO-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('h2', 'Programação Web').should('be.visible')
    cy.contains('Banco de Dados').should('not.exist')
    cy.contains('button', 'Sair').click()
    login('ALUNO-B')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('h2', 'Banco de Dados').should('be.visible')
    cy.contains('Programação Web').should('not.exist')
  })

  it('CT-GR-004 respostas invertidas não restauram um aluno obsoleto', () => {
    login()
    cy.contains('a', 'Matrículas').click()
    let releaseOld: (() => void) | undefined
    hook().then((test) => {
      const original = test.repo.findStudent.bind(test.repo)
      cy.stub(test.repo, 'findStudent').callsFake(async (query: string) => {
        if (query === 'QA2026001') await new Promise<void>((resolve) => { releaseOld = resolve })
        return original(query)
      })
    })
    search()
    control('Matrícula do aluno').clear().type('QA9999999')
    cy.contains('button', 'Buscar aluno').click()
    cy.contains(/nenhum aluno encontrado/i).should('be.visible')
    cy.then(() => { expect(releaseOld).to.be.a('function'); releaseOld!() })
    cy.contains(/nenhum aluno encontrado/i).should('be.visible')
    cy.contains('button', 'Registrar matrícula').should('be.disabled')
    cy.get('.student-result').should('not.exist')
  })

  it('CT-GR-013/015 zero completa a média e a nota decimal persiste após recarga', () => {
    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.get('[data-testid="grade-average"]').should('contain.text', 'Média parcial: 7,33')
    cy.get('form[aria-label="Lançar ou editar nota"]').within(() => {
      control('Aluno para nota').select('Aluno Teste A')
      control('Avaliação').select('A3-PWEB')
      control('Nota (0 a 10)').type('0')
      cy.contains('button', 'Salvar').click()
    })
    cy.get('[data-testid="grade-average"]').should('contain.text', 'Média completa: 5,50')
    cy.reload()
    cy.get('[data-testid="grade-average"]').should('contain.text', 'Média completa: 5,50')
    cy.get('form[aria-label="Lançar ou editar nota"]').within(() => {
      control('Aluno para nota').select('Aluno Teste A')
      control('Avaliação').select('A3-PWEB')
      control('Nota (0 a 10)').type('8,75')
      cy.contains('button', 'Salvar').click()
    })
    cy.reload()
    cy.contains('tr', 'A3-PWEB').should('contain.text', '8,75')
    cy.screenshot('CT-GR-013/nota-decimal-persistida', { capture: 'fullPage' })
  })

  it('CT-GR-017/018 professor lança presença pendente sem duplicar registros', () => {
    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.get('[data-testid="attendance-summary"]').should('contain.text', '1 presença(s) · 1 falta(s) · 1 pendência(s)').and('contain.text', '50,00%')
    cy.get('form[aria-label="Registrar ou editar frequência"]').within(() => {
      control('Aluno para frequência').select('Aluno Teste A')
      control('Aula').select('a9f97c79-dea4-57f9-af94-bd299583ce9b')
      control('Presença ou falta').select('presente')
      cy.contains('button', 'Salvar').click()
    })
    cy.get('[data-testid="attendance-summary"]').should('contain.text', '2 presença(s) · 1 falta(s) · 0 pendência(s)').and('contain.text', '66,67%')
    cy.reload()
    cy.get('[data-testid="attendance-summary"]').should('contain.text', '66,67%')
    hook().then((test) => test.repo.read()).then((state) => expect(state.frequencias.filter((item) => item.aula_id === 'a9f97c79-dea4-57f9-af94-bd299583ce9b')).to.have.length(1))
  })

  it('CT-GR-020/041 material e avaliação aparecem na oferta do aluno correto', () => {
    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.get('form[aria-label="Publicar material"]').within(() => {
      control('Título do material').type('Guia de estudo sintético')
      control('URL do material').clear().type('https://example.test/guia', { delay: 30 }).should('have.value', 'https://example.test/guia')
      cy.contains('button', 'Salvar').click()
    })
    cy.contains('a', 'Guia de estudo sintético').should('have.attr', 'href', 'https://example.test/guia')
    cy.get('form[aria-label="Criar avaliação"]').within(() => {
      control('Título da avaliação').type('Avaliação sintética agendada')
      control('Data da avaliação').type('2026-11-20')
      cy.contains('button', 'Salvar').click()
    })
    cy.contains('button', 'Sair').click()
    login('ALUNO-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('a', 'Guia de estudo sintético').should('be.visible')
    cy.get('[aria-labelledby="agenda-title"]').should('contain.text', 'Avaliação sintética agendada')
    cy.contains('button', 'Sair').click()
    login('ALUNO-B')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('Guia de estudo sintético').should('not.exist')
    cy.contains('Avaliação sintética agendada').should('not.exist')
  })

  it('CT-GR-021/022/023/025 reserva persiste, rejeita conflito, permite adjacência e cancela', () => {
    login('PROF-A')
    cy.contains('a', 'Salas e laboratórios').click()
    const reserve = (start: string, end: string, reason: string) => {
      cy.get('form[aria-label="Criar reserva"]').within(() => {
        control('Ambiente da reserva').select('Laboratório 02')
        control('Data da reserva').clear().type('2026-11-20')
        control('Início').clear().type(start)
        control('Fim').clear().type(end)
        control('Motivo da reserva').clear().type(reason)
        cy.contains('button', 'Registrar reserva').click()
      })
    }
    reserve('14:00', '15:00', 'Aula sintética E2E')
    cy.get('[role="status"]').should('contain.text', 'Reserva registrada')
    cy.reload()
    cy.get('[data-testid="reservation-list"]').should('contain.text', 'Aula sintética E2E')
    reserve('14:30', '15:30', 'Conflito sintético')
    cy.get('[role="alert"]').should('be.visible')
    cy.get('[data-testid="reservation-list"]').should('not.contain.text', 'Conflito sintético')
    reserve('15:00', '16:00', 'Aula adjacente E2E')
    cy.get('[data-testid="reservation-list"]').should('contain.text', 'Aula adjacente E2E')
    cy.contains('[data-testid="reservation-list"] article', 'Aula sintética E2E').within(() => cy.contains('button', 'Cancelar reserva').click())
    cy.contains('[data-testid="reservation-list"] article', 'Aula sintética E2E').should('contain.text', 'Cancelada')
    cy.screenshot('CT-GR-021/reservas-persistidas', { capture: 'fullPage' })
  })

  it('CT-GR-035/037 reset confirma, preserva outras chaves e devolve foco ao cancelar', () => {
    login()
    cy.window().then((win) => win.localStorage.setItem('outra-aplicacao', 'preservar'))
    cy.contains('button', 'Restaurar demonstração').as('reset').focus().click()
    cy.get('[role="dialog"]').should('be.visible')
    cy.focused().should('be.visible')
    cy.get('[role="dialog"]').within(() => cy.contains('button', 'Manter alterações').click())
    cy.get('@reset').should('have.focus')
    cy.contains('button', 'Sair').should('be.visible')
    cy.get('@reset').click()
    cy.get('[role="dialog"]').within(() => cy.contains('button', 'Restaurar dados').click())
    cy.contains('button', 'Entrar na demonstração').should('be.visible')
    cy.window().then((win) => expect(win.localStorage.getItem('outra-aplicacao')).to.equal('preservar'))
  })

  it('CT-GR-038 reflow 320px mantém matrícula operável', () => {
    cy.viewport(320, 800)
    login()
    cy.contains('a', 'Matrículas').click()
    search()
    selectOffer()
    cy.contains('button', 'Registrar matrícula').should('be.visible').and('be.enabled').click()
    cy.get('[role="status"]').should('contain.text', 'Matrícula')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(321))
    cy.screenshot('CT-GR-038/matricula-320px', { capture: 'fullPage' })
  })

  it('CT-GR-013/014/034 erro no lançamento de nota preserva campos; zero lançado aparece no boletim do aluno após recarga', () => {
    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('tr', 'A3-PWEB')
      .should('have.attr', 'data-grade-state', 'pending')
      .and('contain.text', 'Pendente')
      .and('not.contain.text', '0,00')

    // 1. Entrada inválida (> 10) conserva seleções e valor digitado sem anunciar sucesso
    cy.get('form[aria-label="Lançar ou editar nota"]').within(() => {
      control('Aluno para nota').select('Aluno Teste A')
      control('Avaliação').select('A3-PWEB')
      cy.get('[data-testid="grade-selection-status"]').should('contain.text', 'Pendente')
      control('Nota (0 a 10)').type('11')
      cy.contains('button', 'Salvar').click()
      cy.get('[role="alert"]').should('be.visible').and('contain.text', '0 e 10')
      control('Nota (0 a 10)').should('have.value', '11').and('have.attr', 'aria-invalid', 'true')
      control('Aluno para nota').find('option:selected').should('contain.text', 'Aluno Teste A')
      control('Avaliação').find('option:selected').should('contain.text', 'A3-PWEB')
    })
    cy.contains('tr', 'A3-PWEB').should('have.attr', 'data-grade-state', 'pending')

    // 2. Falha de armazenamento ao tentar lançar 0 conserva valor digitado e não altera o boletim
    cy.window().then((win) => {
      const original = win.Storage.prototype.setItem
      cy.stub(win.Storage.prototype, 'setItem').callsFake(function (this: Storage, key: string, value: string) {
        if (key === 'gralia.demo.state.v1') throw new DOMException('Falha controlada de quota', 'QuotaExceededError')
        return original.call(this, key, value)
      }).as('gradeStorageFailure')
    })
    cy.get('form[aria-label="Lançar ou editar nota"]').within(() => {
      control('Nota (0 a 10)').clear().type('0')
      cy.get('[role="alert"]').should('not.exist')
      control('Nota (0 a 10)').should('have.attr', 'aria-invalid', 'false')
      cy.contains('button', 'Salvar').click()
      cy.get('[role="alert"]').should('be.visible')
      control('Nota (0 a 10)').should('have.value', '0')
    })
    cy.contains('tr', 'A3-PWEB').should('have.attr', 'data-grade-state', 'pending')

    // 3. Restaura gravação, lança zero e confirma leitura independente no boletim de ALUNO-A após recarga
    cy.window().then((win) => {
      ;(win.Storage.prototype.setItem as unknown as { restore: () => void }).restore()
    })
    cy.get('form[aria-label="Lançar ou editar nota"]').within(() => {
      cy.contains('button', 'Salvar').click()
    })
    cy.get('[role="status"]').should('contain.text', 'Lançar ou editar nota: dados salvos.')
    cy.contains('tr', 'A3-PWEB')
      .should('have.attr', 'data-grade-state', 'zero')
      .and('contain.text', 'Zero lançado')
      .and('not.contain.text', 'Pendente')
      .find('td')
      .last()
      .should('have.text', '0,00')

    cy.contains('button', 'Sair').click()
    login('ALUNO-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.reload()
    cy.contains('tr', 'A3-PWEB')
      .should('have.attr', 'data-grade-state', 'zero')
      .and('contain.text', 'Zero lançado')
      .and('not.contain.text', 'Pendente')
      .find('td')
      .last()
      .should('have.text', '0,00')
    cy.get('[data-testid="grade-average"]').should('contain.text', 'Média completa: 5,50').and('contain.text', '0 pendências')

    cy.contains('button', 'Sair').click()
    login('ALUNO-B')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('A3-PWEB').should('not.exist')
  })

  it('CT-GR-017/018/034 frequência preserva campos no erro e aluno lê presença/falta após recarga', () => {
    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.get('[data-testid="attendance-row-a9f97c79-dea4-57f9-af94-bd299583ce9b"]')
      .should('have.attr', 'data-attendance-state', 'pending')
      .find('td')
      .last()
      .should('have.text', 'Pendente')

    // Falha de armazenamento conserva aluno, aula e status selecionado sem alterar a tabela
    cy.window().then((win) => {
      const original = win.Storage.prototype.setItem
      cy.stub(win.Storage.prototype, 'setItem').callsFake(function (this: Storage, key: string, value: string) {
        if (key === 'gralia.demo.state.v1') throw new DOMException('Falha controlada de quota', 'QuotaExceededError')
        return original.call(this, key, value)
      }).as('attendanceStorageFailure')
    })
    cy.get('form[aria-label="Registrar ou editar frequência"]').within(() => {
      control('Aluno para frequência').select('Aluno Teste A')
      control('Aula').select('a9f97c79-dea4-57f9-af94-bd299583ce9b')
      cy.get('[data-testid="attendance-selection-status"]').should('contain.text', 'Pendente')
      control('Presença ou falta').select('presente')
      cy.contains('button', 'Salvar').click()
      cy.get('[role="alert"]').should('be.visible')
      control('Presença ou falta').should('have.value', 'presente').and('have.attr', 'aria-invalid', 'true')
    })
    cy.get('[data-testid="attendance-row-a9f97c79-dea4-57f9-af94-bd299583ce9b"]').should('have.attr', 'data-attendance-state', 'pending')

    // Restaura escrita, confirma presença e valida leitura independente em ALUNO-A após recarga
    cy.window().then((win) => {
      ;(win.Storage.prototype.setItem as unknown as { restore: () => void }).restore()
    })
    cy.get('form[aria-label="Registrar ou editar frequência"]').within(() => {
      cy.contains('button', 'Salvar').click()
    })
    cy.get('[role="status"]').should('contain.text', 'Registrar ou editar frequência: dados salvos.')
    cy.contains('button', 'Sair').click()
    login('ALUNO-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.reload()
    cy.get('[data-testid="attendance-value-a9f97c79-dea4-57f9-af94-bd299583ce9b"]')
      .should('have.attr', 'data-attendance-state', 'presente')
      .and('have.text', 'P · Presente')
    cy.get('[data-testid="attendance-summary"]').should('contain.text', '2 presença(s) · 1 falta(s) · 0 pendência(s)').and('contain.text', '66,67%')
  })

  it('CT-GR-022/024/025/034 reserva preserva campos em horário inválido/conflito, libera ao cancelar e oculta motivo do aluno', () => {
    login('PROF-A')
    cy.contains('a', 'Salas e laboratórios').click()

    // 1. Horário invertido (fim <= início) mostra erro inline e preserva os campos preenchidos
    cy.get('form[aria-label="Criar reserva"]').within(() => {
      control('Ambiente da reserva').select('Laboratório 02')
      control('Data da reserva').clear().type('2026-11-20')
      control('Início').clear().type('16:00')
      control('Fim').clear().type('15:00')
      control('Motivo da reserva').clear().type('Prática de laboratório')
      cy.contains('button', 'Registrar reserva').click()
      cy.get('[role="alert"]').should('be.visible').and('contain.text', 'posterior')
      control('Motivo da reserva').should('have.value', 'Prática de laboratório')
      control('Início').should('have.value', '16:00').and('have.attr', 'aria-invalid', 'true')
    })

    // 2. Corrige o fim e registra; conflito sobreposto preserva campos
    cy.get('form[aria-label="Criar reserva"]').within(() => {
      control('Início').clear().type('14:00')
      control('Fim').clear().type('15:00')
      cy.contains('button', 'Registrar reserva').click()
    })
    cy.get('[role="status"]').should('contain.text', 'Reserva registrada')

    cy.get('form[aria-label="Criar reserva"]').within(() => {
      control('Ambiente da reserva').select('Laboratório 02')
      control('Data da reserva').clear().type('2026-11-20')
      control('Início').clear().type('14:30')
      control('Fim').clear().type('15:30')
      control('Motivo da reserva').clear().type('Conflito preservado')
      cy.contains('button', 'Registrar reserva').click()
      cy.get('[role="alert"]').should('be.visible')
      control('Motivo da reserva').should('have.value', 'Conflito preservado')
    })

    // 3. Aluno vê horário ocupado sem motivo e sem formulário/cancelamento; PROF-B não cancela reserva de PROF-A
    cy.contains('button', 'Sair').click()
    login('ALUNO-A')
    cy.contains('a', 'Salas e laboratórios').click()
    cy.get('[data-testid="reservation-list"]').should('contain.text', 'Laboratório 02').and('contain.text', 'Ocupado')
    cy.get('[data-testid="reservation-list"]').should('not.contain.text', 'Prática de laboratório')
    cy.get('form[aria-label="Criar reserva"]').should('not.exist')
    cy.contains('button', 'Cancelar reserva').should('not.exist')

    cy.contains('button', 'Sair').click()
    login('PROF-B')
    cy.contains('a', 'Salas e laboratórios').click()
    cy.get('[data-testid="reservation-list"]').should('contain.text', 'Laboratório 02')
    cy.contains('button', 'Cancelar reserva').should('not.exist')

    // 4. PROF-A cancela a própria reserva e reutiliza o mesmo intervalo liberado
    cy.contains('button', 'Sair').click()
    login('PROF-A')
    cy.contains('a', 'Salas e laboratórios').click()
    cy.contains('[data-testid="reservation-list"] article', 'Prática de laboratório').within(() => {
      cy.contains('button', 'Cancelar reserva').click()
    })
    cy.get('[role="status"]').should('contain.text', 'Horário liberado')
    cy.get('form[aria-label="Criar reserva"]').within(() => {
      control('Ambiente da reserva').select('Laboratório 02')
      control('Data da reserva').clear().type('2026-11-20')
      control('Início').clear().type('14:00')
      control('Fim').clear().type('15:00')
      control('Motivo da reserva').clear().type('Nova reserva no horário liberado')
      cy.contains('button', 'Registrar reserva').click()
    })
    cy.get('[data-testid="reservation-list"]').should('contain.text', 'Nova reserva no horário liberado')
  })

  it('CT-GR-011/038 cadastros preservam erro, aluno inativo bloqueia matrícula e reflow 320px mantém todas as telas sem rolagem global', () => {
    login()
    cy.contains('a', 'Cadastros e ofertas').click()
    cy.contains('button', 'Alunos').should('have.attr', 'aria-pressed', 'true')

    // Matrícula duplicada mostra erro inline, preserva os campos preenchidos e limpa o erro ao editar
    cy.get('#admin-nome').type('Aluno Duplicado Teste')
    cy.get('#admin-matricula').type('QA2026001')
    cy.get('#admin-status').select('ativo')
    cy.contains('button', 'Salvar cadastro').click()
    cy.get('.form-error[role="alert"]').should('be.visible')
    cy.get('#admin-nome').should('have.value', 'Aluno Duplicado Teste').and('have.attr', 'aria-invalid', 'true')
    cy.get('#admin-matricula').type('9')
    cy.get('.form-error[role="alert"]').should('not.exist')
    cy.get('#admin-nome').should('have.attr', 'aria-invalid', 'false')

    // Inativa QA2026001 e confirma bloqueio explícito em Matrículas
    cy.contains('.record', 'QA2026001').within(() => cy.contains('button', 'Editar').click())
    cy.get('#admin-status').select('inativo')
    cy.contains('button', 'Salvar cadastro').click()
    cy.get('[role="status"]').should('contain.text', 'Cadastro salvo')
    cy.contains('a', 'Matrículas').click()
    search()
    cy.contains('Este aluno está inativo').should('be.visible')
    cy.contains('button', 'Registrar matrícula').should('be.disabled')

    // Reflow 320px nas telas principais (admin, professor e aluno)
    cy.viewport(320, 800)
    cy.contains('a', 'Cadastros e ofertas').click()
    cy.contains('h1', 'Cadastros e ofertas').should('be.visible')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(321))
    cy.contains('button', 'Sair').click()

    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('h1', 'Minhas disciplinas').should('be.visible')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(321))

    cy.contains('a', 'Salas e laboratórios').click()
    cy.contains('h1', 'Salas e laboratórios').should('be.visible')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(321))

    cy.contains('a', 'Ajuda e privacidade').click()
    cy.contains('h1', 'Ajuda e privacidade').should('be.visible')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(321))
  })

  it('CT-GR-039 axe verifica todas as rotas auditadas nos temas claro e escuro', () => {
    const auditA11y = (context: string) => {
      cy.checkA11y(
        undefined,
        { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } },
        (violations) => {
          const details = violations
            .map((v) => `${v.id} (${context}): ${v.nodes.map((n) => `${n.target.join(' ')} — ${n.failureSummary}`).join('; ')}`)
            .join('\n')
          throw new Error(`Violações axe encontradas:\n${details}`)
        },
      )
    }
    const toggleTheme = (expected: 'light' | 'dark', authenticated = true) => {
      cy.get('button[data-testid="theme-toggle"]').click()
      cy.get('html').should('have.attr', 'data-theme', expected)
      const surfaceRgb = expected === 'dark' ? 'rgb(23, 41, 59)' : 'rgb(255, 255, 255)'
      const textRgb = expected === 'dark' ? 'rgb(237, 243, 252)' : 'rgb(23, 33, 47)'
      cy.get('button[data-testid="theme-toggle"]')
        .should('have.css', 'background-color', surfaceRgb)
        .and('have.css', 'color', textRgb)
      if (authenticated) {
        cy.contains('button', 'Sair').should('have.css', 'background-color', surfaceRgb).and('have.css', 'color', textRgb)
      }
    }
    cy.injectAxe()
    auditA11y('entrada-claro')
    toggleTheme('dark', false)
    auditA11y('entrada-escuro')
    toggleTheme('light', false)

    login()
    cy.contains('h1', 'Olá,').should('be.visible')
    auditA11y('home-admin-claro')
    toggleTheme('dark')
    auditA11y('home-admin-escuro')

    cy.contains('a', 'Matrículas').click()
    cy.contains('h1', 'Matrículas').should('be.visible')
    search()
    auditA11y('matriculas-escuro')
    cy.screenshot('CT-GR-039/matricula-tema-escuro', { capture: 'fullPage' })
    toggleTheme('light')
    auditA11y('matriculas-claro')

    cy.contains('a', 'Cadastros e ofertas').click()
    cy.contains('h1', 'Cadastros e ofertas').should('be.visible')
    auditA11y('cadastros-claro')
    toggleTheme('dark')
    auditA11y('cadastros-escuro')
    cy.contains('button', 'Sair').click()

    login('PROF-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('h1', 'Minhas disciplinas').should('be.visible')
    auditA11y('disciplinas-prof-escuro')
    toggleTheme('light')
    auditA11y('disciplinas-prof-claro')

    cy.contains('a', 'Salas e laboratórios').click()
    cy.contains('h1', 'Salas e laboratórios').should('be.visible')
    auditA11y('salas-claro')
    toggleTheme('dark')
    auditA11y('salas-escuro')

    cy.contains('a', 'Ajuda e privacidade').click()
    cy.contains('h1', 'Ajuda e privacidade').should('be.visible')
    auditA11y('ajuda-escuro')
    toggleTheme('light')
    auditA11y('ajuda-claro')
    cy.contains('button', 'Sair').click()

    login('ALUNO-A')
    cy.contains('a', 'Minhas disciplinas').click()
    cy.contains('h1', 'Minhas disciplinas').should('be.visible')
    auditA11y('boletim-aluno-claro')
    toggleTheme('dark')
    auditA11y('boletim-aluno-escuro')
  })
})
