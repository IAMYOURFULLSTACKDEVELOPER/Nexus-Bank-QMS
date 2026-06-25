import { useClock } from '../hooks/useClock';
import { BankLogo } from './BankLogo';
import './TopBar.css';

const DAY_LABELS: { label: string; jsDayIndex: number }[] = [
  { label: 'Mon', jsDayIndex: 1 },
  { label: 'Tue', jsDayIndex: 2 },
  { label: 'Wed', jsDayIndex: 3 },
  { label: 'Thur', jsDayIndex: 4 },
  { label: 'Fri', jsDayIndex: 5 },
  { label: 'Sat', jsDayIndex: 6 },
];

interface TopBarProps {
  subtitle?: string;
}

export function TopBar({ subtitle }: TopBarProps) {
  const now = useClock();
  const todayIndex = now.getDay();

  const dateText = now.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeText = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <BankLogo size={44} />
        <div className="topbar__brand-text">
          <span className="topbar__brand-name">NEXUS BANK</span>
          {subtitle && <span className="topbar__brand-subtitle">{subtitle}</span>}
        </div>
      </div>

      <h1 className="topbar__title">
        NEXUS BANK <span>QUEUE MGMT SYSTEM</span>
      </h1>

      <div className="topbar__datetime">
        <div className="topbar__days" aria-label="Day of week">
          {DAY_LABELS.map((d) => (
            <span key={d.label} className={`topbar__day ${d.jsDayIndex === todayIndex ? 'is-active' : ''}`}>
              {d.label}
            </span>
          ))}
        </div>
        <div className="topbar__date">{dateText}</div>
        <div className="topbar__time">{timeText}</div>
      </div>
    </header>
  );
}
