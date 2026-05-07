/**
 * pages/DashboardPage.jsx
 * Main dashboard with stats cards and activity feed
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import './DashboardPage.css';

function StatCard({ icon, label, value, sub, accent, delay = 0 }) {
  return (
    <div className="stat-card animate-fadeInUp" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-icon" style={{ '--card-accent': accent }}>{icon}</div>
      <div className="stat-body">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      <div className="stat-glow" style={{ background: accent }} />
    </div>
  );
}

export default function DashboardPage({ onNavigate }) {
  const { user } = useAuth();
  const { records, totalPresent, totalToday, totalRecords, lastMarked } = useAttendance();

  // Last 5 records for recent activity
  const recent = records.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const stats = [
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      label: 'Total Records',
      value: totalRecords,
      sub: 'All sessions',
      accent: 'rgba(79,126,255,0.6)',
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ),
      label: 'Total Present',
      value: totalPresent,
      sub: `${Math.round((totalPresent/totalRecords)*100)}% attendance rate`,
      accent: 'rgba(0,229,195,0.6)',
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
      ),
      label: "Today's Count",
      value: totalToday,
      sub: new Date().toLocaleDateString('en-IN', { weekday: 'long' }),
      accent: 'rgba(255,176,32,0.6)',
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      label: 'Last Marked',
      value: lastMarked ? lastMarked.time : records[0]?.time ?? '--',
      sub: lastMarked ? lastMarked.name : records[0]?.name ?? 'No data',
      accent: 'rgba(255,71,87,0.6)',
    },
  ];

  return (
    <div className="dash-root">
      {/* Header */}
      <div className="dash-header animate-fadeInUp">
        <div>
          <p className="dash-greeting">{greeting()}, {user?.name?.split(' ')[0]} 👋</p>
          <h1 className="dash-title">Attendance Overview</h1>
        </div>
        <div className="dash-date">
          <div className="dash-date-day">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long' })}
          </div>
          <div className="dash-date-full">
            {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <StatCard key={i} {...s} delay={i * 80} />
        ))}
      </div>

      {/* Lower section */}
      <div className="dash-lower">
        {/* Recent activity */}
        <div className="activity-panel animate-fadeInUp" style={{ animationDelay: '400ms' }}>
          <div className="panel-header">
            <h2 className="panel-title">Recent Activity</h2>
            <button className="panel-link" onClick={() => onNavigate('history')}>
              View all →
            </button>
          </div>
          <div className="activity-list">
            {recent.map((r, i) => (
              <div className="activity-item" key={r.id} style={{ animationDelay: `${500 + i * 60}ms` }}>
                <div className="activity-avatar">
                  {r.name.charAt(0)}
                </div>
                <div className="activity-info">
                  <div className="activity-name">{r.name}</div>
                  <div className="activity-time">{r.date} · {r.time}</div>
                </div>
                <span className={`status-badge status-${r.status.toLowerCase()}`}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick action card */}
        <div className="quick-card animate-fadeInUp" style={{ animationDelay: '480ms' }}>
          <div className="quick-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>
              <line x1="12" y1="2" x2="12" y2="5"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="5" y2="12"/>
              <line x1="19" y1="12" x2="22" y2="12"/>
            </svg>
          </div>
          <h3 className="quick-title">Mark Attendance</h3>
          <p className="quick-desc">
            Use the AI camera system to capture and record student attendance in real-time.
          </p>
          <button
            className="quick-btn"
            onClick={() => onNavigate('mark-attendance')}
          >
            <span>Open Camera</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
          <div className="quick-scan-lines" aria-hidden />
        </div>
      </div>
    </div>
  );
}
