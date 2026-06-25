import { useMemo, useState } from 'react';
import { BankLogo } from '../components/BankLogo';
import { useQueue } from '../hooks/useQueueStore';
import type { ServiceType } from '../types';
import { Tag, X } from 'lucide-react';
import './AdminPanel.css';

type AdminTab = 'overview' | 'tickets' | 'counters' | 'services' | 'notifications';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'counters', label: 'Counters' },
  { id: 'services', label: 'Services' },
  { id: 'notifications', label: 'Notifications' },
];

function ticketNumberLabel(n: number): string {
  return String(n).padStart(3, '0');
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 2200);
  }

  return (
    <div className="admin-panel">
      <header className="admin-panel__header">
        <BankLogo size={38} />
        <div>
          <h1>NEXUS BANK</h1>
          <p>Admin Panel</p>
        </div>
      </header>

      <nav className="admin-panel__tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`admin-panel__tab ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="admin-panel__wrap">
        {activeTab === 'overview' && <OverviewTab onToast={showToast} />}
        {activeTab === 'tickets' && <TicketsTab onToast={showToast} />}
        {activeTab === 'counters' && <CountersTab onToast={showToast} />}
        {activeTab === 'services' && <ServicesTab onToast={showToast} />}
        {activeTab === 'notifications' && <NotificationsTab onToast={showToast} />}
      </div>

      {toast && <div className="admin-panel__toast">{toast}</div>}
    </div>
  );
}

interface TabProps {
  onToast: (message: string) => void;
}

function OverviewTab({ onToast }: TabProps) {
  const { state, resetQueue } = useQueue();

  const waiting = state.tickets.filter((t) => t.status === 'waiting');
  const serving = state.tickets.filter((t) => t.status === 'serving');

  const completedToday = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();
    return state.tickets.filter((t) => t.status === 'completed' && (t.servedAt ?? 0) >= todayMs);
  }, [state.tickets]);

  const avgWaitMinutes =
    completedToday.length > 0
      ? Math.round(
          completedToday.reduce((sum, t) => sum + ((t.calledAt ?? t.servedAt ?? 0) - t.createdAt), 0) /
            completedToday.length /
            60000
        )
      : null;

  function handleReset() {
    if (!window.confirm('This will delete all tickets and reset every counter. Continue?')) return;
    resetQueue();
    onToast('Queue reset');
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="num">{waiting.length}</div>
          <div className="lbl">Waiting</div>
        </div>
        <div className="stat-card">
          <div className="num">{serving.length}</div>
          <div className="lbl">Being Served</div>
        </div>
        <div className="stat-card">
          <div className="num">{completedToday.length}</div>
          <div className="lbl">Completed Today</div>
        </div>
        <div className="stat-card">
          <div className="num">{avgWaitMinutes !== null ? `${avgWaitMinutes} min` : '—'}</div>
          <div className="lbl">Avg Wait</div>
        </div>
      </div>

      <div className="admin-card">
        <h2>Counter Status</h2>
        {state.counters.map((c) => {
          const ticket = state.tickets.find((t) => t.id === c.currentTicketId);
          return (
            <div className="counter-status-row" key={c.id}>
              <span className="name">{c.name}</span>
              <span className={`status ${c.status === 'serving' ? 'is-serving' : ''}`}>
                {c.status === 'serving' && ticket ? `Serving #${ticketNumberLabel(ticket.number)}` : 'Idle'}
              </span>
            </div>
          );
        })}
        {state.counters.length === 0 && <p className="empty-msg">No counters configured</p>}
      </div>

      <div className="admin-card">
        <h2>Danger Zone</h2>
        <p className="admin-card__note">Clear all tickets and reset counters. This cannot be undone.</p>
        <button type="button" className="danger-btn" onClick={handleReset}>
          Reset Entire Queue
        </button>
      </div>
    </>
  );
}

function TicketsTab({ onToast }: TabProps) {
  const { state, removeTicket } = useQueue();
  const tickets = state.tickets.slice().sort((a, b) => b.createdAt - a.createdAt);

  function handleRemove(ticketId: string) {
    removeTicket(ticketId);
    onToast('Ticket removed');
  }

  return (
    <div className="admin-card">
      <h2>All Tickets</h2>
      {tickets.length === 0 ? (
        <p className="empty-msg">No tickets yet</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Service</th>
              <th>Status</th>
              <th>Counter</th>
              <th>Issued</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{ticketNumberLabel(t.number)}</strong> {t.priority && <span className="badge priority">P</span>}
                </td>
                <td>{t.serviceName}</td>
                <td>
                  <span className={`badge status-${t.status}`}>{t.status.replace('-', ' ')}</span>
                </td>
                <td>{t.counterName ?? '—'}</td>
                <td>{new Date(t.createdAt).toLocaleTimeString()}</td>
                <td>
                  <button type="button" className="icon-btn" onClick={() => handleRemove(t.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function CountersTab({ onToast }: TabProps) {
  const { state, addCounter, removeCounter, renameCounter } = useQueue();
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});

  function nameFor(counterId: string, fallback: string): string {
    return draftNames[counterId] ?? fallback;
  }

  function handleAdd() {
    addCounter(`Counter ${state.counters.length + 1}`);
  }

  function handleRemove(counterId: string) {
    removeCounter(counterId);
    onToast('Counter removed');
  }

  function handleSave() {
    state.counters.forEach((c) => {
      const draft = draftNames[c.id];
      if (draft !== undefined && draft.trim() && draft !== c.name) {
        renameCounter(c.id, draft.trim());
      }
    });
    onToast('Counters saved');
  }

  return (
    <div className="admin-card">
      <h2>Teller Counters</h2>
      <div className="counter-grid">
        {state.counters.map((c) => (
          <div className="counter-card" key={c.id}>
            <div className="top">
              <input
                type="text"
                value={nameFor(c.id, c.name)}
                onChange={(e) => setDraftNames((prev) => ({ ...prev, [c.id]: e.target.value }))}
              />
              <span className="status-dot">
                <span className={`dot ${c.status}`} />
                {c.status}
              </span>
            </div>
            <div className="serving-info">{c.status === 'serving' ? 'Currently serving a customer' : 'Available'}</div>
            <button type="button" className="remove-counter" onClick={() => handleRemove(c.id)}>
              Remove counter
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="add-btn" onClick={handleAdd}>
        + Add Counter
      </button>
      <button type="button" className="save-btn" onClick={handleSave}>
        Save Counters
      </button>
    </div>
  );
}

function ServicesTab({ onToast }: TabProps) {
  const { state, setServices } = useQueue();
  const [draft, setDraft] = useState<ServiceType[]>(state.settings.services);

  function updateField(id: string, field: keyof ServiceType, value: string) {
    setDraft((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, [field]: field === 'prefix' ? Number(value) || s.prefix : value }
          : s
      )
    );
  }

  function handleAdd() {
    setDraft((prev) => [
      ...prev,
      { id: `svc_${Date.now()}`, icon: <Tag size={20} />, name: '', description: '', prefix: 5 },
    ]);
  }

  function handleRemove(id: string) {
    setDraft((prev) => prev.filter((s) => s.id !== id));
  }

  function handleSave() {
    const cleaned = draft.filter((s) => s.name.trim().length > 0);
    setServices(cleaned.length ? cleaned : state.settings.services);
    onToast('Services saved');
  }

  return (
    <div className="admin-card">
      <h2>Services</h2>
      <div className="service-edit-list">
        {draft.map((svc) => (
          <div className="service-edit-row" key={svc.id}>
            <div className="icon-preview">{svc.icon}</div>
            <input
              type="text"
              placeholder="Service name"
              value={svc.name}
              onChange={(e) => updateField(svc.id, 'name', e.target.value)}
            />
            <input
              type="text"
              placeholder="Description"
              value={svc.description}
              onChange={(e) => updateField(svc.id, 'description', e.target.value)}
            />
            <input
              type="number"
              min={1}
              max={9}
              value={svc.prefix}
              onChange={(e) => updateField(svc.id, 'prefix', e.target.value)}
            />
            <button type="button" className="remove-row-btn" onClick={() => handleRemove(svc.id)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="add-btn" onClick={handleAdd}>
        + Add Service
      </button>
      <br />
      <button type="button" className="save-btn" onClick={handleSave}>
        Save Services
      </button>
    </div>
  );
}

function NotificationsTab({ onToast }: TabProps) {
  const { state, setNotifications } = useQueue();
  const [draft, setDraft] = useState<string[]>(
    state.settings.notifications.length ? state.settings.notifications : ['']
  );

  function updateAt(index: number, value: string) {
    setDraft((prev) => prev.map((n, i) => (i === index ? value : n)));
  }

  function handleAdd() {
    setDraft((prev) => [...prev, '']);
  }

  function handleRemove(index: number) {
    setDraft((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSave() {
    const cleaned = draft.map((n) => n.trim()).filter(Boolean);
    setNotifications(cleaned);
    onToast('Notifications updated — display board will refresh shortly');
  }

  return (
    <div className="admin-card">
      <h2>Scrolling Notifications</h2>
      <p className="admin-card__note">These messages scroll along the bottom of the Display Panel.</p>
      <div className="notif-list">
        {draft.map((n, i) => (
          <div className="notif-row" key={i}>
            <input
              type="text"
              value={n}
              placeholder="New announcement..."
              onChange={(e) => updateAt(i, e.target.value)}
            />
            <button type="button" className="remove-row-btn" onClick={() => handleRemove(i)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="add-btn" onClick={handleAdd}>
        + Add Notification
      </button>
      <br />
      <button type="button" className="save-btn" onClick={handleSave}>
        Save Notifications
      </button>
    </div>
  );
}
