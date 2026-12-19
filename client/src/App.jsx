import { useEffect, useRef, useState } from 'react';
import memegrito from './memegrito.jpg';

const SAFE_STATUS = 'sem estoura';
const INCIDENT_STATUS = 'estourei';
const initialPeople = ['Lucas', 'Ana', 'Rafael', 'Carla', 'Marina', 'Gustavo'];
const initialDays = Array.from({ length: 30 }, (_, index) => ({
  day: index + 1,
  status: SAFE_STATUS,
  people: [initialPeople[index % initialPeople.length], initialPeople[(index + 1) % initialPeople.length]],
}));

function loadStoredDays() {
  try {
    const storedDays = JSON.parse(window.localStorage.getItem('mais-um-dia-status'));
    return Array.isArray(storedDays) && storedDays.length > 0 ? storedDays : initialDays;
  } catch {
    return initialDays;
  }
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API respondeu ${response.status} em ${url}`);
  }
  return response.json();
}

function App() {
  const [tips, setTips] = useState([]);
  const [status, setStatus] = useState('Verificando API...');
  const [frontStatus, setFrontStatus] = useState('Verificando front...');
  const [days, setDays] = useState(() => loadStoredDays());
  const [alertMessage, setAlertMessage] = useState('');
  const [alertOpen, setAlertOpen] = useState(false);
  const alertTimeout = useRef(null);

  const currentDayIndex = days.length - 1;
  const safeCount = days.filter((day) => day.status === SAFE_STATUS).length;
  const incidentCount = days.filter((day) => day.status === INCIDENT_STATUS).length;
  const currentStreak = days
    .slice()
    .reverse()
    .findIndex((day) => day.status === INCIDENT_STATUS);
  const streakCount = currentStreak === -1 ? days.length : currentStreak;
  const isApiOffline = status.startsWith('API indisponível');

  useEffect(() => {
    fetchJson('/api/health')
      .then((data) => {
        setStatus(data.message);
        return fetchJson('/api/tips');
      })
      .then((data) => setTips(data.tips))
      .catch((error) => setStatus(`API indisponível: ${error.message}`));

    fetchJson('/api/front')
      .then((data) => setFrontStatus(data.message))
      .catch((error) => setFrontStatus(`Front não conectado: ${error.message}`));
  }, []);

  useEffect(() => {
    window.localStorage.setItem('mais-um-dia-status', JSON.stringify(days));
  }, [days]);

  useEffect(() => () => window.clearTimeout(alertTimeout.current), []);

  function toggleStatus(dayIndex) {
    const day = days[dayIndex];
    if (!day) return;

    const nextStatus = day.status === SAFE_STATUS ? INCIDENT_STATUS : SAFE_STATUS;
    setDays((currentDays) =>
      currentDays.map((currentDay, index) =>
        index === dayIndex ? { ...currentDay, status: nextStatus } : currentDay,
      ),
    );

    if (nextStatus === INCIDENT_STATUS) {
      setAlertMessage(`Dia ${day.day} marcado como ocorrência.`);
      setAlertOpen(true);
      window.clearTimeout(alertTimeout.current);
      alertTimeout.current = window.setTimeout(() => setAlertOpen(false), 2200);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Mais Um Dia Sem Acidentes, início">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>mais um dia<span className="brand-accent">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Navegação principal">
          <a href="#calendario">Calendário</a>
          <a href="#dicas">Dicas de segurança</a>
        </nav>
        <div className={`connection-pill ${isApiOffline ? 'offline' : ''}`} role="status">
          <span className="connection-dot" />
          {status === 'Verificando API...' ? 'Conectando' : isApiOffline ? 'API desconectada' : 'API conectada'}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span aria-hidden="true">✳</span> SEGURANÇA É UM ESFORÇO DE TODOS</p>
            <h1>Um dia seguro<br />de cada vez<span className="title-period">.</span></h1>
            <p className="hero-description">
              Acompanhe os dias da equipe, celebre cada conquista e mantenha a segurança em primeiro lugar.
            </p>
            <a className="primary-button" href="#calendario">
              Acompanhar calendário <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="hero-card">
            <div className="hero-card-top">
              <span className="hero-icon" aria-hidden="true">✦</span>
              <span className="hero-card-label">NOSSO PROGRESSO</span>
              <span className="live-tag">DADOS DE EXEMPLO</span>
            </div>
            <div className="hero-count">{safeCount}<span> dias</span></div>
            <p className="hero-card-caption">registrados sem acidentes</p>
            <div className="progress-track" role="progressbar" aria-label="Dias sem acidentes" aria-valuenow={safeCount} aria-valuemin="0" aria-valuemax={days.length}>
              <span style={{ width: `${days.length ? (safeCount / days.length) * 100 : 0}%` }} />
            </div>
            <div className="progress-labels">
              <span>{safeCount} dias seguros</span>
              <span>{days.length} no calendário</span>
            </div>
            <div className="hero-card-footer">
              <div className="avatar-stack" aria-hidden="true">
                {initialPeople.slice(0, 4).map((person) => (
                  <span key={person}>{person[0]}</span>
                ))}
              </div>
              <span>Juntos nessa conquista</span>
              <span className="footer-sparkle" aria-hidden="true">✳</span>
            </div>
          </div>
          <span className="hero-decoration decoration-one" aria-hidden="true">✳</span>
          <span className="hero-decoration decoration-two" aria-hidden="true">✳</span>
        </section>

        <section className="stats-grid" aria-label="Resumo de segurança">
          <article className="stat-card">
            <span className="stat-icon green" aria-hidden="true">✓</span>
            <div><p>Dias seguros</p><strong>{safeCount}</strong></div>
            <span className="stat-footnote">no calendário</span>
          </article>
          <article className="stat-card">
            <span className="stat-icon orange" aria-hidden="true">↗</span>
            <div><p>Sequência atual</p><strong>{streakCount}</strong></div>
            <span className="stat-footnote">dias seguidos</span>
          </article>
          <article className="stat-card">
            <span className="stat-icon red" aria-hidden="true">!</span>
            <div><p>Ocorrências</p><strong>{incidentCount}</strong></div>
            <span className="stat-footnote">registradas</span>
          </article>
        </section>

        <section className="content-section calendar-section" id="calendario">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ACOMPANHAMENTO</p>
              <h2>Nosso calendário</h2>
              <p className="section-description">Cada dia é uma nova oportunidade de cuidar uns dos outros.</p>
            </div>
            <div className="legend" aria-label="Legenda">
              <span><i className="legend-dot safe-dot" /> Dia seguro</span>
              <span><i className="legend-dot incident-dot" /> Ocorrência</span>
            </div>
          </div>

          <div className="calendar-card">
            <div className="calendar-weekdays" aria-hidden="true">
              {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="calendar-grid">
              {days.map((day, index) => (
                <button
                  key={day.day}
                  className={`calendar-day ${day.status === INCIDENT_STATUS ? 'danger' : 'safe'} ${index === currentDayIndex ? 'current' : ''}`}
                  onClick={() => toggleStatus(index)}
                  type="button"
                  aria-label={`Dia ${day.day}: ${day.status}. Clique para alterar.`}
                  aria-pressed={day.status === INCIDENT_STATUS}
                >
                  <span className="day-number">{day.day}</span>
                  <span className="day-status">
                    <span className="day-status-icon" aria-hidden="true">{day.status === INCIDENT_STATUS ? '!' : '✓'}</span>
                    {day.status === INCIDENT_STATUS ? 'Ocorrência' : 'Seguro'}
                  </span>
                  <span className="day-people">{day.people.join(' · ')}</span>
                </button>
              ))}
            </div>
            <p className="calendar-note">Dados de exemplo. Suas alterações ficam salvas apenas neste navegador.</p>
          </div>
        </section>

        <section className="content-section tips-section" id="dicas">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CUIDADO NO DIA A DIA</p>
              <h2>Segurança em prática</h2>
              <p className="section-description">Pequenos hábitos ajudam a proteger todo mundo.</p>
            </div>
            <span className="tips-heading-icon" aria-hidden="true">✳</span>
          </div>
          <div className="tips-grid">
            {tips.length > 0 ? tips.map((tip, index) => (
              <article className="tip-card" key={tip}>
                <span className={`tip-number tip-number-${index % 3}`}>0{index + 1}</span>
                <p>{tip}</p>
                <span className="tip-arrow" aria-hidden="true">↗</span>
              </article>
            )) : (
              <p className="tips-loading">{isApiOffline ? 'As dicas não estão disponíveis no momento.' : 'Carregando dicas de segurança...'}</p>
            )}
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>mais um dia<span className="brand-accent">.</span></span>
        </a>
        <span>Cuidar da segurança é construir um futuro melhor.</span>
        <span className="front-status">{frontStatus}</span>
      </footer>

      {alertOpen && (
        <div className="screen-alert" role="presentation" onClick={() => setAlertOpen(false)}>
          <div className="screen-alert-card" role="dialog" aria-modal="true" aria-label="Ocorrência registrada">
            <div className="screen-alert-icon"><img src={memegrito} alt="" /></div>
            <strong>{alertMessage}</strong>
            <p>Vamos aprender com o ocorrido e reforçar o cuidado.</p>
            <button type="button" className="alert-close" onClick={() => setAlertOpen(false)}>Entendi</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
