import { useId, useRef, useState, type FormEvent } from 'react';
import { Building2, Monitor } from 'lucide-react';
import type { Profile, Repository, State } from '../domain/types';
import { Button } from './ui/button';

type Props = {
  repo: Repository;
  state: State;
  profile: Profile;
  onChange: () => Promise<void>;
  notify: (text: string, error?: boolean) => void;
  onSessionError?: (cause: unknown) => boolean;
};

type ErrorField = 'sala_id' | 'data' | 'interval' | 'motivo' | null;

type TemporalZonedLike = {
  toInstant(): { toString(): string };
};

type TemporalNamespaceLike = {
  ZonedDateTime?: {
    from(item: string, options?: { disambiguation?: 'compatible' | 'earlier' | 'later' | 'reject' }): TemporalZonedLike;
  };
};

const SAO_PAULO_TZ = 'America/Sao_Paulo';

const localDay = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: SAO_PAULO_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

const show = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    timeZone: SAO_PAULO_TZ,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));

function isRealCalendarDate(dateText: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) return false;
  const check = new Date(`${dateText}T12:00:00Z`);
  return Number.isFinite(check.valueOf()) && check.toISOString().slice(0, 10) === dateText;
}

class FieldValidationError extends Error {
  constructor(
    readonly field: Exclude<ErrorField, null>,
    message: string,
  ) {
    super(message);
  }
}

function toSaoPauloUtcIso(dateText: string, timeText: string, label: string): string {
  if (!isRealCalendarDate(dateText)) {
    throw new FieldValidationError('data', 'Informe uma data válida para a reserva.');
  }
  if (!/^\d{2}:\d{2}$/.test(timeText)) {
    throw new FieldValidationError('interval', `Informe um horário de ${label} válido.`);
  }
  const [hours, minutes] = timeText.split(':').map(Number);
  if (hours > 23 || minutes > 59) {
    throw new FieldValidationError('interval', `Informe um horário de ${label} válido.`);
  }

  // Prefer native Temporal.ZonedDateTime when supported; fallback deterministically to America/Sao_Paulo (-03:00).
  const temporal = (globalThis as { Temporal?: TemporalNamespaceLike }).Temporal;
  if (temporal?.ZonedDateTime?.from) {
    try {
      return temporal.ZonedDateTime.from(`${dateText}T${timeText}:00[${SAO_PAULO_TZ}]`, {
        disambiguation: 'compatible',
      })
        .toInstant()
        .toString();
    } catch {
      throw new FieldValidationError('interval', `Não foi possível interpretar o horário de ${label} em ${SAO_PAULO_TZ}.`);
    }
  }

  const parsed = new Date(`${dateText}T${timeText}:00-03:00`);
  if (!Number.isFinite(parsed.valueOf())) {
    throw new FieldValidationError('interval', `Não foi possível interpretar o horário de ${label}.`);
  }
  return parsed.toISOString();
}

export function Rooms({ repo, state, profile, onChange, notify, onSessionError }: Props) {
  const [day, setDay] = useState('');
  const [room, setRoom] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [errorField, setErrorField] = useState<ErrorField>(null);
  const [listError, setListError] = useState('');
  const lock = useRef(false);
  const roomSelectRef = useRef<HTMLSelectElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const startInputRef = useRef<HTMLInputElement>(null);
  const reasonInputRef = useRef<HTMLInputElement>(null);
  const idPrefix = useId();
  const formErrorId = `${idPrefix}-form-error`;
  const roomHelpId = `${idPrefix}-room-help`;
  const roomFieldId = `${idPrefix}-sala`;
  const dateFieldId = `${idPrefix}-data`;
  const startFieldId = `${idPrefix}-inicio`;
  const endFieldId = `${idPrefix}-fim`;
  const reasonFieldId = `${idPrefix}-motivo`;

  const activeRooms = state.salas.filter(item => item.ativa);
  const reservations = state.reservas
    .filter(item => (!day || localDay(new Date(item.inicio)) === day) && (!room || item.sala_id === room))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  const hasFilters = Boolean(day || room);

  const clearFormError = () => {
    if (formError) {
      setFormError('');
      setErrorField(null);
    }
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setSubmitting(true);
    setFormError('');
    setErrorField(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const salaId = String(formData.get('sala_id') ?? '').trim();
      const date = String(formData.get('data') ?? '').trim();
      const startTime = String(formData.get('inicio') ?? '').trim();
      const endTime = String(formData.get('fim') ?? '').trim();
      const motivo = String(formData.get('motivo') ?? '').trim();

      if (!salaId) throw new FieldValidationError('sala_id', 'Selecione um ambiente ativo antes de registrar a reserva.');
      const inicio = toSaoPauloUtcIso(date, startTime, 'início');
      const fim = toSaoPauloUtcIso(date, endTime, 'término');
      if (Date.parse(fim) <= Date.parse(inicio)) {
        throw new FieldValidationError('interval', 'O horário de término deve ser posterior ao horário de início.');
      }
      if (!motivo) throw new FieldValidationError('motivo', 'Informe o motivo da reserva.');

      await repo.reserve({ sala_id: salaId, inicio, fim, motivo });
      await onChange();
      form.reset();
      notify('Reserva registrada com sucesso.');
    } catch (cause) {
      if (onSessionError?.(cause)) return;
      const message = cause instanceof Error ? cause.message : 'Não foi possível registrar a reserva. Tente novamente.';
      const targetField: Exclude<ErrorField, null> = cause instanceof FieldValidationError ? cause.field : 'interval';
      setFormError(message);
      setErrorField(targetField);
      notify('');
      if (targetField === 'sala_id') roomSelectRef.current?.focus();
      else if (targetField === 'data') dateInputRef.current?.focus();
      else if (targetField === 'motivo') reasonInputRef.current?.focus();
      else startInputRef.current?.focus();
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  }

  async function cancel(id: string) {
    if (lock.current) return;
    lock.current = true;
    setCancelingId(id);
    setListError('');
    try {
      await repo.cancelReservation(id);
      await onChange();
      notify('Reserva cancelada. Horário liberado.');
    } catch (cause) {
      if (onSessionError?.(cause)) return;
      const message = cause instanceof Error ? cause.message : 'Não foi possível cancelar a reserva. Tente novamente.';
      setListError(message);
      notify('');
    } finally {
      lock.current = false;
      setCancelingId(null);
    }
  }

  return (
    <div className="stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">ESPAÇOS PARA APRENDER</p>
          <h1>Salas e laboratórios</h1>
          <p className="muted">Disponibilidade e reservas · Horário de Brasília ({SAO_PAULO_TZ}).</p>
        </div>
      </header>

      <section className="grid three" aria-label="Ambientes">
        {state.salas.map(item => (
          <article className="card room-card" key={item.id}>
            <div className="room-card-head">
              <span className="room-symbol" aria-hidden="true">
                {item.codigo.startsWith('LAB') ? <Monitor size={26} /> : <Building2 size={26} />}
              </span>
              <span className={`status-pill ${item.ativa ? 'status-present' : 'status-pending'}`}>
                {item.ativa ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <h2>{item.nome}</h2>
            <p className="muted">{item.codigo}</p>
          </article>
        ))}
      </section>

      <div className="grid two">
        <section className="card stack" aria-labelledby="availability-title">
          <h2 id="availability-title">Consultar disponibilidade</h2>
          <div className="field">
            <label htmlFor="filter-date">Filtrar por data</label>
            <input type="date" id="filter-date" value={day} onChange={event => setDay(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="filter-room">Filtrar por ambiente</label>
            <select id="filter-room" value={room} onChange={event => setRoom(event.target.value)}>
              <option value="">Todos os ambientes</option>
              {state.salas.map(item => (
                <option key={item.id} value={item.id}>
                  {item.nome}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={!hasFilters}
            onClick={() => {
              setDay('');
              setRoom('');
            }}
          >
            Limpar filtros
          </Button>
          {listError && (
            <p role="alert" className="form-error">
              {listError}
            </p>
          )}
          <p className="muted small" data-testid="reservation-count" aria-live="polite" aria-atomic="true">
            {reservations.length} {reservations.length === 1 ? 'registro exibido' : 'registros exibidos'}
            {hasFilters ? ' para o filtro atual.' : '.'}
          </p>
          <div className="record-list" data-testid="reservation-list">
            {reservations.map(item => {
              const roomName = state.salas.find(sala => sala.id === item.sala_id)?.nome ?? 'Ambiente';
              const isOwner = item.solicitante_profile_id === profile.id;
              const canCancel = item.status === 'ativa' && (profile.papel === 'admin' || isOwner);
              const isCanceling = cancelingId === item.id;
              return (
                <article
                  className="record"
                  key={item.id}
                  data-testid={`reservation-item-${item.id}`}
                  data-reservation-status={item.status}
                >
                  <div>
                    <strong>{roomName}</strong>
                    <p>
                      <time dateTime={item.inicio}>{show(item.inicio)}</time> até{' '}
                      <time dateTime={item.fim}>{show(item.fim)}</time>
                    </p>
                    <div className="actions">
                      <span
                        className={`status-pill ${item.status === 'ativa' ? 'status-recorded' : 'status-pending'}`}
                      >
                        {item.status === 'ativa' ? 'Ocupado' : 'Cancelada'}
                      </span>
                      {profile.papel === 'professor' && isOwner && <span className="badge">Minha reserva</span>}
                    </div>
                    {profile.papel !== 'aluno' && item.motivo && <p>{item.motivo}</p>}
                  </div>
                  {canCancel && (
                    <Button
                      type="button"
                      variant="secondary"
                      aria-label={`Cancelar reserva de ${roomName} em ${show(item.inicio)}`}
                      disabled={submitting || cancelingId !== null}
                      onClick={() => void cancel(item.id)}
                    >
                      {isCanceling ? 'Cancelando…' : 'Cancelar reserva'}
                    </Button>
                  )}
                </article>
              );
            })}
            {!reservations.length && (
              <p className="muted">
                {hasFilters
                  ? 'Nenhuma reserva encontrada para os filtros aplicados. Limpe os filtros para ver todos os horários ou escolha outro intervalo.'
                  : 'Nenhuma reserva registrada até o momento. Intervalos adjacentes são permitidos.'}
              </p>
            )}
          </div>
        </section>

        {profile.papel === 'professor' ? (
          <form
            className="card stack"
            aria-label="Criar reserva"
            aria-busy={submitting}
            onSubmit={event => void submit(event)}
          >
            <h2>Reservar um ambiente</h2>
            {!activeRooms.length && (
              <p className="field-hint">Nenhum ambiente ativo está disponível para reserva no momento.</p>
            )}
            <div className="field">
              <label htmlFor={roomFieldId}>Ambiente da reserva</label>
              <select
                ref={roomSelectRef}
                id={roomFieldId}
                name="sala_id"
                required
                defaultValue=""
                aria-invalid={errorField === 'sala_id' ? 'true' : 'false'}
                aria-describedby={errorField === 'sala_id' ? formErrorId : undefined}
                onChange={clearFormError}
              >
                <option value="" disabled>
                  Selecione um ambiente
                </option>
                {activeRooms.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor={dateFieldId}>Data da reserva</label>
              <input
                ref={dateInputRef}
                id={dateFieldId}
                name="data"
                type="date"
                required
                aria-invalid={errorField === 'data' ? 'true' : 'false'}
                aria-describedby={errorField === 'data' ? `${roomHelpId} ${formErrorId}` : roomHelpId}
                onChange={clearFormError}
              />
            </div>
            <div className="grid two">
              <div className="field">
                <label htmlFor={startFieldId}>Início</label>
                <input
                  ref={startInputRef}
                  id={startFieldId}
                  name="inicio"
                  type="time"
                  required
                  aria-invalid={errorField === 'interval' ? 'true' : 'false'}
                  aria-describedby={errorField === 'interval' ? `${roomHelpId} ${formErrorId}` : roomHelpId}
                  onChange={clearFormError}
                />
              </div>
              <div className="field">
                <label htmlFor={endFieldId}>Fim</label>
                <input
                  id={endFieldId}
                  name="fim"
                  type="time"
                  required
                  aria-invalid={errorField === 'interval' ? 'true' : 'false'}
                  aria-describedby={errorField === 'interval' ? `${roomHelpId} ${formErrorId}` : roomHelpId}
                  onChange={clearFormError}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor={reasonFieldId}>Motivo da reserva</label>
              <input
                ref={reasonInputRef}
                id={reasonFieldId}
                name="motivo"
                required
                maxLength={200}
                aria-invalid={errorField === 'motivo' ? 'true' : 'false'}
                aria-describedby={errorField === 'motivo' ? formErrorId : undefined}
                onChange={clearFormError}
              />
            </div>
            <p id={roomHelpId} className="muted small">
              Início futuro e término na mesma data. Os horários são convertidos de {SAO_PAULO_TZ} para UTC. Intervalos
              adjacentes (ex.: 14h–15h e 15h–16h) são aceitos.
            </p>
            {formError && (
              <p id={formErrorId} role="alert" className="form-error">
                {formError}
              </p>
            )}
            <Button type="submit" disabled={submitting || cancelingId !== null || !activeRooms.length}>
              {submitting ? 'Registrando…' : 'Registrar reserva'}
            </Button>
          </form>
        ) : (
          <section className="card stack">
            <h2>{profile.papel === 'aluno' ? 'Planeje seus estudos' : 'Manutenção dos espaços'}</h2>
            <p>
              {profile.papel === 'aluno'
                ? 'Consulte os horários ocupados. A identidade e o motivo de outros reservantes não são exibidos ao aluno.'
                : 'O admin técnico pode consultar e cancelar reservas para manutenção. A criação de reservas é feita pelo professor.'}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
