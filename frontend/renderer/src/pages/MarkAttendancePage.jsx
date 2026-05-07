/**
 * pages/MarkAttendancePage.jsx
 * Core Feature: Camera-based AI attendance capture
 *
 * Flow:
 *  1. User clicks "Start Camera" → getUserMedia stream starts
 *  2. User clicks "Capture" → frame extracted via Canvas API
 *  3. Image sent to backend (Electron IPC / FastAPI)
 *  4. Result displayed with name, time, confidence
 */

import React, { useState, useCallback } from 'react';
import { useCamera } from '../hooks/useCamera';
import { useAttendance } from '../context/AttendanceContext';
import { markAttendanceAPI } from '../services/attendanceService';
import './MarkAttendancePage.css';

const STATES = {
  IDLE:       'IDLE',
  PREVIEWING: 'PREVIEWING',
  CAPTURED:   'CAPTURED',
  PROCESSING: 'PROCESSING',
  SUCCESS:    'SUCCESS',
  ERROR:      'ERROR',
};

export default function MarkAttendancePage() {
  const {
    videoRef,
    isActive,
    error: cameraError,
    capturedImage,
    startCamera,
    stopCamera,
    captureFrame,
    clearCapture,
  } = useCamera();

  const { addRecord } = useAttendance();

  const [phase, setPhase]       = useState(STATES.IDLE);
  const [result, setResult]     = useState(null);
  const [apiError, setApiError] = useState('');
  const [countdown, setCountdown] = useState(null);

  /**
   * Start camera preview
   */
  const handleStart = async () => {
    setPhase(STATES.PREVIEWING);
    setResult(null);
    setApiError('');
    await startCamera();
  };

  /**
   * Countdown (2s) → capture frame → send to API
   */
  const handleCapture = useCallback(async () => {
    setCountdown(3);

    // 3-2-1 countdown
    for (let i = 2; i >= 0; i--) {
      await new Promise(r => setTimeout(r, 1000));
      setCountdown(i === 0 ? null : i);
    }

    // Grab the frame
    const base64 = captureFrame();
    if (!base64) {
      setApiError('Failed to capture frame from camera.');
      setPhase(STATES.ERROR);
      return;
    }

    setPhase(STATES.PROCESSING);
    stopCamera();

    try {
      const response = await markAttendanceAPI(base64);
      if (response.success) {
        const record = addRecord(response.data);
        setResult(record);
        setPhase(STATES.SUCCESS);
      } else {
        throw new Error('API returned failure');
      }
    } catch (err) {
      setApiError(err.message || 'Failed to process attendance. Try again.');
      setPhase(STATES.ERROR);
    }
  }, [captureFrame, stopCamera, addRecord]);

  /**
   * Reset everything for another capture
   */
  const handleReset = () => {
    clearCapture();
    stopCamera();
    setPhase(STATES.IDLE);
    setResult(null);
    setApiError('');
    setCountdown(null);
  };

  return (
    <div className="mark-root">
      {/* Page header */}
      <div className="mark-header animate-fadeInUp">
        <div>
          <h1 className="mark-title">Mark Attendance</h1>
          <p className="mark-subtitle">
            AI face recognition — point the camera at the student and capture
          </p>
        </div>
        <div className={`phase-badge phase-${phase.toLowerCase()}`}>
          <span className="phase-dot" />
          {phase === STATES.IDLE       && 'Ready'}
          {phase === STATES.PREVIEWING && 'Camera Live'}
          {phase === STATES.CAPTURED   && 'Frame Captured'}
          {phase === STATES.PROCESSING && 'AI Processing'}
          {phase === STATES.SUCCESS    && 'Marked!'}
          {phase === STATES.ERROR      && 'Error'}
        </div>
      </div>

      <div className="mark-body">
        {/* ── Camera / Result panel ──────────────────── */}
        <div className="camera-panel animate-fadeInUp" style={{ animationDelay: '80ms' }}>

          {/* IDLE state */}
          {phase === STATES.IDLE && (
            <div className="camera-placeholder">
              <div className="placeholder-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
              <p className="placeholder-text">Camera is off</p>
              <p className="placeholder-sub">Click "Start Camera" to begin</p>
              <button className="cam-btn primary" onClick={handleStart}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
                Start Camera
              </button>
            </div>
          )}

          {/* Camera error */}
          {cameraError && (
            <div className="camera-error">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{cameraError}</span>
            </div>
          )}

          {/* Live video feed */}
          <div className={`video-wrap ${phase === STATES.PREVIEWING ? 'active' : 'hidden'}`}>
            {/* Corner brackets */}
            <div className="corner tl" /><div className="corner tr" />
            <div className="corner bl" /><div className="corner br" />

            {/* Scan line animation */}
            <div className="scan-line" aria-hidden />

            {/* Face guide overlay */}
            <div className="face-guide" aria-hidden>
              <svg width="160" height="200" viewBox="0 0 160 200">
                <ellipse cx="80" cy="100" rx="60" ry="75" fill="none" stroke="rgba(79,126,255,0.4)" strokeWidth="1.5" strokeDasharray="6 4"/>
              </svg>
            </div>

            {/* Countdown overlay */}
            {countdown !== null && (
              <div className="countdown-overlay">
                <div className="countdown-num">{countdown}</div>
              </div>
            )}

            <video
              ref={videoRef}
              className="video-feed"
              autoPlay
              playsInline
              muted
            />
          </div>

          {/* Captured image preview */}
          {(phase === STATES.PROCESSING || phase === STATES.SUCCESS || phase === STATES.ERROR) && capturedImage && (
            <div className="captured-wrap">
              <img src={capturedImage} alt="Captured frame" className="captured-img" />
              {phase === STATES.PROCESSING && (
                <div className="processing-overlay">
                  <div className="ai-spinner" />
                  <p>AI Analysis in progress...</p>
                  <div className="processing-bars">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="proc-bar" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Camera controls */}
          {phase === STATES.PREVIEWING && !countdown && (
            <div className="camera-controls">
              <button className="cam-btn secondary" onClick={handleReset}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                Cancel
              </button>
              <button className="cam-btn capture" onClick={handleCapture}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
                Capture (3s countdown)
              </button>
            </div>
          )}

          {/* Reset controls after success/error */}
          {(phase === STATES.SUCCESS || phase === STATES.ERROR) && (
            <div className="camera-controls">
              <button className="cam-btn primary" onClick={handleReset}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 .49-3.78"/>
                </svg>
                Mark Another
              </button>
            </div>
          )}
        </div>

        {/* ── Result / Instructions panel ─────────────── */}
        <div className="result-panel animate-fadeInUp" style={{ animationDelay: '160ms' }}>

          {/* Success result */}
          {phase === STATES.SUCCESS && result && (
            <div className="result-success animate-fadeInUp">
              <div className="result-check">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 className="result-heading">Attendance Marked!</h2>

              <div className="result-fields">
                <div className="result-field">
                  <span className="rf-label">Name Detected</span>
                  <span className="rf-value">{result.name}</span>
                </div>
                <div className="result-field">
                  <span className="rf-label">Status</span>
                  <span className={`status-badge status-${result.status?.toLowerCase()}`}>
                    {result.status}
                  </span>
                </div>
                <div className="result-field">
                  <span className="rf-label">Time</span>
                  <span className="rf-value rf-mono">{result.time}</span>
                </div>
                <div className="result-field">
                  <span className="rf-label">Date</span>
                  <span className="rf-value rf-mono">{result.date}</span>
                </div>
                {result.confidence && (
                  <div className="result-field">
                    <span className="rf-label">AI Confidence</span>
                    <div className="confidence-bar-wrap">
                      <div
                        className="confidence-bar"
                        style={{ width: `${result.confidence}%` }}
                      />
                      <span className="rf-mono">{result.confidence}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error state */}
          {phase === STATES.ERROR && (
            <div className="result-error animate-fadeIn">
              <div className="error-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <h3>Processing Failed</h3>
              <p>{apiError}</p>
            </div>
          )}

          {/* Instructions (idle / previewing) */}
          {(phase === STATES.IDLE || phase === STATES.PREVIEWING || phase === STATES.PROCESSING) && (
            <div className="instructions">
              <h3 className="instr-title">How it works</h3>
              <div className="instr-steps">
                {[
                  { n: '01', label: 'Start Camera', desc: 'Click to activate the webcam and see live feed' },
                  { n: '02', label: 'Position Face', desc: 'Align the student\'s face within the guide oval' },
                  { n: '03', label: 'Capture Frame', desc: '3-second countdown then auto-captures the frame' },
                  { n: '04', label: 'AI Recognition', desc: 'Facial recognition identifies the student instantly' },
                  { n: '05', label: 'Record Saved', desc: 'Attendance is logged with timestamp automatically' },
                ].map((s, i) => (
                  <div
                    key={s.n}
                    className={`instr-step ${
                      phase === STATES.PREVIEWING && i === 1 ? 'active' :
                      phase === STATES.PROCESSING && i === 3 ? 'active' : ''
                    }`}
                  >
                    <span className="instr-num">{s.n}</span>
                    <div>
                      <div className="instr-label">{s.label}</div>
                      <div className="instr-desc">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="instr-tips">
                <div className="tips-title">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  Tips for best results
                </div>
                <ul className="tips-list">
                  <li>Ensure good, even lighting on the face</li>
                  <li>Look directly at the camera</li>
                  <li>Keep face within the oval guide</li>
                  <li>Remove masks or heavy sunglasses</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
