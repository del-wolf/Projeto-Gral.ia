import { useId, useRef, useState } from 'react';
import type { Aluno, Repository, State } from '../domain/types';
import { Button } from './ui/button';

type Props = {
  repo: Repository;
  state: State;
  onChange: () => Promise<void>;
  notify: (text: string, error?: boolean) => void;
  onSessionError?: (cause: unknown) => boolean;
};

export function Enrollments({ repo, state, onChange, notify, onSessionError }: Props) {
  const [query, setQuery] = useState('');
  const [student, setStudent] = useState<Aluno | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const request = useRef(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchErrorId = useId();
  const submitErrorId = useId();

  const offerName = (id: string) => {
    const offer = state.ofertas_disciplina.find(item => item.id === id);
    if (!offer) return id;
    const subject = state.disciplinas.find(item => item.id === offer.disciplina_id)?.nome;
    const group = state.turmas.find(item => item.id === offer.turma_id)?.codigo;
    const period = state.periodos.find(item => item.id === offer.periodo_id)?.codigo;
    return `${offer.codigo} · ${subject} · ${group} · ${period}`;
  };

  async function search() {
    const current = ++request.current;
    setSearching(true);
    setSearched(false);
    setSearchError('');
    setSubmitError('');
    setStudent(null);
    setSelected([]);
    try {
      const found = await repo.findStudent(query);
      if (current === request.current) {
        setStudent(found);
        setSearched(true);
      }
    } catch (cause) {
      if (onSessionError?.(cause)) return;
      if (current === request.current) {
        const message = cause instanceof Error ? cause.message : 'Não foi possível consultar o aluno.';
        setSearchError(message);
        notify('');
        searchInputRef.current?.focus();
      }
    } finally {
      if (current === request.current) setSearching(false);
    }
  }

  async function submit() {
    if (saving || !student || !selected.length) return;
    setSaving(true);
    setSubmitError('');
    try {
      await repo.enroll(student.id, selected);
      await onChange();
      setQuery('');
      setStudent(null);
      setSelected([]);
      setSearched(false);
      request.current++;
      notify('Matrícula registrada com sucesso. Vínculo persistido.');
    } catch (cause) {
      if (!onSessionError?.(cause)) {
        const message = cause instanceof Error ? cause.message : 'Não foi possível registrar a matrícula.';
        setSubmitError(message);
        notify('');
      }
    } finally {
      setSaving(false);
    }
  }

  const inactiveStudent = Boolean(student && student.status !== 'ativo');

  return (
    <div className="stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">CONFIGURAÇÃO ACADÊMICA</p>
          <h1>Matrículas</h1>
          <p className="muted">Conecte alunos às ofertas de uma turma e período.</p>
        </div>
        <span className="badge">Admin técnico</span>
      </header>

      <div className="grid two">
        <section className="card stack" aria-labelledby="step-student-title">
          <div className="section-heading">
            <span className="step" aria-hidden="true">
              1
            </span>
            <h2 id="step-student-title">Localize o aluno</h2>
          </div>

          <form
            onSubmit={event => {
              event.preventDefault();
              void search();
            }}
            className="stack"
            aria-busy={searching}
          >
            <div className="field">
              <label htmlFor="student-search">Matrícula do aluno</label>
              <input
                ref={searchInputRef}
                id="student-search"
                autoComplete="off"
                placeholder="Informe a matrícula acadêmica"
                value={query}
                disabled={saving}
                aria-invalid={searchError ? 'true' : 'false'}
                aria-describedby={searchError ? searchErrorId : undefined}
                onChange={event => {
                  request.current++;
                  setQuery(event.target.value);
                  setStudent(null);
                  setSelected([]);
                  setSearched(false);
                  setSearching(false);
                  setSearchError('');
                  setSubmitError('');
                }}
              />
            </div>
            {searchError && (
              <p id={searchErrorId} role="alert" className="form-error">
                {searchError}
              </p>
            )}
            <Button type="submit" disabled={!query.trim() || searching || saving}>
              {searching ? 'Buscando…' : 'Buscar aluno'}
            </Button>
          </form>

          <div aria-live="polite" aria-atomic="true" className="stack compact">
            {student && (
              <div className="student-result">
                <span className="avatar" aria-hidden="true">
                  {student.nome
                    .split(' ')
                    .map(part => part[0])
                    .slice(0, 2)
                    .join('')}
                </span>
                <div>
                  <strong>{student.nome}</strong>
                  <p>
                    {student.matricula} · {student.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </p>
                </div>
              </div>
            )}

            {inactiveStudent && (
              <p className="field-hint">Este aluno está inativo e não pode receber novas matrículas.</p>
            )}

            {searched && !student && <p>Nenhum aluno encontrado para esta matrícula.</p>}
          </div>

          <p className="muted small">
            A busca usa matrícula acadêmica. Cadastros sem conta também podem receber vínculos.
          </p>
        </section>

        <section className="card stack" aria-labelledby="step-offers-title" aria-busy={saving}>
          <div className="section-heading">
            <span className="step" aria-hidden="true">
              2
            </span>
            <h2 id="step-offers-title">Selecione as ofertas</h2>
          </div>

          <p id="offer-help" className="muted">
            Selecione ao menos uma oferta para registrar a matrícula.
          </p>

          {state.ofertas_disciplina.length ? (
            <fieldset disabled={!student || student.status !== 'ativo' || saving}>
              <legend className="sr-only">Ofertas disponíveis</legend>
              <div className="stack compact">
                {state.ofertas_disciplina.map(offer => {
                  const active = state.matriculas.some(
                    item => item.aluno_id === student?.id && item.oferta_id === offer.id && item.status === 'ativa',
                  );
                  return (
                    <label className="choice" key={offer.id}>
                      <input
                        type="checkbox"
                        value={offer.id}
                        checked={selected.includes(offer.id)}
                        disabled={active}
                        onChange={event => {
                          if (submitError) setSubmitError('');
                          setSelected(current =>
                            event.target.checked ? [...current, offer.id] : current.filter(id => id !== offer.id),
                          );
                        }}
                      />
                      <span>
                        {offerName(offer.id)}
                        {active && <small>Já matriculado</small>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <p className="field-hint">Nenhuma oferta cadastrada no período.</p>
          )}

          {submitError && (
            <p id={submitErrorId} role="alert" className="form-error">
              {submitError}
            </p>
          )}

          <Button
            type="button"
            aria-describedby={submitError ? `offer-help ${submitErrorId}` : 'offer-help'}
            disabled={!student || student.status !== 'ativo' || !selected.length || saving}
            onClick={() => void submit()}
          >
            {saving ? 'Registrando…' : 'Registrar matrícula'}
          </Button>
        </section>
      </div>

      <section className="card" aria-labelledby="enrollments-list-title">
        <h2 id="enrollments-list-title">Vínculos registrados</h2>
        <p className="muted">Consulta dos vínculos acadêmicos persistidos.</p>
        <div data-testid="enrollment-list" className="record-list">
          {state.matriculas.length ? (
            state.matriculas.map(item => (
              <div className="record" key={item.id}>
                <div>
                  <strong>{state.alunos.find(aluno => aluno.id === item.aluno_id)?.nome ?? 'Aluno'}</strong>
                  <p>{offerName(item.oferta_id)}</p>
                </div>
                <span className={`status-pill ${item.status === 'ativa' ? 'status-present' : 'status-pending'}`}>
                  {item.status === 'ativa' ? 'Ativa' : 'Cancelada'}
                </span>
              </div>
            ))
          ) : (
            <p className="muted">Nenhum vínculo registrado.</p>
          )}
        </div>
      </section>
    </div>
  );
}
