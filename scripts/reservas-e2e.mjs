import assert from 'node:assert/strict'

/** All reads and writes here go through the Data API with each fixture user's own session. */
export async function checkReservationRace({ authenticated, checked, date, roomId, localToUtc }) {
  const teachers = ['PROF-A', 'PROF-B']
  const [profA, profB, admin, student] = await Promise.all(
    [...teachers, 'ADMIN-QA', 'ALUNO-A'].map(alias => authenticated(alias)),
  )
  const sessions = { 'PROF-A': profA, 'PROF-B': profB }
  const [before, start, end, after] = ['13:00', '14:00', '15:00', '16:00'].map(time => localToUtc(date, time))
  function reserve(alias, from, to) {
    return sessions[alias].rpc('reservar_sala', {
      p_sala_id: roomId, p_inicio: from, p_fim: to, p_motivo: `GRF-11 ${alias}`,
    })
  }
  async function activeAtTarget() {
    const result = await admin.from('reservas').select('id,solicitante_profile_id')
      .eq('sala_id', roomId).eq('status', 'ativa').lt('inicio', end).gt('fim', start)
    return checked(result, 'contar reservas ativas no intervalo como ADMIN-QA')
  }

  assert.equal((await activeAtTarget()).length, 0, 'O intervalo de LAB-02 deve iniciar livre.')
  // Both users have already signed in. Start both requests before awaiting either response.
  const results = await Promise.all(teachers.map(alias => reserve(alias, start, end)))
  const attempts = results.map((result, index) => ({
    alias: teachers[index], status: result.status, code: result.error?.code ?? null,
  }))
  const successful = attempts.filter(attempt => attempt.status >= 200 && attempt.status < 300 && attempt.code === null)
  const rejected = attempts.filter(attempt => attempt.status >= 400 && attempt.status < 500 && attempt.code === '23P01')
  assert.equal(successful.length, 1, 'Só uma sessão pode reservar o intervalo.')
  assert.equal(rejected.length, 1, 'A outra sessão deve receber o conflito de exclusão 23P01.')
  const winner = successful[0].alias
  const loser = rejected[0].alias
  const originalId = results[teachers.indexOf(winner)].data
  const active = await activeAtTarget()
  assert.equal(active.length, 1, 'A leitura independente deve encontrar exatamente uma reserva ativa.')
  assert.equal(active[0].id, originalId, 'A linha ativa deve ser a confirmação recebida pelo vencedor.')
  const owner = checked(await sessions[winner].auth.getUser(), 'conferir identidade do responsável').user.id
  assert.equal(active[0].solicitante_profile_id, owner)

  // Both ends touch the winning reservation and must remain independently bookable.
  const earlierId = checked(await reserve(loser, before, start), 'reservar o intervalo adjacente anterior')
  const laterId = checked(await reserve(winner, end, after), 'reservar o intervalo adjacente posterior')

  const cancel = alias => sessions[alias].rpc('cancelar_reserva', { p_reserva_id: originalId })
  const denied = await cancel(loser)
  assert.equal(denied.status, 403, 'Somente o responsável ou o administrador pode cancelar.')
  assert.equal(denied.error?.code, '42501')
  checked(await cancel(winner), 'cancelar pelo responsável')
  const history = checked(await admin.from('reservas').select('status,cancelada_em,cancelada_por')
    .eq('id', originalId).single(), 'ler o histórico do cancelamento')
  assert.equal(history.status, 'cancelada')
  assert.ok(Number.isFinite(Date.parse(history.cancelada_em)), 'O cancelamento deve guardar o instante.')
  assert.equal(history.cancelada_por, owner)
  assert.equal((await activeAtTarget()).length, 0, 'O cancelamento deve liberar o intervalo inteiro.')
  const replacementId = checked(await reserve(loser, start, end), 'reaproveitar o intervalo com o outro docente')
  const replacement = await activeAtTarget()
  assert.equal(replacement.length, 1)
  assert.equal(replacement[0].id, replacementId)
  const newOwner = checked(await sessions[loser].auth.getUser(), 'conferir identidade do novo responsável').user.id
  assert.notEqual(newOwner, owner)
  assert.equal(replacement[0].solicitante_profile_id, newOwner)

  const occupancy = checked(await student.rpc('disponibilidade_salas').eq('sala_id', roomId)
    .order('inicio'), 'consultar disponibilidade de LAB-02 como ALUNO-A')
  const publicFields = ['fim', 'id', 'inicio', 'sala_id', 'status']
  for (const row of occupancy) {
    assert.deepEqual(Object.keys(row).sort(), publicFields, 'Disponibilidade do aluno deve retornar só campos operacionais.')
    assert.equal(row.sala_id, roomId)
    assert.equal(row.status, 'ativa')
  }
  assert.deepEqual(occupancy.map(row => [row.id, new Date(row.inicio).toISOString(), new Date(row.fim).toISOString()]), [
    [earlierId, before, start], [replacementId, start, end], [laterId, end, after],
  ], 'A agenda do aluno deve conter os três intervalos ativos com seus limites exatos.')
  const privateRows = checked(await student.from('reservas').select('*').eq('sala_id', roomId),
    'consultar diretamente a tabela de reservas como ALUNO-A')
  assert.equal(privateRows.length, 0, 'A tabela com detalhes de terceiros deve ficar vazia para o aluno.')

  return {
    date, roomId, room: 'LAB-02', timeZone: 'America/Sao_Paulo', winner, loser, attempts,
    intervalsUtc: occupancy.map(row => ({ start: row.inicio, end: row.fim })),
    activeAfterRace: active.length, finalActive: replacement.length, reservationOwnerAfterReplacement: loser,
    cancellation: { nonOwnerStatus: denied.status, nonOwnerCode: denied.error.code, owner: winner, at: history.cancelada_em },
    privacy: { alias: 'ALUNO-A', visibleIntervals: occupancy.length, publicFields, directRows: privateRows.length },
  }
}
