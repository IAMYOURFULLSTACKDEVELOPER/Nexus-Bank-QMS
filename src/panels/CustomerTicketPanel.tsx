import { useState } from 'react';
import { BankLogo } from '../components/BankLogo';
import { useQueue } from '../hooks/useQueueStore';
import { sortWaiting } from '../utils/queueReducer';
import type { ServiceType, Ticket } from '../types';
import './CustomerTicketPanel.css';

function ticketNumberLabel(n: number): string {
  return String(n).padStart(3, '0');
}

type PriorityType = 'Senior Citizen' | 'PWD' | 'Pregnant Woman' | 'EBA' | null;

export function CustomerTicketPanel() {
  const { state, issueTicket } = useQueue();
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [isPriority, setIsPriority] = useState(false);
  const [priorityType, setPriorityType] = useState<PriorityType>(null);
  const [issuedTicketId, setIssuedTicketId] = useState<string | null>(null);
  const [aheadCount, setAheadCount] = useState(0);
  const [showCounterSelection, setShowCounterSelection] = useState(false);
  const [selectedCounter, setSelectedCounter] = useState<number | null>(null);

  const issuedTicket: Ticket | undefined = issuedTicketId
    ? state.tickets.find((t) => t.id === issuedTicketId)
    : undefined;

  function handleIssueClick() {
    if (!selectedService) return;

    // Show counter selection bubble before issuing ticket
    setShowCounterSelection(true);
  }

  function handleCounterSelect(counter: number) {
    setSelectedCounter(counter);
    setShowCounterSelection(false);

    // Snapshot how many people are currently waiting ahead of this new ticket,
    // computed from the state we have *before* dispatch (deterministic, no guessing).
    const waitingNow = sortWaiting(state.tickets);
    const aheadOfNewTicket = isPriority
      ? waitingNow.filter((t) => t.priority).length
      : waitingNow.length;

    const counterId = `counter-${counter}`;
    const counterName = `Counter ${counter}`;
    const ticketId = issueTicket(selectedService!.id, isPriority, counterId, counterName);
    setIssuedTicketId(ticketId);
    setAheadCount(aheadOfNewTicket);
  }

  function handleNewTicket() {
    setSelectedService(null);
    setIsPriority(false);
    setPriorityType(null);
    setIssuedTicketId(null);
    setAheadCount(0);
    setShowCounterSelection(false);
    setSelectedCounter(null);
  }

  return (
    <div className="customer-panel">
      <header className="customer-panel__header">
        <BankLogo size={54} />
        <h1>NEXUS BANK</h1>
        <p>Queue Mgmt System</p>
      </header>

      <div className="customer-panel__wrap">
        {!issuedTicket && (
          <div className="customer-panel__card">
            <h2>Select a Service</h2>
            <div className="customer-panel__service-grid">
              {state.settings.services.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  className={`service-btn ${selectedService?.id === svc.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedService(svc)}
                >
                  <span className="icon">{svc.icon}</span>
                  <span className="name">{svc.name}</span>
                  <span className="desc">{svc.description}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`priority-toggle ${isPriority ? 'is-active' : ''}`}
              onClick={() => {
                setIsPriority((p) => !p);
                if (!isPriority) {
                  setPriorityType(null);
                }
              }}
              aria-pressed={isPriority}
            >
              <span className="label">
                Priority service
                <span className="sub">Elderly, pregnant, or disability assistance</span>
              </span>
              <span className="switch" />
            </button>

            {isPriority && (
              <div className="priority-type-form">
                <h3>Select Priority Type</h3>
                <div className="priority-options">
                  {(['Senior Citizen', 'PWD', 'Pregnant Woman', 'EBA'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`priority-option-btn ${priorityType === type ? 'is-selected' : ''}`}
                      onClick={() => setPriorityType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button 
              type="button" 
              className="issue-btn" 
              disabled={!selectedService || (isPriority && !priorityType)} 
              onClick={handleIssueClick}
            >
              {selectedService ? `Get ticket for ${selectedService.name}` : 'Select a service to continue'}
            </button>

            {showCounterSelection && (
              <div className="counter-selection-bubble">
                <div className="bubble-content">
                  <h3>Assign to Counter</h3>
                  <div className="counter-options">
                    {[1, 2, 3, 4, 5, 6].map((counter) => (
                      <button
                        key={counter}
                        type="button"
                        className="counter-btn"
                        onClick={() => handleCounterSelect(counter)}
                      >
                        {counter}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowCounterSelection(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {issuedTicket && (
          <div className="customer-panel__result">
            <div className="label">Your ticket number</div>
            <div className="number">{ticketNumberLabel(issuedTicket.number)}</div>
            <div className="service-line">
              {issuedTicket.serviceName}
              {issuedTicket.priority ? ' · Priority' : ''}
            </div>
            <div className="wait-est">
              {aheadCount === 0
                ? "You're next — please wait for your number to be called."
                : `${aheadCount} customer${aheadCount === 1 ? '' : 's'} ahead of you.`}
            </div>
            <button type="button" className="new-ticket-btn" onClick={handleNewTicket}>
              Get another ticket
            </button>
          </div>
        )}

        <p className="customer-panel__hint">
          Please keep your ticket visible. Watch the display board for your number.
        </p>
      </div>
    </div>
  );
}
