// frontend/src/main.jsx
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';
import { api, getToken, setToken } from './api.js';

// --- ИКОНКИ (Простые SVG для компактности) ---
const IconPlus = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const IconSearch = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const IconUser = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;

// --- ГЛАВНОЕ МЕНЮ ---
function Navbar({ activeTab, setActiveTab, onLogout }) {
  const tabs = [
    { id: 'profile', label: 'Профиль', icon: <IconUser /> },
    { id: 'search', label: 'Поиск встреч', icon: <IconSearch /> },
    { id: 'create', label: 'Создать встречу', icon: <IconPlus /> },
  ];

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid rgba(40,35,31,0.08)', backgroundColor: 'var(--color-card)', borderRadius: '12px 12px 0 0' }}>
      <div style={{ display: 'flex', gap: '4px' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              backgroundColor: activeTab === tab.id ? 'var(--color-bg)' : 'transparent',
              color: activeTab === tab.id ? 'var(--color-text)' : 'rgba(40,35,31,0.6)',
              fontWeight: activeTab === tab.id ? '600' : '500',
              padding: '8px 12px'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>
      <button onClick={onLogout} style={{ backgroundColor: 'transparent', color: 'var(--color-text)', opacity: 0.7 }}>
        Выйти
      </button>
    </nav>
  );
}

// --- ЭКРАН АВТОРИЗАЦИИ ---
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const switchMode = (m) => {
    setMode(m);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('Пароль должен быть не короче 10 символов');
      return;
    }
    setBusy(true);
    try {
      const data = mode === 'register'
        ? await api('/auth/register', { method: 'POST', body: { email, display_name: name, password } })
        : await api('/auth/login', { method: 'POST', body: { email, password } });
      setToken(data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message === 'invalid input' ? 'Некорректные данные (проверьте пароль — минимум 10 символов)' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div className="card" style={{ width: '100%', maxWidth: '360px', padding: '32px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', backgroundColor: 'var(--color-accent)' }} />

        <div style={{ marginBottom: '24px', marginTop: '8px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>
            {mode === 'register' ? 'Регистрация' : 'Вход'}
          </h1>
          <p style={{ fontSize: '13px', opacity: 0.6, marginTop: '4px' }}>
            {mode === 'register' ? 'Создайте аккаунт для доступа к платформе' : 'Войдите в свой аккаунт'}
          </p>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {mode === 'register' && (
            <div>
              <label>Имя</label>
              <input type="text" placeholder="Иван Иванов" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <div>
            <label>Email</label>
            <input type="email" placeholder="name@company.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label>Пароль</label>
            <input type="password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
            {mode === 'register' && (
              <p style={{ fontSize: '12px', opacity: 0.5, marginTop: '4px' }}>Минимум 10 символов</p>
            )}
          </div>

          {error && (
            <p style={{ fontSize: '13px', color: '#C0392B', backgroundColor: 'rgba(192,57,43,0.08)', padding: '8px 12px', borderRadius: '8px' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} style={{ marginTop: '8px', backgroundColor: 'var(--color-text)', color: 'white', padding: '10px', fontSize: '14px', opacity: busy ? 0.6 : 1 }}>
            {busy ? 'Подождите…' : mode === 'register' ? 'Создать аккаунт' : 'Войти'}
          </button>
        </form>

        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(40,35,31,0.08)', textAlign: 'center' }}>
          <button
            onClick={() => switchMode(mode === 'register' ? 'login' : 'register')}
            style={{ backgroundColor: 'transparent', color: 'var(--color-accent)', fontSize: '13px', padding: 0 }}
          >
            {mode === 'register' ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- СОЗДАНИЕ ВСТРЕЧИ ---
function CreateMeeting({ onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState('bounded');
  const [decisionMode, setDecisionMode] = useState('organizer');
  const [deadline, setDeadline] = useState('');
  const [slots, setSlots] = useState([{ starts_at: '', ends_at: '' }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const setSlot = (i, field, value) => {
    setSlots(slots.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  };
  const addSlot = () => setSlots([...slots, { starts_at: '', ends_at: '' }]);
  const removeSlot = (i) => setSlots(slots.filter((_, idx) => idx !== i));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Укажите название встречи');
      return;
    }
    const payloadSlots = [];
    if (mode === 'bounded') {
      for (const s of slots) {
        if (!s.starts_at || !s.ends_at) {
          setError('Заполните начало и конец всех вариантов времени');
          return;
        }
        payloadSlots.push({
          starts_at: new Date(s.starts_at).toISOString(),
          ends_at: new Date(s.ends_at).toISOString(),
          priority: 0,
        });
      }
      for (const s of payloadSlots) {
        if (new Date(s.ends_at) <= new Date(s.starts_at)) {
          setError('Конец варианта должен быть позже начала');
          return;
        }
      }
    }
    setBusy(true);
    try {
      const meeting = await api('/meetings', {
        method: 'POST',
        body: {
          title: title.trim(),
          description: description.trim(),
          mode,
          decision_mode: decisionMode,
          deadline: deadline ? new Date(deadline).toISOString() : null,
          slots: payloadSlots,
        },
      });
      setTitle(''); setDescription(''); setDeadline('');
      setSlots([{ starts_at: '', ends_at: '' }]);
      onCreated(meeting);
    } catch (err) {
      setError(err.message === 'invalid input' ? 'Некорректные данные встречи' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>Новая встреча</h2>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label>Название встречи</label>
          <input type="text" placeholder="Например: Прогулка в парке" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div>
          <label>Описание</label>
          <textarea placeholder="Расскажите подробнее..." rows="3" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <label>Тип встречи</label>
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="bounded">В заданных рамках</option>
              <option value="free">Свободная</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>Принятие решения</label>
            <select value={decisionMode} onChange={(e) => setDecisionMode(e.target.value)}>
              <option value="organizer">Организатор выбирает</option>
              <option value="automatic">Автоматически</option>
            </select>
          </div>
        </div>

        <div>
          <label>Дедлайн голосования (необязательно)</label>
          <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>

        {mode === 'bounded' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label>Варианты времени</label>
            {slots.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="datetime-local"
                  value={s.starts_at}
                  onChange={(e) => setSlot(i, 'starts_at', e.target.value)}
                  style={{ flex: 1 }}
                  required
                />
                <input
                  type="datetime-local"
                  value={s.ends_at}
                  onChange={(e) => setSlot(i, 'ends_at', e.target.value)}
                  style={{ flex: 1 }}
                  required
                />
                {slots.length > 1 && (
                  <button type="button" onClick={() => removeSlot(i)} style={{ padding: '8px', opacity: 0.6 }} title="Удалить вариант">
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addSlot} style={{ alignSelf: 'flex-start', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '13px' }}>
              + Добавить вариант
            </button>
          </div>
        )}

        {error && (
          <p style={{ fontSize: '13px', color: '#C0392B', backgroundColor: 'rgba(192,57,43,0.08)', padding: '8px 12px', borderRadius: '8px' }}>
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '12px', marginTop: '8px', opacity: busy ? 0.6 : 1 }}>
          {busy ? 'Создаём…' : 'Создать встречу'}
        </button>
      </form>
    </div>
  );
}

// --- КАРТОЧКА ВСТРЕЧИ С ГОЛОСОВАНИЕМ ---
function MeetingCard({ meeting, currentUser, onChanged, onOpen }) {
  const isOrganizer = meeting.organizer_id === currentUser.id;
  const statusLabel = { voting: 'Голосование', finalized: 'Завершена', cancelled: 'Отменена' }[meeting.status] || meeting.status;
  const fmt = (iso) => new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '700' }}>{meeting.title}</h3>
          {meeting.description && <p style={{ fontSize: '13px', opacity: 0.6, marginTop: '4px' }}>{meeting.description}</p>}
        </div>
        <span style={{ fontSize: '11px', fontWeight: '600', backgroundColor: 'var(--color-bg)', padding: '4px 10px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
          {statusLabel}
        </span>
      </div>
      <p style={{ fontSize: '12px', opacity: 0.5, marginTop: '8px' }}>
        {meeting.mode === 'bounded' ? 'В заданных рамках' : 'Свободная'} · {' '}
        {meeting.decision_mode === 'organizer' ? 'Организатор выбирает' : 'Автоматически'}
        {meeting.deadline && ` · до ${fmt(meeting.deadline)}`}
        {isOrganizer && ' · вы организатор'}
      </p>

      {meeting.status === 'voting' && meeting.slots && meeting.slots.length > 0 && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ marginBottom: 0 }}>Ваше голосование</label>
          {meeting.slots.map((slot) => (
            <VoteRow key={slot.id} meeting={meeting} slot={slot} onChanged={onChanged} />
          ))}
        </div>
      )}

      {meeting.status === 'voting' && isOrganizer && (
        <button onClick={() => onOpen(meeting)} style={{ marginTop: '12px', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '13px' }}>
          Итоги и завершение
        </button>
      )}
      {meeting.status !== 'voting' && (
        <button onClick={() => onOpen(meeting)} style={{ marginTop: '12px', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '13px' }}>
          Подробнее
        </button>
      )}
    </div>
  );
}

function VoteRow({ meeting, slot, onChanged }) {
  const [availability, setAvailability] = useState(null);
  const [busy, setBusy] = useState(false);
  const fmt = (iso) => new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  const vote = async (value) => {
    setBusy(true);
    try {
      await api(`/meetings/${meeting.id}/votes`, {
        method: 'POST',
        body: { slot_id: slot.id, availability: value, comment: '' },
      });
      setAvailability(value);
      onChanged();
    } catch (err) {
      setAvailability(null);
      alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  const btn = (value, label, color) => (
    <button
      onClick={() => vote(value)}
      disabled={busy}
      style={{
        padding: '6px 12px',
        fontSize: '13px',
        backgroundColor: availability === value ? color : 'var(--color-card)',
        color: availability === value ? 'white' : 'var(--color-text)',
        border: '1px solid rgba(40,35,31,0.15)',
        opacity: busy ? 0.6 : 1,
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '6px 8px', backgroundColor: 'var(--color-bg)', borderRadius: '8px' }}>
      <span style={{ fontSize: '13px' }}>{fmt(slot.starts_at)} – {fmt(slot.ends_at)}</span>
      <div style={{ display: 'flex', gap: '4px' }}>
        {btn('yes', '✓', '#5B8A3C')}
        {btn('maybe', '?', '#D19A2A')}
        {btn('no', '✕', '#C0392B')}
      </div>
    </div>
  );
}

// --- ДЕТАЛИ ВСТРЕЧИ (ИТОГИ) ---
function MeetingDetails({ meeting, currentUser, onClose }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/meetings/${meeting.id}`)
      .then((data) => setResult(data))
      .catch((err) => setError(err.message));
  }, [meeting.id]);

  const isOrganizer = meeting.organizer_id === currentUser.id;
  const fmt = (iso) => new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const voteLabels = { yes: 'Приду', maybe: 'Может быть', no: 'Не смогу' };

  const finalize = async (slotId) => {
    try {
      await api(`/meetings/${meeting.id}/finalize`, { method: 'POST', body: { slot_id: slotId } });
      const data = await api(`/meetings/${meeting.id}`);
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async () => {
    if (!window.confirm('Удалить встречу?')) return;
    try {
      await api(`/meetings/${meeting.id}`, { method: 'DELETE' });
      onClose(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) {
    return (
      <div style={{ padding: '24px' }}>
        <p style={{ fontSize: '13px', color: '#C0392B' }}>{error}</p>
        <button onClick={() => onClose(false)} style={{ marginTop: '12px', backgroundColor: 'var(--color-bg)' }}>Назад</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <button onClick={() => onClose(false)} style={{ backgroundColor: 'transparent', fontSize: '13px', opacity: 0.6, padding: 0, marginBottom: '12px' }}>
        ← Назад к списку
      </button>
      <h2 style={{ fontSize: '18px', fontWeight: '700' }}>{meeting.title}</h2>
      {meeting.description && <p style={{ fontSize: '13px', opacity: 0.6, marginTop: '4px' }}>{meeting.description}</p>}

      {result && (
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label>Голосование по вариантам</label>
          {result.meeting.slots.map((slot) => {
            const votes = result.votes.filter((v) => v.slot_id === slot.id);
            const yes = votes.filter((v) => v.availability === 'yes').length;
            const maybe = votes.filter((v) => v.availability === 'maybe').length;
            return (
              <div key={slot.id} style={{ padding: '10px 12px', backgroundColor: 'var(--color-bg)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>{fmt(slot.starts_at)} – {fmt(slot.ends_at)}</span>
                  <span style={{ fontSize: '12px', opacity: 0.6 }}>{yes} придут · {maybe} возможно</span>
                </div>
                {votes.length > 0 && (
                  <p style={{ fontSize: '12px', opacity: 0.5, marginTop: '4px' }}>
                    {votes.map((v) => voteLabels[v.availability] || v.availability).join(', ')}
                  </p>
                )}
                {isOrganizer && meeting.status === 'voting' && (
                  <button
                    onClick={() => finalize(slot.id)}
                    style={{ marginTop: '8px', backgroundColor: 'var(--color-accent)', color: 'white', fontSize: '12px', padding: '6px 12px' }}
                  >
                    Выбрать это время
                  </button>
                )}
              </div>
            );
          })}
          {result.meeting.slots.length === 0 && (
            <p style={{ fontSize: '13px', opacity: 0.5 }}>Свободная встреча — варианты времени не заданы.</p>
          )}

          {isOrganizer && (
            <button onClick={remove} style={{ marginTop: '8px', backgroundColor: 'transparent', color: '#C0392B', fontSize: '13px' }}>
              Удалить встречу
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// --- СПИСОК ВСТРЕЧ ---
function MeetingList({ currentUser }) {
  const [meetings, setMeetings] = useState(null);
  const [error, setError] = useState('');
  const [openMeeting, setOpenMeeting] = useState(null);

  const load = () => {
    api('/meetings')
      .then((data) => setMeetings(data))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  if (openMeeting) {
    return (
      <MeetingDetails
        meeting={openMeeting}
        currentUser={currentUser}
        onClose={(deleted) => {
          setOpenMeeting(null);
          if (deleted) load();
        }}
      />
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Мои встречи</h2>
        <button onClick={load} style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '13px' }}>
          Обновить
        </button>
      </div>

      {error && <p style={{ fontSize: '13px', color: '#C0392B' }}>{error}</p>}
      {meetings === null && !error && <p style={{ fontSize: '13px', opacity: 0.5 }}>Загрузка…</p>}
      {meetings !== null && meetings.length === 0 && (
        <p style={{ fontSize: '13px', opacity: 0.5 }}>
          Встреч пока нет. Создайте первую на вкладке «Создать встречу».
        </p>
      )}
      {meetings !== null && meetings.map((m) => (
        <MeetingCard
          key={m.id}
          meeting={m}
          currentUser={currentUser}
          onChanged={load}
          onOpen={setOpenMeeting}
        />
      ))}
    </div>
  );
}

// --- ПРОФИЛЬ ---
function Profile({ user }) {
  const fmt = (iso) => new Date(iso).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' });
  return (
    <div style={{ padding: '24px' }}>
      <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>Профиль</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label>Имя</label>
          <p style={{ fontSize: '14px' }}>{user.display_name}</p>
        </div>
        <div>
          <label>Email</label>
          <p style={{ fontSize: '14px' }}>{user.email}</p>
        </div>
        <div>
          <label>В системе с</label>
          <p style={{ fontSize: '14px' }}>{fmt(user.created_at)}</p>
        </div>
      </div>
    </div>
  );
}

// --- ГЛАВНЫЙ КОМПОНЕНТ ---
function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('search');

  useEffect(() => {
    if (!getToken()) {
      setChecking(false);
      return;
    }
    api('/me')
      .then((u) => setUser(u))
      .catch(() => setToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleCreated = (meeting) => {
    setActiveTab('search');
    alert(`Встреча «${meeting.title}» создана!`);
  };

  if (checking) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>Загрузка…</div>;
  }

  if (!user) {
    return <AuthScreen onAuth={setUser} />;
  }

  return (
    <div style={{ padding: '40px 16px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '640px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', padding: '0 4px' }}>
          <span style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '-0.5px' }}>MeetMaxxing</span>
          <span style={{ fontSize: '13px', opacity: 0.6 }}>Привет, {user.display_name}!</span>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={() => { setToken(null); setUser(null); }} />

          {activeTab === 'create' && <CreateMeeting onCreated={handleCreated} />}
          {activeTab === 'profile' && <Profile user={user} />}
          {activeTab === 'search' && <MeetingList currentUser={user} />}
        </div>

      </div>
    </div>
  );
}

// --- РЕНДЕР ---
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
