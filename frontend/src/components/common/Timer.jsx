import React from 'react';
import { Clock } from 'lucide-react';
import './Timer.css';

export default function Timer({ display, pct, isUrgent, running }) {
  return (
    <div className={`timer-widget ${isUrgent ? 'urgent' : ''} ${!running ? 'paused' : ''}`}>
      <div className="timer-ring">
        <svg viewBox="0 0 48 48" className="timer-svg">
          <circle cx="24" cy="24" r="20" className="timer-track" />
          <circle
            cx="24" cy="24" r="20"
            className="timer-progress"
            style={{
              strokeDasharray: '125.6',
              strokeDashoffset: `${125.6 * (1 - pct / 100)}`,
            }}
          />
        </svg>
        <Clock size={14} className="timer-icon" />
      </div>
      <span className="timer-display">{display}</span>
    </div>
  );
}
