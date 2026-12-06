import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  Moon,
  Settings2,
  ShieldCheck,
  Sprout,
  Sun,
  UsersRound,
} from 'lucide-react';
import { repository as repo } from '@repository';
import type { Profile, State } from './domain/types';
import { Button } from './components/ui/button';
import { Enrollments } from './components/Enrollments';
import { Admin } from './components/Admin';
import { Academic } from './components/Academic';
import { Rooms } from './components/Rooms';

const route = () => location.hash.replace(/^#\/?/, '') || 'inicio';

function isSessionInvalid(cause: unknown): boolean {
  return typeof cause === 'object' && cause !== null && 'code' in cause && (cause as { code?: unknown }).code === 'SESSION_INVALID';
}

function errorMessage(cause: unknown, fallback = 'Não foi possível concluir a operação. Tente novamente.'): string {
  return cause instanceof Error && cause.message ? cause.message : fallback;
}

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [data, setData] = useState<State | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [page, setPage] = useState(route);
  const [status, setStatus] = useState({ text: '', error: false });
  const [pending, setPending] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('gralia.theme') ?? 'light';
    } catch {
      return 'light';
    }
  });
  const [resetOpen, setResetOpen] = useState(false);
  const heading = useRef<HTMLDivElement>(null);
  const [online, setOnline] = useState(navigator.onLine);
  const sessionEpochRef = useRef(0);
  const [sessionEpoch, setSessionEpoch] = useState(0);

  const notify = (text: string, error = false) => setStatus({ text, error });

  function advanceSessionEpoch(): number {
    sessionEpochRef.current += 1;
    setSessionEpoch(sessionEpochRef.current);
    return sessionEpochRef.current;
  }

  function handleSessionError(cause: unknown, expectedEpoch = sessionEpochRef.current): boolean {
    if (!isSessionInvalid(cause)) return false;
    if (expectedEpoch !== sessionEpochRef.current) return true;
    advanceSessionEpoch();
    setData(null);
    setProfile(null);
    notify(errorMessage(cause, 'Sua sessão não é válida. Entre novamente para continuar.'), true);
    return true;
  }

  const onSessionError = (cause: unknown) => handleSessionError(cause, sessionEpoch);

  async function refresh() {
    const epoch = sessionEpochRef.current;
    try {
      const current = await repo.session();
      if (epoch !== sessionEpochRef.current) return;
      if (!current) {
        const invalidError = Object.assign(new Error('Sua sessão não é válida. Entre novamente para continuar.'), {
          code: 'SESSION_INVALID',
        });
        handleSessionError(invalidError, epoch);
        throw invalidError;
      }
      const snapshot = await repo.read();
      if (epoch !== sessionEpochRef.current) return;
      setProfile(current);
      setData(snapshot);
    } catch (cause) {
      handleSessionError(cause, epoch);
      throw cause;
    }
  }

  useEffect(() => {
    let active = true;
    const epoch = sessionEpochRef.current;
    repo
      .session()
      .then(async current => {
        if (!active || epoch !== sessionEpochRef.current) return;
        if (!current) {
          setProfile(null);
          setData(null);
          return;
        }
        const snapshot = await repo.read();
        if (active && epoch === sessionEpochRef.current) {
          setProfile(current);
          setData(snapshot);
        }
      })
      .catch(cause => {
        if (!active || epoch !== sessionEpochRef.current) return;
        if (!handleSessionError(cause, epoch)) {
          notify(errorMessage(cause), true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const change = () => {
      setPage(route());
      setStatus({ text: '', error: false });
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useLayoutEffect(() => {
    if (profile) heading.current?.focus();
  }, [page, profile?.id]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('gralia.theme', theme);
    } catch {
      /* Theme can still apply without storage. */
    }
  }, [theme]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  async function signIn(form: HTMLFormElement) {
    if (pending) return;
    const epoch = advanceSessionEpoch();
    setPending(true);
    setStatus({ text: '', error: false });
    const formData = new FormData(form);
    try {
      const signedProfile = await repo.signIn({
        alias: String(formData.get('alias') ?? ''),
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      });
      if (epoch !== sessionEpochRef.current) return;
      const snapshot = await repo.read();
      if (epoch !== sessionEpochRef.current) return;
      setProfile(signedProfile);
      setData(snapshot);
      location.hash = '/inicio';
      notify('');
    } catch (cause) {
      if (!handleSessionError(cause, epoch)) notify(errorMessage(cause), true);
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    setPending(true);
    try {
      await repo.signOut();
      advanceSessionEpoch();
      setData(null);
      setProfile(null);
      location.hash = '/inicio';
      notify('Sessão encerrada.');
    } catch (cause) {
      notify(errorMessage(cause), true);
    } finally {
      setPending(false);
    }
  }

  async function reset() {
    setPending(true);
    try {
      await repo.reset?.();
      advanceSessionEpoch();
      setData(null);
      setProfile(null);
      setResetOpen(false);
      location.hash = '/inicio';
      notify('Demonstração restaurada. Entre com uma conta de teste.');
    } catch (cause) {
      notify(errorMessage(cause), true);
    } finally {
      setPending(false);
    }
  }

  async function retryLoad() {
    if (retrying) return;
    const epoch = sessionEpochRef.current;
    setRetrying(true);
    try {
      await refresh();
      notify('');
    } catch (cause) {
      if (!handleSessionError(cause, epoch)) notify(errorMessage(cause), true);
    } finally {
      setRetrying(false);
    }
  }

  const nav = [
    { id: 'inicio', label: 'Visão geral', icon: Home },
    ...(profile?.papel === 'admin'
      ? [
          { id: 'matriculas', label: 'Matrículas', icon: UsersRound },
          { id: 'cadastros', label: 'Cadastros e ofertas', icon: Settings2 },
        ]
      : [{ id: 'disciplinas', label: 'Minhas disciplinas', icon: BookOpen }]),
    { id: 'salas', label: 'Salas e laboratórios', icon: CalendarDays },
    { id: 'ajuda', label: 'Ajuda e privacidade', icon: HelpCircle },
  ];

  const demo = __DEMO__;

  const themeButton = (
    <Button
      variant="secondary"
      aria-label="Alternar tema"
      onClick={() => setTheme(current => (current === 'light' ? 'dark' : 'light'))}
    >
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
      <span className="theme-label">{theme === 'light' ? 'Tema escuro' : 'Tema claro'}</span>
    </Button>
  );

  const resetControl = demo && (
    <Dialog.Root open={resetOpen} onOpenChange={setResetOpen}>
      <Dialog.Trigger asChild>
        <button className="text-button">Restaurar demonstração</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal-content">
          <Dialog.Title>Restaurar dados fictícios?</Dialog.Title>
          <Dialog.Description>
            Alterações da demonstração neste navegador serão substituídas pelas fixtures. Outras chaves do navegador
            serão preservadas. Sua sessão será encerrada.
          </Dialog.Description>
          <div className="actions">
            <Dialog.Close asChild>
              <Button variant="secondary" disabled={pending}>
                Manter alterações
              </Button>
            </Dialog.Close>
            <Button variant="destructive" disabled={pending} onClick={() => void reset()}>
              {pending ? 'Restaurando…' : 'Restaurar dados'}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={event => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Pular para o conteúdo
      </a>

      {demo && (
        <div className="demo-banner">
          <span className="demo-dot" />
          Demonstração com dados fictícios
          <span className="banner-detail"> · Entrada simulada por conta de teste</span>
        </div>
      )}

      {!online && (
        <p role="status" className="offline">
          Sem conexão de rede.{' '}
          {demo
            ? 'A demonstração utiliza os dados locais deste navegador.'
            : 'Operações do Supabase exigem conexão; aguarde antes de enviar.'}
        </p>
      )}

      {loading ? (
        <main id="main-content" tabIndex={-1} className="loading-screen">
          <div className="wordmark">
            Gral<span>.ia</span>
          </div>
          <p role="status">Preparando seu espaço acadêmico…</p>
        </main>
      ) : !profile ? (
        <div className="login-layout">
          <section className="login-story">
            <div className="wordmark">
              Gral<span>.ia</span>
            </div>
            <p className="brand-caption">ESPAÇO ACADÊMICO</p>
            <div className="login-copy">
              <span className="outline-badge">
                <Sprout size={16} /> Conhecimento que cria raízes
              </span>
              <h1>
                Seu aprendizado.
                <br />
                Mais perto.
              </h1>
              <p>
                Disciplinas, trajetórias e espaços.
                <br />
                Um lugar para acompanhar o que importa.
              </p>
              <div className="landscape" aria-hidden="true">
                <span className="mountain m1" />
                <span className="mountain m2" />
                <span className="pine">↟</span>
                <span className="landscape-line" />
              </div>
            </div>
            <p className="login-footer">
              Projeto Integrador · Sistema acadêmico
              <br />
              Igor Felipe Wolff · CEDUP Renato Ramos da Silva
            </p>
          </section>

          <main className="login-main" id="main-content" tabIndex={-1}>
            <div className="login-tools">{themeButton}</div>
            <div className="login-form stack">
              <span className="icon-tile">
                <GraduationCap size={26} />
              </span>
              <div>
                <p className="eyebrow">BEM-VINDO AO GRAL.IA</p>
                <h2>Entre no seu espaço</h2>
                <p className="muted">
                  {demo
                    ? 'Explore os fluxos com dados sintéticos e persistência neste navegador.'
                    : 'Use a conta provisionada pelo responsável pelo ambiente.'}
                </p>
              </div>
              <div
                role={status.error ? 'alert' : 'status'}
                className={status.text ? `message ${status.error ? 'error' : 'success'}` : 'sr-only'}
              >
                {status.text}
              </div>
              <form
                onSubmit={event => {
                  event.preventDefault();
                  void signIn(event.currentTarget);
                }}
                className="stack"
                aria-busy={pending}
              >
                {demo ? (
                  <>
                    <label className="field" htmlFor="demo-account">
                      Conta de teste
                      <select name="alias" id="demo-account" defaultValue="ADMIN-QA">
                        <option value="ADMIN-QA">ADMIN-QA · Admin técnico</option>
                        <option value="ALUNO-A">ALUNO-A · Aluno Teste A</option>
                        <option value="ALUNO-B">ALUNO-B · Aluno Teste B</option>
                        <option value="PROF-A">PROF-A · Professor Teste A</option>
                        <option value="PROF-B">PROF-B · Professor Teste B</option>
                      </select>
                    </label>
                    <Button disabled={pending}>
                      {pending ? 'Entrando…' : 'Entrar na demonstração'}
                      <ArrowUpRight size={18} />
                    </Button>
                    <p className="muted small">
                      <ShieldCheck size={16} className="inline-icon" /> A seleção de perfil é uma simulação, sem
                      autenticação segura.
                    </p>
                  </>
                ) : (
                  <>
                    <label className="field">
                      E-mail
                      <input name="email" type="email" autoComplete="username" required />
                    </label>
                    <label className="field">
                      Senha
                      <input name="password" type="password" autoComplete="current-password" required />
                    </label>
                    <Button disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</Button>
                  </>
                )}
              </form>
              {resetControl}
              <p className="login-note">
                Convenções de notas, frequência e reservas são demonstrativas; este protótipo não substitui registros
                oficiais.
              </p>
            </div>
          </main>
        </div>
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <a href="#/inicio" className="brand-link" aria-label="Gral.ia início">
              <span className="wordmark">
                Gral<span>.ia</span>
              </span>
              <span className="brand-caption">ESPAÇO ACADÊMICO</span>
            </a>
            <p className="nav-caption">ACOMPANHE SUA JORNADA</p>
            <nav aria-label="Navegação principal">
              {nav.map(item => (
                <a
                  href={`#/${item.id}`}
                  key={item.id}
                  className={page === item.id ? 'active' : ''}
                  aria-current={page === item.id ? 'page' : undefined}
                >
                  <item.icon size={19} />
                  <span>{item.label}</span>
                  {page === item.id && <span className="nav-dot" />}
                </a>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <span className="outline-badge">
                <Sprout size={16} /> Aprender transforma.
              </span>
              <p>
                Construído para aproximar
                <br />
                pessoas e conhecimento.
              </p>
            </div>
          </aside>

          <div className="workspace">
            <header className="topbar">
              <span className="breadcrumb">
                <LayoutGrid size={16} /> Seu espaço / <strong>{nav.find(item => item.id === page)?.label ?? 'Acesso'}</strong>
              </span>
              <div className="topbar-actions">
                {themeButton}
                <div className="profile-chip">
                  <span className="avatar small-avatar">
                    {profile.nome
                      .split(' ')
                      .map(part => part[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <div>
                    <strong>{profile.nome}</strong>
                    <small>
                      {profile.papel === 'admin'
                        ? 'Admin técnico'
                        : profile.papel === 'professor'
                          ? 'Professor'
                          : 'Aluno'}
                    </small>
                  </div>
                </div>
                <Button variant="secondary" disabled={pending} onClick={() => void signOut()}>
                  <LogOut size={16} />
                  <span>Sair</span>
                </Button>
              </div>
            </header>

            <main id="main-content" tabIndex={-1} className="main-content">
              <div ref={heading} tabIndex={-1} className="focus-anchor" />
              <div
                role={status.error ? 'alert' : 'status'}
                className={status.text ? `message ${status.error ? 'error' : 'success'}` : 'sr-only'}
              >
                {status.text}
              </div>

              {!data ? (
                <section className="card stack">
                  <h1>Dados indisponíveis</h1>
                  <p className="muted">Não foi possível carregar o estado atual da sua sessão acadêmica.</p>
                  <Button disabled={retrying} onClick={() => void retryLoad()}>
                    {retrying ? 'Carregando…' : 'Tentar novamente'}
                  </Button>
                </section>
              ) : page === 'inicio' ? (
                <HomePage profile={profile} state={data} />
              ) : page === 'matriculas' || page === 'cadastros' ? (
                profile.papel === 'admin' ? (
                  page === 'matriculas' ? (
                    <Enrollments
                      repo={repo}
                      state={data}
                      onChange={refresh}
                      notify={notify}
                      onSessionError={onSessionError}
                    />
                  ) : (
                    <Admin
                      repo={repo}
                      state={data}
                      onChange={refresh}
                      notify={notify}
                      onSessionError={onSessionError}
                    />
                  )
                ) : (
                  <Denied />
                )
              ) : page === 'disciplinas' ? (
                <Academic
                  key={profile.id}
                  repo={repo}
                  state={data}
                  profile={profile}
                  onChange={refresh}
                  notify={notify}
                  onSessionError={onSessionError}
                />
              ) : page === 'salas' ? (
                <Rooms
                  repo={repo}
                  state={data}
                  profile={profile}
                  onChange={refresh}
                  notify={notify}
                  onSessionError={onSessionError}
                />
              ) : page === 'ajuda' ? (
                <section className="card stack">
                  <h1>Ajuda e privacidade</h1>
                  <h2>Áreas do Gral.ia</h2>
                  <p>
                    O Gral.ia organiza vínculos acadêmicos, disciplinas, avaliações, notas, frequência, materiais e
                    espaços de estudo. As convenções acadêmicas estão descritas na documentação do projeto.
                  </p>
                  <h2>Dados e acesso</h2>
                  <p>
                    {demo
                      ? 'Somente dados fictícios são gravados neste navegador. A entrada simulada não comprova segurança de servidor.'
                      : 'Sua sessão é autenticada pelo Supabase; as permissões são aplicadas no banco.'}{' '}
                    Cadastros acadêmicos não criam contas de acesso.
                  </p>
                  <h2>Acessibilidade</h2>
                  <p>
                    Navegação por teclado, foco visível, temas e mensagens anunciadas estão disponíveis. WCAG 2.2 AA e
                    eMAG 3.1 orientam as verificações; não há certificação integral.
                  </p>
                  <h2>Limites desta rodada</h2>
                  <p>
                    Biblioteca, financeiro, secretaria documental, IA, mensagens, upload real e integrações
                    institucionais não estão disponíveis.
                  </p>
                </section>
              ) : (
                <section className="card">
                  <h1>Página não encontrada</h1>
                  <a href="#/inicio">Voltar ao início</a>
                </section>
              )}

              <footer className="page-footer">
                <span>Gral.ia · Aprendizado em conexão</span>
                <span>{demo ? 'Demonstração · Dados fictícios' : 'Sistema acadêmico'}</span>
                {resetControl}
              </footer>
            </main>
          </div>
        </div>
      )}
    </>
  );
}

function Denied() {
  return (
    <section className="card stack">
      <h1>Acesso negado</h1>
      <p>Seu perfil não tem permissão para esta área.</p>
      <a href="#/inicio">Voltar para a visão geral</a>
    </section>
  );
}

function HomePage({ profile, state }: { profile: Profile; state: State }) {
  const mine =
    profile.papel === 'professor'
      ? state.ofertas_disciplina.filter(offer =>
          state.professores.some(teacher => teacher.id === offer.professor_id && teacher.profile_id === profile.id),
        )
      : state.ofertas_disciplina;
  const stats =
    profile.papel === 'admin'
      ? [
          ['Alunos cadastrados', state.alunos.length],
          ['Ofertas no período', state.ofertas_disciplina.length],
          ['Vínculos ativos', state.matriculas.filter(item => item.status === 'ativa').length],
        ]
      : [
          ['Minhas ofertas', mine.length],
          ['Avaliações', state.avaliacoes.length],
          ['Aulas registradas', state.aulas.length],
        ];

  return (
    <div className="stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">UM NOVO DIA PARA APRENDER</p>
          <h1>
            Olá, {profile.nome.split(' ')[0]}
            <span className="greeting-dot">.</span>
          </h1>
          <p className="muted">
            {profile.papel === 'admin'
              ? 'Seu ponto de partida para organizar a vida acadêmica.'
              : 'Acompanhe suas disciplinas e os próximos passos da sua jornada.'}
          </p>
        </div>
        <span className="badge">
          {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())}
        </span>
      </header>

      <section className="hero-panel">
        <div>
          <span className="outline-badge">CONEXÕES QUE ENSINAM</span>
          <h2>
            Conhecimento cresce
            <br />
            quando a gente se conecta.
          </h2>
          <p>
            {profile.papel === 'admin'
              ? 'Prepare os vínculos. Abra caminhos para aprender.'
              : 'Seu espaço para estudar, ensinar e compartilhar.'}
          </p>
          <a className="hero-link" href={profile.papel === 'admin' ? '#/matriculas' : '#/disciplinas'}>
            {profile.papel === 'admin' ? 'Registrar uma matrícula' : 'Explorar minhas disciplinas'}
            <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="art-circle" />
          <BookOpen size={100} strokeWidth={1} />
          <Sprout className="art-sprout" size={52} strokeWidth={1.4} />
        </div>
      </section>

      <section className="grid three" aria-label="Resumo acadêmico">
        {stats.map(([label, value], index) => (
          <article className="card stat-card" key={label}>
            <span className="stat-icon">
              {index === 0 ? <UsersRound size={22} /> : index === 1 ? <BookOpen size={22} /> : <CalendarDays size={22} />}
            </span>
            <p>{label}</p>
            <strong>{value}</strong>
            <small className="muted">Dados do seu contexto</small>
          </article>
        ))}
      </section>

      <section className="stack">
        <h2>Acesse com facilidade</h2>
        <div className="grid two">
          <a className="card quick-link" href={profile.papel === 'admin' ? '#/cadastros' : '#/disciplinas'}>
            <span className="icon-tile">
              <GraduationCap />
            </span>
            <div>
              <h3>{profile.papel === 'admin' ? 'Cadastros e ofertas' : 'Meu espaço de aprendizagem'}</h3>
              <p className="muted">
                {profile.papel === 'admin'
                  ? 'Alunos, docentes, disciplinas e turmas'
                  : 'Plano, notas, frequência, materiais e agenda'}
              </p>
            </div>
            <ArrowUpRight />
          </a>
          <a className="card quick-link" href="#/salas">
            <span className="icon-tile">
              <CalendarDays />
            </span>
            <div>
              <h3>Salas e laboratórios</h3>
              <p className="muted">Encontre espaço para a próxima aula</p>
            </div>
            <ArrowUpRight />
          </a>
        </div>
      </section>

      <aside className="notice">
        <Sprout size={22} />
        <p>
          <strong>Uma ferramenta complementar.</strong> Notas, frequência e reservas seguem convenções demonstrativas.
          Consulte os canais oficiais para informações institucionais.
        </p>
      </aside>
    </div>
  );
}

