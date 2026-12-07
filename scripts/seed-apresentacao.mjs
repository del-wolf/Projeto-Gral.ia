import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'

const url = 'https://lpcmbussswibfgomxzgm.supabase.co'
const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY: publicKey,
  GRALIA_APRESENTACAO_SECRET_KEY: secretKey, GRALIA_APRESENTACAO_SENHA: password,
  GRALIA_APRESENTACAO_ARQUIVO_SENHAS: passwordFile } = process.env
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { fetch: (input, init) => fetch(input, { ...init, redirect: 'error' }) },
}
const tables = ['profiles', 'alunos', 'professores', 'periodos', 'turmas', 'disciplinas',
  'ofertas_disciplina', 'matriculas', 'avaliacoes', 'notas', 'aulas', 'frequencias', 'materiais', 'salas']

function checked({ data, error }, operation) {
  if (error) throw new Error(`Falha em ${operation} (${error.code ?? error.status ?? 'sem código'}).`)
  return data
}

async function run() {
  if (VITE_SUPABASE_URL !== url || !publicKey?.startsWith('sb_publishable_') ||
      !secretKey?.startsWith('sb_secret_') || (!passwordFile && !(password?.length >= 16))) {
    throw new Error('Confira o destino da apresentação, a chave publicável, a chave administrativa e a senha sintética.')
  }

  const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: publicKey }, redirect: 'error' })
  if (!response.ok) throw new Error(`Falha ao consultar a configuração pública do Auth (HTTP ${response.status}).`)
  const settings = await response.json()
  if (settings.disable_signup !== true || settings.external?.anonymous_users !== false) {
    throw new Error('Desabilite cadastro público e sessões anônimas antes do seed.')
  }
  const fixture = JSON.parse(await readFile(new URL('../fixtures/gralia_seed_contract.json', import.meta.url), 'utf8'))
  if (fixture.fixture_version !== '1.0' || fixture.profiles.some(item => !item.email_fixture.endsWith('@example.test'))) {
    throw new Error('Fixture acadêmica sintética 1.0 esperada.')
  }
  let passwordsByAlias
  if (passwordFile) {
    try {
      passwordsByAlias = JSON.parse(await readFile(passwordFile, 'utf8'))
    } catch {
      throw new Error('O arquivo privado de senhas precisa ser um JSON legível.')
    }
    const values = fixture.profiles.map(item => passwordsByAlias?.[item.alias])
    if (values.some(value => typeof value !== 'string' || value.length < 16) || new Set(values).size !== values.length) {
      throw new Error('Cada conta sintética precisa de uma senha exclusiva de pelo menos 16 caracteres.')
    }
  }
  const passwordFor = item => passwordsByAlias?.[item.alias] ?? password
  const service = createClient(url, secretKey, options)
  const accounts = new Map()
  for (let page = 1; ; page += 1) {
    const result = checked(await service.auth.admin.listUsers({ page, perPage: 100 }), 'listar contas Auth')
    for (const user of result.users) accounts.set(user.email, user)
    if (result.users.length < 100) break
  }
  const ids = new Map()
  for (const item of fixture.profiles) {
    const existing = accounts.get(item.email_fixture)
    const user = existing ?? checked(await service.auth.admin.createUser({
      email: item.email_fixture, password: passwordFor(item), email_confirm: true,
    }), `criar conta ${item.alias}`).user
    ids.set(item.id, user.id)
  }

  for (const table of tables) {
    const rows = fixture[table].map(({ alias: _alias, email_fixture: _emailFixture, ...row }) => {
      if (table === 'profiles') row.id = ids.get(row.id)
      if (row.profile_id) row.profile_id = ids.get(row.profile_id)
      return row
    })
    if (!rows.length) continue
    checked(await service.from(table).upsert(rows, { onConflict: 'id', ignoreDuplicates: true }), `inserir ${table}`)
    const bindings = table === 'profiles' ? ['papel'] : ['alunos', 'professores'].includes(table) ? ['profile_id'] : []
    if (!bindings.length) continue
    const persisted = checked(await service.from(table).select(['id', ...bindings].join(',')).in('id', rows.map(row => row.id)), `conferir vínculos de ${table}`)
    for (const row of rows) {
      const saved = persisted.find(item => item.id === row.id)
      if (!saved || bindings.some(key => saved[key] !== (row[key] ?? null))) {
        throw new Error(`Vínculo existente incompatível em ${table}. Revise o cadastro manualmente.`)
      }
    }
  }
  console.log('Seed acadêmico conferido com cinco contas sintéticas.')

  async function login(alias) {
    const item = fixture.profiles.find(profile => profile.alias === alias)
    const client = createClient(url, publicKey, options)
    const { user } = checked(await client.auth.signInWithPassword({ email: item.email_fixture, password: passwordFor(item) }), `autenticar ${alias}`)
    const profile = checked(await client.from('profiles').select('papel').eq('id', user.id).single(), `ler perfil ${alias}`)
    assert.equal(profile.papel, item.papel)
    return client
  }
  const sessions = new Map()
  try {
    for (const item of fixture.profiles) sessions.set(item.alias, await login(item.alias))

    // Horários da fixture são civis de São Paulo. Acrescentar dias ao calendário,
    // a partir do relógio HTTP do Supabase, evita semear um intervalo vencido.
    const serverTime = new Date(response.headers.get('date') ?? '')
    const saoPaulo = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })
    for (const template of fixture.reservas_templates) {
      const owner = fixture.profiles.find(item => item.id === template.solicitante_profile_id)
      const rows = checked(await service.from('reservas').select('id').eq('sala_id', template.sala_id)
        .eq('solicitante_profile_id', ids.get(owner.id)).eq('motivo', template.motivo).limit(1), 'conferir reserva-base')
      if (rows.length) continue
      const day = new Date(`${saoPaulo.format(serverTime)}T00:00:00Z`)
      day.setUTCDate(day.getUTCDate() + template.offset_dias)
      const date = day.toISOString().slice(0, 10)
      const instant = time => new Date(`${date}T${time}:00-03:00`).toISOString()
      checked(await sessions.get(owner.alias).rpc('reservar_sala', {
        p_sala_id: template.sala_id, p_inicio: instant(template.inicio_local),
        p_fim: instant(template.fim_local), p_motivo: template.motivo,
      }), 'criar reserva-base com sessão docente')
    }

    if (!process.argv.includes('--verificar')) return

    const admin = sessions.get('ADMIN-QA')
    const profA = sessions.get('PROF-A')
    const profB = sessions.get('PROF-B')
    const alunoA = sessions.get('ALUNO-A')
    const alunoB = sessions.get('ALUNO-B')
    const offer = fixture.ofertas_disciplina.find(row => row.codigo === 'OF-PWEB-3A')
    const evaluation = fixture.avaliacoes.find(row => row.titulo === 'A3-PWEB')
    const enrollment = fixture.matriculas.find(row => row.oferta_id === offer.id)
    const findNote = client => client.from('notas').select('valor').eq('avaliacao_id', evaluation.id)
      .eq('matricula_id', enrollment.id).maybeSingle()
    const note = checked(await findNote(profA), 'consultar nota no diário')
    const probe = { id: randomUUID(), oferta_id: offer.id, avaliacao_id: evaluation.id, matricula_id: enrollment.id, valor: 0 }
    if (note === null) {
      const denied = await profB.from('notas').insert(probe)
      assert.equal(denied.error?.code, '42501', 'Inserção de docente externo deveria ser rejeitada.')
      checked(await profA.from('notas').insert(probe), 'lançar zero como PROF-A')
    } else {
      const invisible = checked(await profB.from('notas').update({ valor: 0 })
        .eq('avaliacao_id', evaluation.id).eq('matricula_id', enrollment.id).select('id'), 'testar escrita de PROF-B')
      assert.deepEqual(invisible, [])
    }
    const fresh = await login('ALUNO-A')
    try {
      assert.equal(checked(await findNote(fresh), 'reler nota com nova sessão de ALUNO-A')?.valor, note?.valor ?? 0)
    } finally {
      await fresh.auth.signOut({ scope: 'local' })
    }
    assert.equal(checked(await findNote(alunoB), 'consultar nota com ALUNO-B'), null)
    assert.equal(checked(await findNote(admin), 'consultar nota com administrador técnico'), null)
    assert.deepEqual(checked(await alunoA.from('reservas').select('id'), 'consultar reservas com ALUNO-A'), [])
    const availability = checked(await alunoA.rpc('disponibilidade_salas'), 'consultar disponibilidade')
    assert.ok(availability.every(row => !('motivo' in row) && !('solicitante_profile_id' in row)))
    console.log('Auth, persistência em nova sessão, isolamento de notas e disponibilidade verificados pela Data API.')
  } finally {
    await Promise.allSettled([...sessions.values()].map(client => client.auth.signOut({ scope: 'local' })))
  }
}

run().catch(error => {
  console.error(error instanceof Error && error.name === 'Error' && !error.cause ? error.message : 'Falha na verificação remota ou no acesso à rede.')
  process.exitCode = 1
})
