/**
 * pages/ProfilePage.jsx
 * User profile and account settings
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { totalRecords, totalPresent } = useAttendance();

  const pct = totalRecords ? Math.round((totalPresent / totalRecords) * 100) : 0;

  const infoRows = [
    { label: 'Full Name',  value: user?.name,  icon: '👤' },
    { label: 'Email',      value: user?.email, icon: '✉️' },
    { label: 'Role',       value: user?.role,  icon: '🏫' },
    { label: 'User ID',    value: user?.id,    icon: '🔑' },
    { label: 'Department', value: 'Computer Science', icon: '🖥️' },
    { label: 'Session',    value: '2025–2026', icon: '📅' },
  ];

  return (
    <div className="profile-root">
      {/* Header */}
      <div className="profile-header animate-fadeInUp">
        <h1 className="profile-title">My Profile</h1>
        <p className="profile-subtitle">Account details and session information</p>
      </div>

      <div className="profile-body">
        {/* Left: avatar + card */}
        <div className="profile-card animate-fadeInUp" style={{ animationDelay: '80ms' }}>
          {/* Avatar */}
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="avatar-ring" aria-hidden />
          </div>

          <div className="profile-name">{user?.name}</div>
          <div className="profile-role-badge">{user?.role}</div>
          <div className="profile-email">{user?.email}</div>

          {/* Stats */}
          <div className="profile-stats">
            <div className="pstat">
              <div className="pstat-val">{totalRecords}</div>
              <div className="pstat-lbl">Total Records</div>
            </div>
            <div className="pstat-div" />
            <div className="pstat">
              <div className="pstat-val" style={{ color: 'var(--success)' }}>{totalPresent}</div>
              <div className="pstat-lbl">Present</div>
            </div>
            <div className="pstat-div" />
            <div className="pstat">
              <div className="pstat-val" style={{ color: 'var(--accent)' }}>{pct}%</div>
              <div className="pstat-lbl">Rate</div>
            </div>
          </div>

          {/* Attendance gauge */}
          <div className="gauge-wrap">
            <div className="gauge-label">
              <span>Attendance Rate</span>
              <span style={{ color: pct >= 75 ? 'var(--success)' : 'var(--warning)' }}>{pct}%</span>
            </div>
            <div className="gauge-track">
              <div
                className="gauge-fill"
                style={{
                  width: `${pct}%`,
                  background: pct >= 75
                    ? 'linear-gradient(90deg, var(--accent), var(--success))'
                    : 'linear-gradient(90deg, var(--warning), var(--error))',
                }}
              />
            </div>
            <div className="gauge-note">
              {pct >= 75
                ? '✓ Attendance requirement met (≥75%)'
                : '⚠ Below minimum attendance requirement'}
            </div>
          </div>

          <button className="logout-full-btn" onClick={logout}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Sign Out
          </button>
        </div>

        {/* Right: info rows */}
        <div className="profile-details animate-fadeInUp" style={{ animationDelay: '160ms' }}>
          <div className="details-section">
            <div className="section-header">
              <div className="section-title">Account Information</div>
              <div className="section-badge">READ ONLY</div>
            </div>

            {infoRows.map((row, i) => (
              <div
                key={row.label}
                className="info-row animate-fadeInUp"
                style={{ animationDelay: `${200 + i * 60}ms` }}
              >
                <div className="info-icon">{row.icon}</div>
                <div className="info-content">
                  <div className="info-label">{row.label}</div>
                  <div className="info-value">{row.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* System info */}
          <div className="details-section" style={{ marginTop: '20px' }}>
            <div className="section-header">
              <div className="section-title">System Information</div>
            </div>

            <div className="sys-info-grid">
              {[
                { label: 'App Version', value: 'v1.0.0' },
                { label: 'AI Model',    value: 'FaceNet v2 (Mock)' },
                { label: 'Platform',    value: window.electronAPI?.platform || 'Browser' },
                { label: 'Status',      value: 'Online', accent: 'var(--success)' },
              ].map(s => (
                <div key={s.label} className="sys-item">
                  <div className="sys-label">{s.label}</div>
                  <div className="sys-value" style={s.accent ? { color: s.accent } : {}}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Backend connection info */}
          <div className="backend-info animate-fadeInUp" style={{ animationDelay: '500ms' }}>
            <div className="bi-header">
              <div className="bi-dot" />
              <span>Backend Connection</span>
              <span className="bi-tag">Mock Mode</span>
            </div>
            <p className="bi-desc">
              Currently using mock data. To connect to your FastAPI backend, set
              <code> REACT_APP_BACKEND_URL=http://localhost:8000 </code>
              in your <code>.env</code> file and update <code>attendanceService.js</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
