import { Link } from 'react-router-dom';
import { BankLogo } from '../components/BankLogo';
import './LandingPage.css';

const PANELS = [
  {
    num: '01',
    title: 'Customer Ticket Panel',
    description: 'Self-service kiosk where customers choose a service and receive a ticket number.',
    to: '/customer',
  },
  {
    num: '02',
    title: 'Teller Panel',
    description: 'Staff interface for calling the next customer, completing service, and managing counters.',
    to: '/teller',
  },
  {
    num: '03',
    title: 'Display Panel',
    description: 'The public screen: Now Serving, the Waiting Queue, clock, and scrolling notifications.',
    to: '/display',
  },
  {
    num: '04',
    title: 'Admin Panel',
    description: 'Manage services, counters, tickets, and the notification ticker for the whole system.',
    to: '/admin',
  },
];

export function LandingPage() {
  return (
    <div className="landing">
      <div className="landing__wrap">
        <div className="landing__header">
          <BankLogo size={64} />
          <h1>NEXUS BANK</h1>
          <p className="sub">Queue Management System</p>
        </div>

        <div className="landing__grid">
          {PANELS.map((p) => (
            <Link className="landing__card" to={p.to} key={p.to}>
              <div className="num">{p.num}</div>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <div className="go">Open panel →</div>
            </Link>
          ))}
        </div>

        <p className="landing__footer-note">
          All four panels share live data — open them in separate tabs or on separate screens.
        </p>
      </div>
    </div>
  );
}
