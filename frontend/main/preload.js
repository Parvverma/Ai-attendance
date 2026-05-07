/**
 * main/preload.js
 * Secure Bridge between Renderer (React) and Main Process (Electron)
 * Uses contextBridge to expose safe APIs only — no direct Node.js access
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // ── Authentication ──────────────────────────────────────────────
  login: (credentials) => ipcRenderer.invoke('auth-login', credentials),

  // ── Attendance ──────────────────────────────────────────────────
  markAttendance: (payload) => ipcRenderer.invoke('mark-attendance', payload),

  // ── Window Controls (custom titlebar) ───────────────────────────
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close:    () => ipcRenderer.send('window-close'),

  // ── Platform Info ───────────────────────────────────────────────
  platform: process.platform,
});
