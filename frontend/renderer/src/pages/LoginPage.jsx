/**
 * pages/LoginPage.jsx
 * Authentication page with animated entrance
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    const result = await login(email, password);
    if (!result.success) {
      setError(result.error);
    }
  };

  // Quick-fill demo credentials
  const fillDemo = (type) => {
    if (type === 'teacher') { setEmail('teacher@school.edu'); setPassword('teacher123'); }
    if (type === 'admin')   { setEmail('admin@school.edu');   setPassword('admin123'); }
    if (type === 'student') { setEmail('parv@school.edu');    setPassword('parv123'); }
    setError('');
  };

  return (
    <div className="login-root">
      {/* Background grid effect */}
      <div className="login-grid" aria-hidden />
      <div className="login-glow" aria-hidden />

      {/* Main panel */}
      <div className="login-panel animate-fadeInUp">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3" stroke="var(--accent)" strokeWidth="2"/>
              <path d="M3 21c0-4 4-7 9-7s9 3 9 7" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="19" cy="6" r="2.5" fill="var(--accent-2)" />
              <circle cx="19" cy="6" r="1" fill="var(--bg-primary)" />
            </svg>
          </div>
          <h1 className="login-title">Smart Attendance</h1>
          <p className="login-subtitle">AI-Powered Classroom Recognition System</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Email / User ID</label>
            <div className="field-wrap">
              <span className="field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <input
                className="field-input"
                type="email"
                placeholder="your@school.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Password</label>
            <div className="field-wrap">
              <span className="field-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                className="field-input"
                type={showPass ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <button
                type="button"
                className="field-toggle"
                onClick={() => setShowPass(s => !s)}
                tabIndex={-1}
              >
                {showPass ? '●' : '○'}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="login-error animate-fadeIn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            className="login-btn"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="btn-loading">
                <span className="spinner" />
                Authenticating...
              </span>
            ) : (
              <>
                Sign In
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="demo-section">
          <div className="demo-label">
            <span>Demo Accounts</span>
          </div>
          <div className="demo-chips">
            {['teacher', 'admin', 'student'].map(type => (
              <button
                key={type}
                className="demo-chip"
                onClick={() => fillDemo(type)}
                disabled={isLoading}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Version tag */}
      <div className="login-version">v1.0.0 — Smart Attendance System</div>
    </div>
  );
}
