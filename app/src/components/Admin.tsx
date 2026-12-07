import { useId, useRef, useState } from 'react';
import type { Repository, SaveData, SaveEntity, State } from '../domain/types';
import { Button } from './ui/button';

type Props = {
  repo: Repository;
  state: State;
  onChange: () => Promise<void>;
  notify: (text: string, error?: boolean) => void;
  onSessionError?: (cause: unknown) => boolean;
};

type Field = {
  key: string;
  label: string;
  type?: string;
  multiline?: boolean;
  optional?: boolean;
  choices?: { id: string; nome: string }[];
};

const entities: Partial<Record<SaveEntity, string>> = {
  alunos: 'Alunos',
  professores: 'Docentes',
  disciplinas: 'Disciplinas',
  periodos: 'Períodos',
  turmas: 'Turmas',
  ofertas_disciplina: 'Ofertas',
  salas: 'Ambientes',
};

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const parsed = new Date(`${value.slice(0, 10)}T12:00:00-03:00`);
  if (!Number.isFinite(parsed.valueOf())) return value;
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(parsed);
}

export function Admin({ repo, state, onChange, notify, onSessionError }: Props) {
  const [entity, setEntity] = useState<SaveEntity>('alunos');
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const formSession = useRef(0);
  const formErrorId = useId();

  const base: Field[] = [{ key: 'nome', label: 'Nome' }];
  const code: Field = { key: 'codigo', label: 'Código' };

  const fields: Partial<Record<SaveEntity, Field[]>> = {
    alunos: [
      ...base,
      { key: 'matricula', label: 'Matrícula' },
      { key: 'email', label: 'E-mail (opcional)', type: 'email', optional: true },
      {
        key: 'status',
        label: 'Situação',
        choices: [
          { id: 'ativo', nome: 'Ativo' },
          { id: 'inativo', nome: 'Inativo' },
        ],
      },
    ],
    professores: [
      ...base,
      {
        key: 'status',
        label: 'Situação',
        choices: [
          { id: 'ativo', nome: 'Ativo' },
          { id: 'inativo', nome: 'Inativo' },
        ],
      },
    ],
    disciplinas: [
      code,
      ...base,
      { key: 'carga_horaria', label: 'Carga horária', type: 'number' },
      { key: 'descricao', label: 'Descrição (opcional)', multiline: true, optional: true },
    ],
    periodos: [
      code,
      { key: 'inicio', label: 'Início', type: 'date' },
      { key: 'fim', label: 'Fim', type: 'date' },
    ],
    turmas: [code, ...base],
    ofertas_disciplina: [
      code,
      { key: 'disciplina_id', label: 'Disciplina', choices: state.disciplinas.map(item => ({ id: item.id, nome: item.nome })) },
      { key: 'turma_id', label: 'Turma', choices: state.turmas.map(item => ({ id: item.id, nome: item.codigo })) },
      { key: 'periodo_id', label: 'Período', choices: state.periodos.map(item => ({ id: item.id, nome: item.codigo })) },
      {
        key: 'professor_id',
        label: 'Docente responsável',
        choices: state.professores.filter(item => item.status === 'ativo').map(item => ({ id: item.id, nome: item.nome })),
      },
      { key: 'plano_ensino', label: 'Plano de ensino', multiline: true },
      { key: 'referencias', label: 'Referências', multiline: true },
    ],
    salas: [
      code,
      ...base,
      {
        key: 'ativa',
        label: 'Situação',
        choices: [
          { id: 'true', nome: 'Ativo' },
          { id: 'false', nome: 'Inativo' },
        ],
      },
    ],
  };

  const rows = state[entity] as unknown as Record<string, unknown>[];

  function rowSubtitle(row: Record<string, unknown>): string {
    if (entity === 'alunos') {
      const mat = String(row.matricula ?? '');
      const email = typeof row.email === 'string' && row.email ? ` · ${row.email}` : '';
      return `${mat}${email}`;
    }
    if (entity === 'professores') {
      return typeof row.email === 'string' && row.email ? row.email : 'Docente cadastrado';
    }
    if (entity === 'disciplinas') {
      return `${String(row.codigo ?? '')} · ${String(row.carga_horaria ?? '')}h`;
    }
    if (entity === 'periodos') {
      return `${formatDate(row.inicio)} a ${formatDate(row.fim)}`;
    }
    if (entity === 'ofertas_disciplina') {
      const subject = state.disciplinas.find(item => item.id === row.disciplina_id)?.nome ?? 'Disciplina';
      const group = state.turmas.find(item => item.id === row.turma_id)?.codigo ?? '';
      const period = state.periodos.find(item => item.id === row.periodo_id)?.codigo ?? '';
      const teacher = state.professores.find(item => item.id === row.professor_id)?.nome ?? 'Docente';
      return `${subject} · ${group} · ${period} · ${teacher}`;
    }
    return String(row.codigo ?? '');
  }

  async function submit() {
    if (saving) return;
    const currentForm = formSession.current;
    setSaving(true);
    setFormError('');
    try {
      const payload: Record<string, unknown> = { ...values };
      if (entity === 'disciplinas') {
        const hours = Number(values.carga_horaria);
        if (!Number.isFinite(hours) || hours <= 0) {
          throw new Error('Carga horária deve ser um número positivo.');
        }
        payload.carga_horaria = hours;
      }
      if (entity === 'periodos' && values.inicio && values.fim && values.fim < values.inicio) {
        throw new Error('A data final do período deve ser igual ou posterior à data inicial.');
      }
      if (entity === 'salas') {
        payload.ativa = values.ativa !== 'false';
      }
      await repo.save(entity, payload as SaveData);
      await onChange();
      if (currentForm === formSession.current) {
        setValues({});
      }
      notify('Cadastro salvo com sucesso.');
    } catch (cause) {
      if (onSessionError?.(cause)) return;
      if (currentForm === formSession.current) {
        const message = cause instanceof Error ? cause.message : 'Não foi possível salvar o cadastro.';
        setFormError(message);
        notify('');
        const firstKey = fields[entity]?.[0]?.key;
        if (firstKey) document.getElementById(`admin-${firstKey}`)?.focus();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">BASE DO ESPAÇO ACADÊMICO</p>
          <h1>Cadastros e ofertas</h1>
          <p className="muted">Organize a estrutura, preservando os históricos.</p>
        </div>
      </header>

      <div className="tabs" role="group" aria-label="Tipo de cadastro">
        {Object.entries(entities).map(([key, name]) => (
          <Button
            key={key}
            type="button"
            variant={entity === key ? 'default' : 'secondary'}
            aria-pressed={entity === key}
            disabled={saving}
            onClick={() => {
              formSession.current += 1;
              setEntity(key as SaveEntity);
              setValues({});
              setFormError('');
            }}
          >
            {name}
          </Button>
        ))}
      </div>

      <div className="grid two">
        <section className="card stack" aria-labelledby="admin-form-title">
          <h2 id="admin-form-title">
            {values.id ? 'Editar cadastro' : 'Novo cadastro'} · {entities[entity]}
          </h2>
          <form
            onSubmit={event => {
              event.preventDefault();
              void submit();
            }}
            className="stack"
            aria-busy={saving}
          >
            {fields[entity]?.map(field => (
              <div className="field" key={field.key}>
                <label htmlFor={`admin-${field.key}`}>{field.label}</label>
                {field.choices ? (
                  <select
                    id={`admin-${field.key}`}
                    value={values[field.key] ?? ''}
                    required
                    aria-invalid={formError ? 'true' : 'false'}
                    aria-describedby={formError ? formErrorId : undefined}
                    onChange={event => {
                      if (formError) setFormError('');
                      setValues(current => ({ ...current, [field.key]: event.target.value }));
                    }}
                  >
                    <option value="">Selecione</option>
                    {field.choices.map(choice => (
                      <option key={choice.id} value={choice.id}>
                        {choice.nome}
                      </option>
                    ))}
                  </select>
                ) : field.multiline ? (
                  <textarea
                    id={`admin-${field.key}`}
                    rows={3}
                    required={!field.optional}
                    value={values[field.key] ?? ''}
                    aria-invalid={formError ? 'true' : 'false'}
                    aria-describedby={formError ? formErrorId : undefined}
                    onChange={event => {
                      if (formError) setFormError('');
                      setValues(current => ({ ...current, [field.key]: event.target.value }));
                    }}
                  />
                ) : (
                  <input
                    id={`admin-${field.key}`}
                    type={field.type ?? 'text'}
                    required={!field.optional}
                    min={field.type === 'number' ? 1 : undefined}
                    value={values[field.key] ?? ''}
                    aria-invalid={formError ? 'true' : 'false'}
                    aria-describedby={formError ? formErrorId : undefined}
                    onChange={event => {
                      if (formError) setFormError('');
                      setValues(current => ({ ...current, [field.key]: event.target.value }));
                    }}
                  />
                )}
              </div>
            ))}

            {formError && (
              <p id={formErrorId} role="alert" className="form-error">
                {formError}
              </p>
            )}

            <div className="actions">
              <Button type="submit" disabled={saving}>
                {saving ? 'Salvando…' : 'Salvar cadastro'}
              </Button>
              {values.id && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => {
                    formSession.current += 1;
                    setValues({});
                    setFormError('');
                  }}
                >
                  Cancelar edição
                </Button>
              )}
            </div>
          </form>
          <p className="muted small">
            Cadastro acadêmico não cria conta de acesso nem permite atribuir papéis. O provisionamento Auth é
            administrativo.
          </p>
        </section>

        <section className="card" aria-labelledby="admin-list-title">
          <h2 id="admin-list-title">{entities[entity]} registrados</h2>
          <div className="record-list">
            {rows.map(row => {
              const title = String(row.nome ?? row.codigo);
              const isInactive = row.status === 'inativo' || row.ativa === false;
              const hasStatus = row.status === 'ativo' || row.status === 'inativo' || typeof row.ativa === 'boolean';
              return (
                <div className="record" key={String(row.id)}>
                  <div>
                    <strong>{title}</strong>
                    <p>{rowSubtitle(row)}</p>
                    {hasStatus && (
                      <div className="actions">
                        <span className={`status-pill ${isInactive ? 'status-pending' : 'status-present'}`}>
                          {isInactive ? 'Inativo' : 'Ativo'}
                        </span>
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    aria-label={`Editar ${title}`}
                    disabled={saving}
                    onClick={() => {
                      formSession.current += 1;
                      setFormError('');
                      setValues(
                        Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value == null ? '' : String(value)])),
                      );
                      document.getElementById(`admin-${fields[entity]?.[0]?.key}`)?.focus();
                    }}
                  >
                    Editar
                  </Button>
                </div>
              );
            })}
            {!rows.length && <p className="muted">Nenhum registro nesta categoria.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
