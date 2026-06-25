import { useQueue } from '../hooks/useQueueStore';
import './NotificationTicker.css';

export function NotificationTicker() {
  const { state } = useQueue();
  const notifications = state.settings.notifications.length
    ? state.settings.notifications
    : ['Welcome to Nexus Bank.'];

  const text = notifications.join('   •   ');

  return (
    <div className="ticker">
      <div className="ticker__label">
        <span className="ticker__live-dot" aria-hidden="true" />
        Notice
      </div>
      <div className="ticker__track">
        {/* Two copies back-to-back create a seamless looping scroll */}
        <div className="ticker__content">
          <span>{text}</span>
          <span>{text}</span>
        </div>
      </div>
    </div>
  );
}
