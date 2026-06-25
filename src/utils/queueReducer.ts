import type { Counter, QueueAction, QueueState, Ticket } from '../types';

/** Returns waiting tickets sorted with priority tickets first, then by creation order (FIFO). */
export function sortWaiting(tickets: Ticket[]): Ticket[] {
  return tickets
    .filter((t) => t.status === 'waiting')
    .slice()
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority ? -1 : 1;
      return a.createdAt - b.createdAt;
    });
}

function nextTicketNumber(state: QueueState, serviceId: string): number {
  const service = state.settings.services.find((s) => s.id === serviceId);
  const prefix = service?.prefix ?? 9;
  const base = prefix * 100;
  const last = state.settings.lastTicketNumbers[serviceId] ?? base;
  let next = last + 1;
  // Wrap within the service's 100-number block (e.g. 101-199) so numbers stay 3 digits.
  if (next >= base + 100) next = base + 1;
  return next;
}

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case 'HYDRATE': {
      return action.state;
    }

    case 'ISSUE_TICKET': {
      const service = state.settings.services.find((s) => s.id === action.serviceId);
      if (!service) return state;

      const number = nextTicketNumber(state, action.serviceId);
      const ticket: Ticket = {
        id: action.ticketId,
        number,
        serviceId: service.id,
        serviceName: service.name,
        priority: action.priority,
        status: 'waiting',
        createdAt: Date.now(),
        calledAt: null,
        servedAt: null,
        counterId: action.counterId ?? null,
        counterName: action.counterName ?? null,
      };

      return {
        ...state,
        tickets: [...state.tickets, ticket],
        settings: {
          ...state.settings,
          lastTicketNumbers: {
            ...state.settings.lastTicketNumbers,
            [action.serviceId]: number,
          },
        },
      };
    }

    case 'CALL_NEXT': {
      const counter = state.counters.find((c) => c.id === action.counterId);
      if (!counter || counter.status === 'serving') return state;

      const waiting = sortWaiting(state.tickets);
      if (waiting.length === 0) return state;

      const next = waiting[0];
      const now = Date.now();

      const tickets = state.tickets.map((t) =>
        t.id === next.id
          ? { ...t, status: 'serving' as const, calledAt: now, counterId: counter.id, counterName: counter.name }
          : t
      );
      const counters = state.counters.map((c) =>
        c.id === counter.id ? { ...c, status: 'serving' as const, currentTicketId: next.id } : c
      );

      return { ...state, tickets, counters };
    }

    case 'COMPLETE_TICKET': {
      const counter = state.counters.find((c) => c.id === action.counterId);
      if (!counter || !counter.currentTicketId) return state;

      const now = Date.now();
      const tickets = state.tickets.map((t) =>
        t.id === counter.currentTicketId ? { ...t, status: 'completed' as const, servedAt: now } : t
      );
      const counters = state.counters.map((c) =>
        c.id === counter.id ? { ...c, status: 'idle' as const, currentTicketId: null } : c
      );

      return { ...state, tickets, counters };
    }

    case 'MARK_NO_SHOW': {
      const counter = state.counters.find((c) => c.id === action.counterId);
      if (!counter || !counter.currentTicketId) return state;

      const now = Date.now();
      const tickets = state.tickets.map((t) =>
        t.id === counter.currentTicketId ? { ...t, status: 'no-show' as const, servedAt: now } : t
      );
      const counters = state.counters.map((c) =>
        c.id === counter.id ? { ...c, status: 'idle' as const, currentTicketId: null } : c
      );

      return { ...state, tickets, counters };
    }

    case 'RECALL_TICKET': {
      const counter = state.counters.find((c) => c.id === action.counterId);
      if (!counter || !counter.currentTicketId) return state;

      const now = Date.now();
      const tickets = state.tickets.map((t) =>
        t.id === counter.currentTicketId ? { ...t, calledAt: now } : t
      );

      return { ...state, tickets };
    }

    case 'REMOVE_TICKET': {
      return { ...state, tickets: state.tickets.filter((t) => t.id !== action.ticketId) };
    }

    case 'RESET_QUEUE': {
      const counters: Counter[] = state.counters.map((c) => ({
        ...c,
        status: 'idle',
        currentTicketId: null,
      }));
      return { ...state, tickets: [], counters };
    }

    case 'ADD_COUNTER': {
      const counter: Counter = {
        id: action.counterId,
        name: action.name,
        status: 'idle',
        currentTicketId: null,
      };
      return { ...state, counters: [...state.counters, counter] };
    }

    case 'REMOVE_COUNTER': {
      return { ...state, counters: state.counters.filter((c) => c.id !== action.counterId) };
    }

    case 'RENAME_COUNTER': {
      const counters = state.counters.map((c) =>
        c.id === action.counterId ? { ...c, name: action.name } : c
      );
      return { ...state, counters };
    }

    case 'SET_SERVICES': {
      return { ...state, settings: { ...state.settings, services: action.services } };
    }

    case 'SET_NOTIFICATIONS': {
      return { ...state, settings: { ...state.settings, notifications: action.notifications } };
    }

    default:
      return state;
  }
}
