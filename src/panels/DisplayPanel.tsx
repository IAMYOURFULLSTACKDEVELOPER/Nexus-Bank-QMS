import { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { NotificationTicker } from '../components/NotificationTicker';
import { FlipBoard } from '../components/FlipBoard';
import { useQueue } from '../hooks/useQueueStore';
import { sortWaiting } from '../utils/queueReducer';
import type { Ticket } from '../types';
import './DisplayPanel.css';

let kokoroTTS: any = null;
let isInitializing = false;

async function initializeKokoroTTS() {
  if (kokoroTTS || isInitializing) return;
  isInitializing = true;
  try {
    const { KokoroTTS } = await import('kokoro-js');
    const model_id = 'onnx-community/Kokoro-82M-v1.0-ONNX';
    kokoroTTS = await KokoroTTS.from_pretrained(model_id, {
      dtype: 'q8',
      device: 'wasm',
    });
  } catch (error) {
    console.error('Failed to initialize Kokoro TTS:', error);
  } finally {
    isInitializing = false;
  }
}

async function speakAnnouncement(ticketNumber: string, counterName: string) {
  if (!kokoroTTS) {
    await initializeKokoroTTS();
  }
  if (!kokoroTTS) return;

  try {
    const text = `Ticket Number ${ticketNumber}. Please proceed to Counter Number ${counterName}.`;
    const audio = await kokoroTTS.generate(text, { voice: 'af_heart' });
    const audioBlob = new Blob([audio.audio], { type: 'audio/wav' });
    const audioUrl = URL.createObjectURL(audioBlob);
    const audioElement = new Audio(audioUrl);
    audioElement.play();
  } catch (error) {
    console.error('Failed to speak announcement:', error);
  }
}

function ticketNumberLabel(n: number): string {
  return String(n).padStart(3, '0');
}

function minutesSince(ts: number): string {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return 'just now';
  if (mins === 1) return '1 min wait';
  if (mins < 60) return `${mins} min wait`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h+ wait`;
  return 'over a day';
}

export function DisplayPanel() {
  const { state } = useQueue();
  const [flash, setFlash] = useState(false);
  const lastServingIdRef = useRef<string | null>(null);

  // Re-render once a minute so "X min wait" labels stay current even when no
  // tickets are issued/called (state itself wouldn't otherwise change).
  const [, forceTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => forceTick((n) => n + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const serving: Ticket[] = state.tickets
    .filter((t) => t.status === 'serving')
    .sort((a, b) => (b.calledAt ?? 0) - (a.calledAt ?? 0));
  const current = serving[0] ?? null;

  const recentlyServed = state.tickets
    .filter((t) => t.status === 'completed')
    .sort((a, b) => (b.servedAt ?? 0) - (a.servedAt ?? 0))
    .slice(0, 4);

  const waiting = sortWaiting(state.tickets);

  useEffect(() => {
    if (!current) return;
    // Trigger the flash animation whenever a *new* call happens (new id or a recall bumping calledAt).
    const key = `${current.id}:${current.calledAt}`;
    if (lastServingIdRef.current !== key) {
      lastServingIdRef.current = key;
      setFlash(true);
      const timeout = setTimeout(() => setFlash(false), 3200);
      
      // Speak the announcement when a new ticket is called
      const counterNumber = current.counterName?.replace('Counter ', '') || '';
      speakAnnouncement(ticketNumberLabel(current.number), counterNumber);
      
      return () => clearTimeout(timeout);
    }
  }, [current?.id, current?.calledAt]);

  return (
    <div className="display-panel">
      <TopBar />

      <main className="display-panel__main">
        <section className="display-panel__now-serving" aria-label="Now serving">
          <div className="display-panel__panel-header">
            <h2>Now Serving</h2>
          </div>

          <div className="display-panel__stage">
            <FlipBoard value={current ? ticketNumberLabel(current.number) : '000'} flash={flash} />

            <div className="display-panel__counter-label">
              Counter <span className="arrow">→</span> {current?.counterName ?? '—'}
            </div>
            <div className="display-panel__service-tag">{current?.serviceName ?? 'Awaiting first call'}</div>

            <div className="display-panel__recent">
              <div className="display-panel__recent-title">Recently Served</div>
              {recentlyServed.length === 0 && (
                <p className="display-panel__recent-empty">No completed tickets yet</p>
              )}
              {recentlyServed.map((t) => (
                <div className="display-panel__recent-row" key={t.id}>
                  <span className="num">{ticketNumberLabel(t.number)}</span>
                  <span className="counter">{t.counterName}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="display-panel__waiting" aria-label="Waiting queue">
          <div className="display-panel__panel-header">
            <h2>
              Waiting Queue <span className="count">({waiting.length})</span>
            </h2>
          </div>

          <div className="display-panel__queue-list">
            {waiting.length === 0 && <p className="display-panel__empty">No customers waiting</p>}
            {waiting.map((t, i) => (
              <div className={`ticket-row ${t.priority ? 'is-priority' : ''}`} key={t.id}>
                <div className="ticket-row__rank">{i + 1}</div>
                <div className="ticket-row__number">{ticketNumberLabel(t.number)}</div>
                <div className="ticket-row__meta">
                  <div className="ticket-row__service">{t.serviceName}</div>
                  <div className="ticket-row__wait">{minutesSince(t.createdAt)}</div>
                </div>
                {t.priority && <div className="ticket-row__badge">Priority</div>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <NotificationTicker />
    </div>
  );
}
