// Core domain types for the Nexus Bank Queue Management System

export type TicketStatus = 'waiting' | 'serving' | 'completed' | 'no-show';

import type { ReactNode } from 'react';

export interface ServiceType {
  id: string;
  name: string;
  icon: ReactNode;
  description: string;
  /** Single digit 1-9 used as the leading digit of ticket numbers for this service */
  prefix: number;
}

export interface Ticket {
  id: string;
  number: number;
  serviceId: string;
  serviceName: string;
  priority: boolean;
  status: TicketStatus;
  createdAt: number;
  calledAt: number | null;
  servedAt: number | null;
  counterId: string | null;
  counterName: string | null;
}

export type CounterStatus = 'idle' | 'serving';

export interface Counter {
  id: string;
  name: string;
  status: CounterStatus;
  currentTicketId: string | null;
}

export interface AppSettings {
  bankName: string;
  services: ServiceType[];
  notifications: string[];
  /** Tracks the last issued ticket number per service id, so numbering persists */
  lastTicketNumbers: Record<string, number>;
}

export interface QueueState {
  tickets: Ticket[];
  counters: Counter[];
  settings: AppSettings;
}

export type QueueAction =
  | { type: 'ISSUE_TICKET'; ticketId: string; serviceId: string; priority: boolean; counterId?: string; counterName?: string }
  | { type: 'CALL_NEXT'; counterId: string }
  | { type: 'COMPLETE_TICKET'; counterId: string }
  | { type: 'MARK_NO_SHOW'; counterId: string }
  | { type: 'RECALL_TICKET'; counterId: string }
  | { type: 'REMOVE_TICKET'; ticketId: string }
  | { type: 'RESET_QUEUE' }
  | { type: 'ADD_COUNTER'; counterId: string; name: string }
  | { type: 'REMOVE_COUNTER'; counterId: string }
  | { type: 'RENAME_COUNTER'; counterId: string; name: string }
  | { type: 'SET_SERVICES'; services: ServiceType[] }
  | { type: 'SET_NOTIFICATIONS'; notifications: string[] }
  | { type: 'HYDRATE'; state: QueueState };
