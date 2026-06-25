import { Route, Routes } from 'react-router-dom';
import { QueueProvider } from './hooks/useQueueStore';
import { LandingPage } from './panels/LandingPage';
import { CustomerTicketPanel } from './panels/CustomerTicketPanel';
import { TellerPanel } from './panels/TellerPanel';
import { DisplayPanel } from './panels/DisplayPanel';
import { AdminPanel } from './panels/AdminPanel';

export function App() {
  return (
    <QueueProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/customer" element={<CustomerTicketPanel />} />
        <Route path="/teller" element={<TellerPanel />} />
        <Route path="/display" element={<DisplayPanel />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </QueueProvider>
  );
}
