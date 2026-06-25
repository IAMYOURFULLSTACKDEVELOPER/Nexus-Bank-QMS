import type { AppSettings, Counter, QueueState } from '../types';
import { Banknote, ClipboardList, Building2, MessageSquare } from 'lucide-react';

export const DEFAULT_SERVICES = [
  { id: 'deposit', name: 'Deposit / Withdrawal', icon: <Banknote size={24} />, description: 'Cash transactions', prefix: 1 },
  { id: 'account', name: 'Account Services', icon: <ClipboardList size={24} />, description: 'Open, update, close', prefix: 2 },
  { id: 'loan', name: 'Loans & Credit', icon: <Building2 size={24} />, description: 'Applications & inquiries', prefix: 3 },
  { id: 'support', name: 'Customer Support', icon: <MessageSquare size={24} />, description: 'General inquiries', prefix: 4 },
];

export const DEFAULT_COUNTERS: Counter[] = [
  { id: 'C1', name: 'Counter 1', status: 'idle', currentTicketId: null },
  { id: 'C2', name: 'Counter 2', status: 'idle', currentTicketId: null },
  { id: 'C3', name: 'Counter 3', status: 'idle', currentTicketId: null },
  { id: 'C4', name: 'Counter 4', status: 'idle', currentTicketId: null },
];

export const DEFAULT_SETTINGS: AppSettings = {
  bankName: 'NEXUS BANK',
  services: DEFAULT_SERVICES,
  notifications: [
    'Welcome to Nexus Bank — your trust, our priority.',
    'Mobile cheque deposits are now available on the Nexus app.',
    'Please have your ID ready when you reach the counter.',
  ],
  lastTicketNumbers: {},
};

export const DEFAULT_STATE: QueueState = {
  tickets: [],
  counters: DEFAULT_COUNTERS,
  settings: DEFAULT_SETTINGS,
};
