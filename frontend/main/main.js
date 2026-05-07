/**
 * main/main.js
 * Electron Main Process Entry Point
 * Handles window creation, IPC, and mock backend server
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const url = require('url');

// Check if running in development
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    titleBarStyle: 'hiddenInset',
    frame: false, // Custom title bar
    backgroundColor: '#0D0F14',
    show: false,  // Don't show until ready
    webPreferences: {
      nodeIntegration: false,          // Security: disable node in renderer
      contextIsolation: true,          // Security: isolate context
      preload: path.join(__dirname, 'preload.js'), // Bridge script
      webSecurity: false,              // Allow camera access in dev
    },
    icon: path.join(__dirname, '../public/icon.png'),
  });

  // Load React app (dev server or built files)
  const startUrl = isDev
    ? 'http://localhost:3000'
    : url.format({
        pathname: path.join(__dirname, '../renderer/build/index.html'),
        protocol: 'file:',
        slashes: true,
      });

  mainWindow.loadURL(startUrl);

  // Show window once DOM is ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (isDev) mainWindow.webContents.openDevTools();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ─── IPC Handlers ───────────────────────────────────────────────────────────

/**
 * Window controls (custom title bar)
 */
ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.on('window-close', () => mainWindow?.close());

/**
 * Mock Authentication Handler
 * In production: replace with real API call
 */
ipcMain.handle('auth-login', async (event, { email, password }) => {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 800));

  // Mock user database
  const mockUsers = [
    { id: 'U001', email: 'teacher@school.edu', password: 'teacher123', name: 'Dr. Sarah Mitchell', role: 'Teacher' },
    { id: 'U002', email: 'admin@school.edu', password: 'admin123', name: 'Admin User', role: 'Admin' },
    { id: 'U003', email: 'parv@school.edu', password: 'parv123', name: 'Parv Verma', role: 'Student' },
  ];

  const user = mockUsers.find(u => u.email === email && u.password === password);

  if (user) {
    const { password: _, ...safeUser } = user;
    return { success: true, user: safeUser };
  }

  return { success: false, error: 'Invalid email or password.' };
});

/**
 * Mock Mark Attendance Handler
 * In production: forward imageBase64 to FastAPI /mark-attendance
 */
ipcMain.handle('mark-attendance', async (event, { imageBase64 }) => {
  await new Promise(r => setTimeout(r, 1500)); // Simulate AI processing

  // Mock detected students (random for demo)
  const mockStudents = [
    { name: 'Parv Verma', status: 'Present', confidence: 98.2 },
    { name: 'Aisha Khan', status: 'Present', confidence: 96.7 },
    { name: 'Rohan Sharma', status: 'Present', confidence: 94.1 },
  ];

  const detected = mockStudents[Math.floor(Math.random() * mockStudents.length)];
  const now = new Date();

  return {
    success: true,
    data: {
      ...detected,
      time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      date: now.toLocaleDateString('en-IN'),
      timestamp: now.toISOString(),
    },
  };
});

// ─── App Lifecycle ───────────────────────────────────────────────────────────

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
