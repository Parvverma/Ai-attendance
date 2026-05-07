/**
 * services/attendanceService.js
 * API Service Layer for Attendance Operations
 *
 * Currently: Uses Electron IPC (mock)
 * Production: Switch BACKEND_URL to your FastAPI server
 *
 * ── How to connect to FastAPI ──────────────────────────────────────
 * 1. Set REACT_APP_BACKEND_URL=http://localhost:8000 in .env
 * 2. Change markAttendanceAPI() to use fetch() directly (uncomment below)
 * 3. Your FastAPI endpoint: POST /mark-attendance
 *    Body: { image: base64string }
 *    Response: { name, status, time, confidence }
 * ──────────────────────────────────────────────────────────────────
 */

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

/**
 * Mark attendance via Electron IPC (current) or HTTP (production)
 * @param {string} imageBase64 - Base64 encoded image from camera
 * @returns {Promise<{success, data}>}
 */
export async function markAttendanceAPI(imageBase64) {
  // ── Option A: Electron IPC (current) ──────────────────────────
  if (window.electronAPI) {
    return await window.electronAPI.markAttendance({ imageBase64 });
  }

  // ── Option B: Direct FastAPI HTTP call (production) ───────────
  // Uncomment when connecting to real backend:
  /*
  const response = await fetch(`${BACKEND_URL}/mark-attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64 }),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  const data = await response.json();
  return { success: true, data };
  */

  // ── Browser fallback (for development without Electron) ───────
  await new Promise(r => setTimeout(r, 1500));
  const names = ['Parv Verma', 'Aisha Khan', 'Rohan Sharma', 'Priya Nair', 'Dev Mehta'];
  const name = names[Math.floor(Math.random() * names.length)];
  const now = new Date();

  return {
    success: true,
    data: {
      name,
      status: 'Present',
      confidence: (93 + Math.random() * 6).toFixed(1),
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      date: now.toLocaleDateString('en-IN'),
      timestamp: now.toISOString(),
    },
  };
}

/**
 * Fetch attendance history from backend
 * Currently returns mock data via context; wire up for production
 */
export async function getAttendanceHistory(params = {}) {
  // Production: fetch(`${BACKEND_URL}/attendance/history?...`)
  return { success: true, data: [] }; // handled by context mock data
}
