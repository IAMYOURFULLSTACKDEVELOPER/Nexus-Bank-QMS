import { useEffect, useMemo, useState } from 'react';
import { BankLogo } from '../components/BankLogo';
import { useQueue } from '../hooks/useQueueStore';
import { sortWaiting } from '../utils/queueReducer';
import './TellerPanel.css';

function ticketNumberLabel(n: number): string {
  return String(n).padStart(3, '0');
}

export function TellerPanel() {
  const { state, callNext, completeTicket, markNoShow, recallTicket } = useQueue();
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedCounterId && state.counters.length > 0) {
      setSelectedCounterId(state.counters[0].id);
    }
  }, [selectedCounterId, state.counters]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 2200);
  }

  const counter = state.counters.find((c) => c.id === selectedCounterId) ?? null;
  const currentTicket = counter?.currentTicketId
    ? state.tickets.find((t) => t.id === counter.currentTicketId) ?? null
    : null;

  const waiting = useMemo(() => sortWaiting(state.tickets), [state.tickets]);

  const servedToday = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();
    return state.tickets.filter((t) => t.status === 'completed' && (t.servedAt ?? 0) >= todayMs);
  }, [state.tickets]);

  const avgWaitMinutes =
    servedToday.length > 0
      ? Math.round(
          servedToday.reduce((sum, t) => sum + ((t.calledAt ?? t.servedAt ?? 0) - t.createdAt), 0) /
            servedToday.length /
            60000
        )
      : null;

  function handleCallNext() {
    if (!counter) return;
    if (waiting.length === 0) {
      showToast('No customers waiting');
      return;
    }
    const next = waiting[0];
    callNext(counter.id);
    showToast(`Called ticket #${ticketNumberLabel(next.number)}`);
  }

  function handleComplete() {
    if (!counter) return;
    completeTicket(counter.id);
    showToast('Marked complete');
  }

  function handleNoShow() {
    if (!counter) return;
    markNoShow(counter.id);
    showToast('Marked as no-show');
  }

  function handleRecall() {
    if (!counter) return;
    recallTicket(counter.id);
    showToast('Recalled on display board');
  }

  return (
    <div className="teller-panel">
      <header className="teller-panel__header">
        <div className="teller-panel__brand">
          <BankLogo size={38} />
          <div>
            <h1>NEXUS BANK</h1>
            <p>Teller Panel</p>
          </div>
        </div>

        <div className="teller-panel__counter-select">
          <label htmlFor="counter-select">Counter</label>
          <select
            id="counter-select"
            value={selectedCounterId ?? ''}
            onChange={(e) => setSelectedCounterId(e.target.value)}
          >
            {state.counters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="teller-panel__wrap">
        <div className="teller-panel__status-bar">
          <div className="status-pill">
            <div className="num">{waiting.length}</div>
            <div className="lbl">Waiting</div>
          </div>
          <div className="status-pill">
            <div className="num">{servedToday.length}</div>
            <div className="lbl">Served Today</div>
          </div>
          <div className="status-pill">
            <div className="num">{avgWaitMinutes !== null ? `${avgWaitMinutes} min` : '—'}</div>
            <div className="lbl">Avg Wait</div>
          </div>
        </div>

        <div className="teller-panel__now-card">
          {currentTicket ? (
            <>
              <div className="tag">Currently Serving</div>
              <div className="now-num">{ticketNumberLabel(currentTicket.number)}</div>
              <div className="svc">{currentTicket.serviceName}</div>
              {currentTicket.priority && <div className="priority-flag">Priority</div>}
            </>
          ) : (
            <>
              <div className="tag">Currently Serving</div>
              <div className="now-num is-empty">No customer called</div>
            </>
          )}
        </div>

        <div className="teller-panel__actions">
          <button type="button" className="action-btn btn-call" onClick={handleCallNext} disabled={!!currentTicket}>
            Call Next Customer
          </button>
          <button type="button" className="action-btn btn-complete" onClick={handleComplete} disabled={!currentTicket}>
            Mark Complete
          </button>
          <button type="button" className="action-btn btn-noshow" onClick={handleNoShow} disabled={!currentTicket}>
            No Show
          </button>
          <button type="button" className="action-btn btn-recall" onClick={handleRecall} disabled={!currentTicket}>
            Recall Number (Display Flash)
          </button>
        </div>

        <div className="teller-panel__queue-preview">
          <h3>Up Next</h3>
          {waiting.length === 0 && <p className="empty-msg">No one waiting</p>}
          {waiting.slice(0, 5).map((t) => (
            <div className="qp-row" key={t.id}>
              <span className="num">{ticketNumberLabel(t.number)}</span>
              <span className="svc">{t.serviceName}</span>
              {t.priority && <span className="pflag">Priority</span>}
            </div>
          ))}
        </div>
      </div>

      {toast && <div className="teller-panel__toast">{toast}</div>}
    </div>
  );
}
