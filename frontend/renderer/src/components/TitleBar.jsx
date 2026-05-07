/**
 * components/TitleBar.jsx
 * Custom frameless window title bar with Electron window controls
 */

import React from 'react';
import './TitleBar.css';

export default function TitleBar() {
  const isElectron = !!window.electronAPI;

  const handleMinimize = () => window.electronAPI?.minimize();
  const handleMaximize = () => window.electronAPI?.maximize();
  const handleClose    = () => window.electronAPI?.close();

  return (
    <div className="titlebar titlebar-drag">
      {/* App branding */}
      <div className="titlebar-brand titlebar-no-drag">
        <div className="titlebar-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="2"/>
            <path d="M3 21c0-4 4-7 9-7s9 3 9 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="19" cy="6" r="2" fill="var(--accent-2)" />
          </svg>
        </div>
        <span className="titlebar-title">SMART ATTENDANCE</span>
      </div>

      {/* Drag region */}
      <div className="titlebar-drag-area" />

      {/* Window controls (only in Electron) */}
      {isElectron && (
        <div className="titlebar-controls titlebar-no-drag">
          <button className="ctrl-btn minimize" onClick={handleMinimize} title="Minimize">
            <span />
          </button>
          <button className="ctrl-btn maximize" onClick={handleMaximize} title="Maximize">
            <span />
          </button>
          <button className="ctrl-btn close" onClick={handleClose} title="Close">
            <span />
          </button>
        </div>
      )}
    </div>
  );
}
