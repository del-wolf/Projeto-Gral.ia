/// <reference types="cypress" />

type Teacher = 'PROF-A' | 'PROF-B'
type RaceReport = { date: string; roomId: string; winner: Teacher; loser: Teacher }

function openRooms(alias: Teacher | 'ALUNO-A') {
  cy.task<{ email: string; password: string }>('browserCredentials', alias, { log: false }).then(credentials => {
    cy.get('input[type="email"]').type(credentials.email, { log: false })
    cy.get('input[type="password"]').type(credentials.password, { log: false })
    cy.contains('button', /^Entrar$/).click()
  })
  cy.contains('nav a', 'Salas e laboratórios').click()
  cy.contains('h1', 'Salas e laboratórios').should('be.visible')
}

describe('GRF-11 — reservas com Auth e Data API locais', () => {
  it('CT-GR-026 disputa o intervalo, informa o conflito ao docente e mostra a ocupação ao aluno', () => {
    cy.task('prepareSupabaseFixture', null, { log: false })
    cy.task<RaceReport>('checkReservationRace', null, { log: false }).then(report => {
      cy.visit('/')
      openRooms(report.loser)
      const reason = 'Repetição do horário disputado'
      cy.intercept('POST', '**/rest/v1/rpc/reservar_sala').as('reserve')
      cy.get('form[aria-label="Criar reserva"]').within(() => {
        cy.get('[name="sala_id"]').select(report.roomId)
        cy.get('[name="data"]').type(report.date)
        cy.get('[name="inicio"]').type('14:00')
        cy.get('[name="fim"]').type('15:00')
        cy.get('[name="motivo"]').type(reason)
        cy.contains('button', 'Registrar reserva').click()
      })
      cy.wait('@reserve', { log: false }).then(({ response }) => {
        expect(response?.statusCode, 'RPC recusou a nova tentativa').to.be.within(400, 499)
        expect(response?.body.code).to.equal('23P01')
      })
      const conflict = 'Este ambiente já está reservado nesse horário. Escolha outro intervalo.'
      cy.contains('[role="alert"]', conflict).should('be.visible')
      cy.get('[name="sala_id"]').should('have.value', report.roomId)
      cy.get('[name="data"]').should('have.value', report.date)
      cy.get('[name="inicio"]').should('have.value', '14:00')
      cy.get('[name="fim"]').should('have.value', '15:00')
      cy.get('[name="motivo"]').should('have.value', reason)
      cy.screenshot('CT-GR-026/conflito-no-formulario')

      cy.contains('button', 'Sair').click()
      openRooms('ALUNO-A')
      cy.get('#filter-room').select(report.roomId)
      cy.get('#filter-date').type(report.date)
      const list = '[data-testid="reservation-list"]'
      cy.contains(list + ' article', /14:00\s*até.*15:00/).should('be.visible')
        .and('contain.text', 'Laboratório 02').and('contain.text', 'Ocupado')
      cy.get(list).should('not.contain.text', 'GRF-11')
        .and('not.contain.text', 'Professor Teste A').and('not.contain.text', 'Professor Teste B')
      cy.contains(list + ' button', 'Cancelar reserva').should('not.exist')
      cy.get('form[aria-label="Criar reserva"]').should('not.exist')
      cy.screenshot('CT-GR-026/disponibilidade-do-aluno')

      cy.task('recordCase', {
        id: 'CT-GR-026',
        requisito: 'GRF-11',
        titulo: 'Bloquear corrida entre duas reservas',
        status: 'Aprovado',
        esperado: 'Uma reserva ativa na disputa. O docente recebe o conflito e o aluno consulta o intervalo ocupado sem detalhes pessoais.',
        obtido: {
          integracao: report,
          repeticao_pelo_formulario: {
            perfil: report.loser, codigo: '23P01', alerta: conflict, campos_preservados: true,
          },
          consulta_do_aluno: {
            perfil: 'ALUNO-A', sala: 'LAB-02', intervalo_ocupado: '14:00–15:00', motivo_e_nome_docente_visiveis: false,
          },
        },
        evidencias: [`screenshots/${Cypress.spec.name}/CT-GR-026`, 'cypress-junit.xml'],
      }, { log: false })
    })
  })
})

export {}
