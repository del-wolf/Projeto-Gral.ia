import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { grade as parseGrade } from '../domain/rules';
import type { Profile, Repository, State } from '../domain/types';
import { Button } from './ui/button';

type Props = {
  repo: Repository;
  state: State;
  profile: Profile;
  onChange: () => Promise<void>;
  notify: (message: string, error?: boolean) => void;
  onSessionError?: (cause: unknown) => boolean;
};

type FormRenderState = {
  error: string;
  errorId: string;
  pending: boolean;
  clearError: () => void;
};

function text(form: FormData, key: string): string {
  return String(form.get(key) ?? '').trim();
}

function displayDate(value: string): string {
  const parsed = new Date(`${value.slice(0, 10)}T12:00:00-03:00`);
  if (!Number.isFinite(parsed.valueOf())) return value;
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(parsed);
}

function safeMaterialUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function EntryForm({
  title,
  children,
  action,
  onSaved,
  notify,
  onSessionError,
  onReset,
  onError,
  submit = 'Salvar',
}: {
  title: string;
  children: ReactNode | ((state: FormRenderState) => ReactNode);
  action: (data: FormData) => Promise<void>;
  onSaved: () => Promise<void>;
  notify: Props['notify'];
  onSessionError?: Props['onSessionError'];
  onReset?: () => void;
  onError?: (message: string) => void;
  submit?: string;
}) {
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const errorId = useId();
  const clearError = () => {
    setError(current => (current ? '' : current));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    const form = event.currentTarget;
    setPending(true);
    setError('');
    try {
      await action(new FormData(form));
      await onSaved();
      form.reset();
      onReset?.();
      notify(`${title}: dados salvos.`);
    } catch (cause) {
      if (onSessionError?.(cause)) return;
      const message = cause instanceof Error ? cause.message : 'Não foi possível salvar. Tente novamente.';
      setError(message);
      notify('');
      onError?.(message);
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit} aria-label={title} aria-busy={pending}>
      <h3>{title}</h3>
      {typeof children === 'function' ? children({ error, errorId, pending, clearError }) : children}
      {error && (
        <p id={errorId} role="alert" className="form-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? 'Salvando…' : submit}
      </Button>
    </form>
  );
}

export function Academic({ repo, state, profile, onChange, notify, onSessionError }: Props) {
  const [chosenOffer, setChosenOffer] = useState('');
  const [gradeEnrollmentId, setGradeEnrollmentId] = useState('');
  const [gradeAssessmentId, setGradeAssessmentId] = useState('');
  const [attendanceEnrollmentId, setAttendanceEnrollmentId] = useState('');
  const [attendanceLessonId, setAttendanceLessonId] = useState('');
  const assessmentTitleRef = useRef<HTMLInputElement>(null);
  const gradeInputRef = useRef<HTMLInputElement>(null);
  const lessonTitleRef = useRef<HTMLInputElement>(null);
  const attendanceStatusRef = useRef<HTMLSelectElement>(null);
  const materialUrlRef = useRef<HTMLInputElement>(null);
  const idPrefix = useId();

  const teacher = state.professores.find(item => item.profile_id === profile.id);
  const student = state.alunos.find(item => item.profile_id === profile.id);
  const teaching = profile.papel === 'professor';
  const offers = state.ofertas_disciplina.filter(offer =>
    teaching
      ? offer.professor_id === teacher?.id
      : state.matriculas.some(item => item.oferta_id === offer.id && item.aluno_id === student?.id && item.status === 'ativa'),
  );
  const offer = offers.find(item => item.id === chosenOffer) ?? offers[0];
  const subjectName = (id: string) => state.disciplinas.find(item => item.id === id)?.nome ?? 'Disciplina';
  const groupName = (id: string) => state.turmas.find(item => item.id === id)?.codigo ?? '';
  const periodName = (id: string) => state.periodos.find(item => item.id === id)?.codigo ?? '';

  if (profile.papel === 'admin') {
    return (
      <section className="card stack">
        <h1>Acesso restrito</h1>
        <p>
          O admin técnico configura cadastros e vínculos. Dados pedagógicos são acessados pelo aluno ou docente
          responsável.
        </p>
      </section>
    );
  }

  if (!offer) {
    return (
      <section className="stack">
        <div className="page-header">
          <div>
            <p className="muted">Seu espaço acadêmico</p>
            <h1>Minhas disciplinas</h1>
          </div>
        </div>
        <div className="card stack">
          <h2>Nenhuma oferta disponível</h2>
          <p>
            {teaching
              ? 'Nenhuma oferta foi atribuída ao seu cadastro docente.'
              : 'Você ainda não tem matrículas ativas. Consulte o responsável pela configuração acadêmica.'}
          </p>
        </div>
      </section>
    );
  }

  const assessments = state.avaliacoes.filter(item => item.oferta_id === offer.id);
  const lessons = state.aulas.filter(item => item.oferta_id === offer.id);
  const enrollments = state.matriculas.filter(
    item => item.oferta_id === offer.id && item.status === 'ativa' && (teaching || item.aluno_id === student?.id),
  );
  const materials = state.materiais.filter(item => item.oferta_id === offer.id);
  const events = [
    ...lessons.map(item => ({ id: item.id, data: item.data, titulo: item.titulo, tipo: 'Aula' })),
    ...assessments.filter(item => item.data).map(item => ({ id: item.id, data: item.data!, titulo: item.titulo, tipo: 'Avaliação' })),
  ].sort((a, b) => a.data.localeCompare(b.data));

  const selectedGradeRecord =
    gradeEnrollmentId && gradeAssessmentId
      ? state.notas.find(
          item => item.oferta_id === offer.id && item.matricula_id === gradeEnrollmentId && item.avaliacao_id === gradeAssessmentId,
        )
      : undefined;

  const selectedAttendanceRecord =
    attendanceEnrollmentId && attendanceLessonId
      ? state.frequencias.find(
          item => item.oferta_id === offer.id && item.matricula_id === attendanceEnrollmentId && item.aula_id === attendanceLessonId,
        )
      : undefined;

  const offerSelectId = `${idPrefix}-offer`;
  const assessmentTitleId = `${idPrefix}-assessment-title`;
  const assessmentWeightId = `${idPrefix}-assessment-weight`;
  const assessmentDateId = `${idPrefix}-assessment-date`;
  const gradeStudentId = `${idPrefix}-grade-student`;
  const gradeAssessmentFieldId = `${idPrefix}-grade-assessment`;
  const gradeValueId = `${idPrefix}-grade-value`;
  const gradeHelpId = `${idPrefix}-grade-help`;
  const lessonTitleId = `${idPrefix}-lesson-title`;
  const lessonDateId = `${idPrefix}-lesson-date`;
  const attendanceStudentId = `${idPrefix}-attendance-student`;
  const attendanceLessonFieldId = `${idPrefix}-attendance-lesson`;
  const attendanceStatusId = `${idPrefix}-attendance-status`;
  const materialTitleId = `${idPrefix}-material-title`;
  const materialDescId = `${idPrefix}-material-desc`;
  const materialUrlId = `${idPrefix}-material-url`;
  const urlHelpId = `${idPrefix}-url-help`;

  return (
    <section className="stack">
      <div className="page-header">
        <div>
          <p className="muted">{teaching ? 'Ensinar, acompanhar, compartilhar' : 'Aprender, acompanhar, organizar'}</p>
          <h1>Minhas disciplinas</h1>
          <p>
            {offers.length} {offers.length === 1 ? 'oferta vinculada' : 'ofertas vinculadas'} ao seu perfil.
          </p>
        </div>
      </div>

      <div className="field">
        <label htmlFor={offerSelectId}>Oferta da disciplina</label>
        <select
          id={offerSelectId}
          value={offer.id}
          onChange={event => {
            setChosenOffer(event.target.value);
            setGradeEnrollmentId('');
            setGradeAssessmentId('');
            setAttendanceEnrollmentId('');
            setAttendanceLessonId('');
          }}
          data-testid="academic-offer"
        >
          {offers.map(item => (
            <option key={item.id} value={item.id}>
              {subjectName(item.disciplina_id)} · {groupName(item.turma_id)} · {periodName(item.periodo_id)} · {item.codigo}
            </option>
          ))}
        </select>
      </div>

      <article className="card stack">
        <div>
          <span className="badge">{offer.codigo}</span>
          <h2>{subjectName(offer.disciplina_id)}</h2>
          <p className="muted">
            {groupName(offer.turma_id)} · {periodName(offer.periodo_id)} ·{' '}
            {state.professores.find(item => item.id === offer.professor_id)?.nome ?? 'Docente responsável'}
          </p>
        </div>
        <div className="grid">
          <div>
            <h3>Plano de ensino</h3>
            <p>{offer.plano_ensino || 'Plano ainda não informado.'}</p>
          </div>
          <div>
            <h3>Referências</h3>
            <p>{offer.referencias || 'Referências ainda não informadas.'}</p>
          </div>
        </div>
      </article>

      <section className="stack" aria-labelledby="grade-title">
        <div>
          <h2 id="grade-title">Notas e avaliações</h2>
          <p className="muted">Escala demonstrativa de 0 a 10. Pendência não equivale a zero.</p>
        </div>
        {!assessments.length && <p className="card">Nenhuma avaliação foi criada nesta oferta.</p>}
        {!enrollments.length && <p className="card">Nenhuma matrícula ativa nesta oferta.</p>}
        {assessments.length > 0 &&
          enrollments.map(enrollment => {
            const studentName = state.alunos.find(item => item.id === enrollment.aluno_id)?.nome ?? 'Aluno da oferta';
            const rows = assessments.map(assessment => ({
              assessment,
              grade: state.notas.find(item => item.avaliacao_id === assessment.id && item.matricula_id === enrollment.id),
            }));
            const scored = rows.filter(item => item.grade !== undefined);
            const weight = scored.reduce((sum, row) => sum + row.assessment.peso, 0);
            const average = weight ? scored.reduce((sum, row) => sum + row.grade!.valor * row.assessment.peso, 0) / weight : null;
            const missing = rows.length - scored.length;
            const captionId = `grades-caption-${enrollment.id}`;
            return (
              <article className="card stack" key={enrollment.id} data-testid={`grade-card-${enrollment.id}`}>
                <h3>{studentName}</h3>
                <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={captionId}>
                  <table>
                    <caption id={captionId}>
                      Notas de {subjectName(offer.disciplina_id)} — {studentName}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Avaliação</th>
                        <th scope="col">Peso</th>
                        <th scope="col">Data</th>
                        <th scope="col">Situação</th>
                        <th scope="col">Nota</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ assessment, grade }) => {
                        const gradeState = grade === undefined ? 'pending' : grade.valor === 0 ? 'zero' : 'recorded';
                        return (
                          <tr
                            key={assessment.id}
                            data-testid={`grade-row-${assessment.id}`}
                            data-grade-state={gradeState}
                          >
                            <th scope="row">{assessment.titulo}</th>
                            <td>{assessment.peso}</td>
                            <td>{assessment.data ? displayDate(assessment.data) : 'Não agendada'}</td>
                            <td>
                              <span className="status-tag">
                                {grade === undefined ? 'Sem lançamento' : grade.valor === 0 ? 'Zero lançado' : 'Lançada'}
                              </span>
                            </td>
                            <td>
                              {grade === undefined ? (
                                <span
                                  className="status-pill status-pending"
                                  data-testid={`grade-value-${assessment.id}`}
                                  data-grade-state="pending"
                                >
                                  Pendente
                                </span>
                              ) : grade.valor === 0 ? (
                                <span
                                  className="status-pill status-zero"
                                  data-testid={`grade-value-${assessment.id}`}
                                  data-grade-state="zero"
                                >
                                  <strong>{decimal.format(grade.valor)}</strong>
                                </span>
                              ) : (
                                <span
                                  className="status-pill status-recorded"
                                  data-testid={`grade-value-${assessment.id}`}
                                  data-grade-state="recorded"
                                >
                                  <strong>{decimal.format(grade.valor)}</strong>
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p data-testid="grade-average">
                  <strong>
                    Média {missing ? 'parcial' : 'completa'}: {average === null ? 'Sem notas lançadas' : decimal.format(average)}
                  </strong>{' '}
                  · {missing} {missing === 1 ? 'pendência' : 'pendências'}
                </p>
              </article>
            );
          })}
      </section>

      <section className="stack" aria-labelledby="attendance-title">
        <div>
          <h2 id="attendance-title">Frequência</h2>
          <p className="muted">Cada aula vale uma unidade nesta demonstração. Registros ausentes permanecem pendentes.</p>
        </div>
        {!lessons.length && <p className="card">Nenhuma aula foi registrada nesta oferta.</p>}
        {!enrollments.length && <p className="card">Nenhuma matrícula ativa nesta oferta.</p>}
        {lessons.length > 0 &&
          enrollments.map(enrollment => {
            const studentName = state.alunos.find(item => item.id === enrollment.aluno_id)?.nome ?? 'Aluno da oferta';
            const rows = lessons.map(lesson => ({
              lesson,
              attendance: state.frequencias.find(item => item.aula_id === lesson.id && item.matricula_id === enrollment.id),
            }));
            const present = rows.filter(item => item.attendance?.status === 'presente').length;
            const absent = rows.filter(item => item.attendance?.status === 'falta').length;
            const pending = rows.length - present - absent;
            const percent = present + absent ? (present / (present + absent)) * 100 : null;
            const captionId = `attendance-caption-${enrollment.id}`;
            return (
              <article key={enrollment.id} className="card stack" data-testid={`attendance-card-${enrollment.id}`}>
                <h3>{studentName}</h3>
                <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={captionId}>
                  <table>
                    <caption id={captionId}>
                      Presenças em {subjectName(offer.disciplina_id)} — {studentName}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Aula</th>
                        <th scope="col">Data</th>
                        <th scope="col">Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ lesson, attendance }) => {
                        const attendanceState = attendance === undefined ? 'pending' : attendance.status;
                        return (
                          <tr
                            key={lesson.id}
                            data-testid={`attendance-row-${lesson.id}`}
                            data-attendance-state={attendanceState}
                          >
                            <th scope="row">{lesson.titulo}</th>
                            <td>{displayDate(lesson.data)}</td>
                            <td>
                              {attendance === undefined ? (
                                <span
                                  className="status-pill status-pending"
                                  data-testid={`attendance-value-${lesson.id}`}
                                  data-attendance-state="pending"
                                >
                                  Pendente
                                </span>
                              ) : attendance.status === 'presente' ? (
                                <span
                                  className="status-pill status-present"
                                  data-testid={`attendance-value-${lesson.id}`}
                                  data-attendance-state="presente"
                                >
                                  P · Presente
                                </span>
                              ) : (
                                <span
                                  className="status-pill status-absent"
                                  data-testid={`attendance-value-${lesson.id}`}
                                  data-attendance-state="falta"
                                >
                                  F · Falta
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p data-testid="attendance-summary">
                  {present} presença(s) · {absent} falta(s) · {pending} pendência(s).{' '}
                  <strong>
                    Frequência{pending ? ' parcial' : ''}: {percent === null ? 'Sem registros' : `${decimal.format(percent)}%`}
                  </strong>
                </p>
              </article>
            );
          })}
      </section>

      <div className="grid">
        <section className="card stack" aria-labelledby="material-title">
          <h2 id="material-title">Materiais de estudo</h2>
          {materials.length ? (
            <ul className="stack">
              {materials.map(item => (
                <li key={item.id}>
                  {safeMaterialUrl(item.url) ? (
                    <a href={safeMaterialUrl(item.url)!} target="_blank" rel="noopener noreferrer">
                      {item.titulo} <span className="muted">(abre em nova aba)</span>
                    </a>
                  ) : (
                    <span>{item.titulo} · Link indisponível: endereço não permitido.</span>
                  )}
                  {item.descricao && <p>{item.descricao}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nenhum material publicado nesta oferta.</p>
          )}
        </section>

        <section className="card stack" aria-labelledby="agenda-title">
          <h2 id="agenda-title">Agenda da oferta</h2>
          {events.length ? (
            <ol className="stack">
              {events.map(item => (
                <li key={`${item.tipo}-${item.id}`}>
                  <span className="badge">{item.tipo}</span> <time dateTime={item.data}>{displayDate(item.data)}</time>
                  <p>{item.titulo}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">Não há aulas ou avaliações agendadas nesta oferta.</p>
          )}
        </section>
      </div>

      {teaching && (
        <section className="stack" aria-labelledby="teacher-title" key={offer.id}>
          <div>
            <h2 id="teacher-title">Diário do professor</h2>
            <p className="muted">Alterações ficam restritas à oferta selecionada.</p>
          </div>
          <div className="grid">
            <EntryForm
              title="Criar avaliação"
              onSaved={onChange}
              notify={notify}
              onSessionError={onSessionError}
              onError={() => {
                assessmentTitleRef.current?.focus();
              }}
              action={data =>
                repo.save('avaliacoes', {
                  oferta_id: offer.id,
                  titulo: text(data, 'titulo'),
                  peso: Number(text(data, 'peso').replace(',', '.')),
                  data: text(data, 'data') || undefined,
                })
              }
            >
              {({ error, errorId, clearError }) => (
                <>
                  <div className="field">
                    <label htmlFor={assessmentTitleId}>Título da avaliação</label>
                    <input
                      ref={assessmentTitleRef}
                      id={assessmentTitleId}
                      name="titulo"
                      required
                      maxLength={150}
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={assessmentWeightId}>Peso positivo</label>
                    <input
                      id={assessmentWeightId}
                      name="peso"
                      type="number"
                      step="0.01"
                      min="0.01"
                      defaultValue="1"
                      required
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={assessmentDateId}>Data da avaliação (opcional)</label>
                    <input
                      id={assessmentDateId}
                      name="data"
                      type="date"
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                </>
              )}
            </EntryForm>

            <EntryForm
              title="Lançar ou editar nota"
              onSaved={onChange}
              notify={notify}
              onSessionError={onSessionError}
              onReset={() => {
                setGradeEnrollmentId('');
                setGradeAssessmentId('');
              }}
              onError={() => {
                gradeInputRef.current?.focus();
              }}
              action={data => {
                const matriculaId = text(data, 'matricula_id');
                const avaliacaoId = text(data, 'avaliacao_id');
                const existing = state.notas.find(item => item.matricula_id === matriculaId && item.avaliacao_id === avaliacaoId);
                const parsedValue = parseGrade(text(data, 'valor'));
                return repo.save('notas', {
                  id: existing?.id,
                  oferta_id: offer.id,
                  matricula_id: matriculaId,
                  avaliacao_id: avaliacaoId,
                  valor: parsedValue,
                });
              }}
            >
              {({ error, errorId, clearError }) => (
                <>
                  {(!enrollments.length || !assessments.length) && (
                    <p className="field-hint">
                      {!enrollments.length && !assessments.length
                        ? 'Esta oferta ainda não tem alunos matriculados nem avaliações criadas.'
                        : !enrollments.length
                          ? 'Aguarde matrículas ativas nesta oferta para lançar notas.'
                          : 'Crie ao menos uma avaliação nesta oferta antes de lançar notas.'}
                    </p>
                  )}
                  <div className="field">
                    <label htmlFor={gradeStudentId}>Aluno para nota</label>
                    <select
                      id={gradeStudentId}
                      name="matricula_id"
                      required
                      defaultValue=""
                      onChange={event => {
                        setGradeEnrollmentId(event.target.value);
                        clearError();
                      }}
                    >
                      <option value="" disabled>
                        Selecione um aluno
                      </option>
                      {enrollments.map(item => (
                        <option key={item.id} value={item.id}>
                          {state.alunos.find(studentItem => studentItem.id === item.aluno_id)?.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor={gradeAssessmentFieldId}>Avaliação</label>
                    <select
                      id={gradeAssessmentFieldId}
                      name="avaliacao_id"
                      required
                      defaultValue=""
                      onChange={event => {
                        setGradeAssessmentId(event.target.value);
                        clearError();
                      }}
                    >
                      <option value="" disabled>
                        Selecione uma avaliação
                      </option>
                      {assessments.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                  {gradeEnrollmentId && gradeAssessmentId && (
                    <p className="field-hint" data-testid="grade-selection-status">
                      {selectedGradeRecord === undefined
                        ? 'Situação atual: Pendente (nenhuma nota lançada).'
                        : selectedGradeRecord.valor === 0
                          ? 'Situação atual: 0,00 (zero lançado). Salvar substituirá este registro.'
                          : `Situação atual: ${decimal.format(selectedGradeRecord.valor)}. Salvar substituirá este registro.`}
                    </p>
                  )}
                  <div className="field">
                    <label htmlFor={gradeValueId}>Nota (0 a 10)</label>
                    <input
                      ref={gradeInputRef}
                      id={gradeValueId}
                      name="valor"
                      inputMode="decimal"
                      placeholder="Ex.: 8,75"
                      required
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? `${gradeHelpId} ${errorId}` : gradeHelpId}
                      onChange={clearError}
                    />
                  </div>
                  <p id={gradeHelpId} className="muted small">
                    Use até duas casas decimais. Zero é válido; vazio não será salvo.
                  </p>
                </>
              )}
            </EntryForm>

            <EntryForm
              title="Registrar aula"
              onSaved={onChange}
              notify={notify}
              onSessionError={onSessionError}
              onError={() => {
                lessonTitleRef.current?.focus();
              }}
              action={data => repo.save('aulas', { oferta_id: offer.id, titulo: text(data, 'titulo'), data: text(data, 'data') })}
            >
              {({ error, errorId, clearError }) => (
                <>
                  <div className="field">
                    <label htmlFor={lessonTitleId}>Título da aula</label>
                    <input
                      ref={lessonTitleRef}
                      id={lessonTitleId}
                      name="titulo"
                      required
                      maxLength={150}
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={lessonDateId}>Data da aula</label>
                    <input
                      id={lessonDateId}
                      name="data"
                      type="date"
                      required
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                </>
              )}
            </EntryForm>

            <EntryForm
              title="Registrar ou editar frequência"
              onSaved={onChange}
              notify={notify}
              onSessionError={onSessionError}
              onReset={() => {
                setAttendanceEnrollmentId('');
                setAttendanceLessonId('');
              }}
              onError={() => {
                attendanceStatusRef.current?.focus();
              }}
              action={data => {
                const matriculaId = text(data, 'matricula_id');
                const aulaId = text(data, 'aula_id');
                const existing = state.frequencias.find(item => item.matricula_id === matriculaId && item.aula_id === aulaId);
                const status = text(data, 'status');
                if (status !== 'presente' && status !== 'falta') throw new Error('Selecione P ou F antes de salvar.');
                return repo.save('frequencias', {
                  id: existing?.id,
                  oferta_id: offer.id,
                  matricula_id: matriculaId,
                  aula_id: aulaId,
                  status,
                });
              }}
            >
              {({ error, errorId, clearError }) => (
                <>
                  {(!enrollments.length || !lessons.length) && (
                    <p className="field-hint">
                      {!enrollments.length && !lessons.length
                        ? 'Esta oferta ainda não tem alunos matriculados nem aulas registradas.'
                        : !enrollments.length
                          ? 'Aguarde matrículas ativas nesta oferta para registrar frequência.'
                          : 'Registre ao menos uma aula nesta oferta antes de lançar frequência.'}
                    </p>
                  )}
                  <div className="field">
                    <label htmlFor={attendanceStudentId}>Aluno para frequência</label>
                    <select
                      id={attendanceStudentId}
                      name="matricula_id"
                      required
                      defaultValue=""
                      onChange={event => {
                        setAttendanceEnrollmentId(event.target.value);
                        clearError();
                      }}
                    >
                      <option value="" disabled>
                        Selecione um aluno
                      </option>
                      {enrollments.map(item => (
                        <option key={item.id} value={item.id}>
                          {state.alunos.find(studentItem => studentItem.id === item.aluno_id)?.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor={attendanceLessonFieldId}>Aula</label>
                    <select
                      id={attendanceLessonFieldId}
                      name="aula_id"
                      required
                      defaultValue=""
                      onChange={event => {
                        setAttendanceLessonId(event.target.value);
                        clearError();
                      }}
                    >
                      <option value="" disabled>
                        Selecione uma aula
                      </option>
                      {lessons.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.titulo} · {displayDate(item.data)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {attendanceEnrollmentId && attendanceLessonId && (
                    <p className="field-hint" data-testid="attendance-selection-status">
                      {selectedAttendanceRecord === undefined
                        ? 'Situação atual: Pendente (nenhuma frequência lançada).'
                        : selectedAttendanceRecord.status === 'presente'
                          ? 'Situação atual: P · Presente. Salvar substituirá este registro.'
                          : 'Situação atual: F · Falta. Salvar substituirá este registro.'}
                    </p>
                  )}
                  <div className="field">
                    <label htmlFor={attendanceStatusId}>Presença ou falta</label>
                    <select
                      ref={attendanceStatusRef}
                      id={attendanceStatusId}
                      name="status"
                      required
                      defaultValue=""
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    >
                      <option value="" disabled>
                        Selecione P ou F
                      </option>
                      <option value="presente">P · Presente</option>
                      <option value="falta">F · Falta</option>
                    </select>
                  </div>
                </>
              )}
            </EntryForm>

            <EntryForm
              title="Publicar material"
              onSaved={onChange}
              notify={notify}
              onSessionError={onSessionError}
              onError={() => {
                materialUrlRef.current?.focus();
              }}
              action={data =>
                repo.save('materiais', {
                  oferta_id: offer.id,
                  titulo: text(data, 'titulo'),
                  descricao: text(data, 'descricao'),
                  url: text(data, 'url'),
                })
              }
            >
              {({ error, errorId, clearError }) => (
                <>
                  <div className="field">
                    <label htmlFor={materialTitleId}>Título do material</label>
                    <input
                      id={materialTitleId}
                      name="titulo"
                      required
                      maxLength={150}
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      onChange={clearError}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={materialDescId}>Descrição (opcional)</label>
                    <textarea id={materialDescId} name="descricao" rows={3} maxLength={2000} onChange={clearError} />
                  </div>
                  <div className="field">
                    <label htmlFor={materialUrlId}>URL do material</label>
                    <input
                      ref={materialUrlRef}
                      id={materialUrlId}
                      name="url"
                      type="url"
                      placeholder="https://"
                      required
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? `${urlHelpId} ${errorId}` : urlHelpId}
                      onChange={clearError}
                    />
                  </div>
                  <p id={urlHelpId} className="muted small">
                    Informe um link HTTP ou HTTPS. Arquivos e vídeos não são incorporados à página.
                  </p>
                </>
              )}
            </EntryForm>
          </div>
        </section>
      )}
    </section>
  );
}
