# 🎓 Smart Classroom Attendance System
### Electron + React + Node.js Desktop Application

An AI-powered attendance management system with real-time camera capture, face recognition (mock), and a beautiful dark-industrial UI.

---

## 📸 Features

| Feature | Description |
|---|---|
| 🔐 Authentication | Email/password login with session state |
| 📷 Camera Capture | Live webcam feed with 3s countdown + frame capture |
| 🤖 AI Recognition | Face identification (mock → ready for FastAPI) |
| 📊 Dashboard | Stats cards, recent activity, quick actions |
| 📋 History Table | Searchable, filterable attendance records |
| 👤 Profile Page | User info, attendance stats, system info |
| 🖥️ Electron Shell | Custom titlebar, IPC bridge, secure preload |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### 1. Install root dependencies
```bash
cd smart-attendance
npm install
```

### 2. Install renderer (React) dependencies
```bash
cd renderer
npm install
cd ..
```

### 3. Run in development mode
```bash
# From root directory — starts React dev server + Electron simultaneously
npm run dev
```

> React dev server runs on `http://localhost:3000`  
> Electron loads from that URL in development

### 4. Build for production
```bash
npm run build
```
Outputs packaged app to `/dist/`

---

## 🗂️ Project Structure

```
smart-attendance/
├── main/
│   ├── main.js          # Electron main process (window, IPC handlers)
│   └── preload.js       # Secure context bridge (renderer ↔ main)
│
├── renderer/            # React application
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   ├── AuthContext.js        # Auth state (login/logout/session)
│       │   └── AttendanceContext.js  # Attendance records state
│       ├── hooks/
│       │   └── useCamera.js          # Camera stream + frame capture
│       ├── pages/
│       │   ├── LoginPage.jsx         # Auth screen
│       │   ├── DashboardPage.jsx     # Stats overview
│       │   ├── MarkAttendancePage.jsx # Core: camera capture + AI
│       │   ├── HistoryPage.jsx       # Records table
│       │   └── ProfilePage.jsx       # User profile
│       ├── components/
│       │   ├── Sidebar.jsx           # Navigation
│       │   └── TitleBar.jsx          # Custom Electron titlebar
│       ├── services/
│       │   └── attendanceService.js  # API layer (IPC ↔ HTTP)
│       └── styles/
│           ├── global.css            # CSS variables + animations
│           └── App.css               # Layout shell
│
└── package.json
```

---

## 🔑 Demo Accounts

| Role    | Email                    | Password     |
|---------|--------------------------|--------------|
| Teacher | teacher@school.edu       | teacher123   |
| Admin   | admin@school.edu         | admin123     |
| Student | parv@school.edu          | parv123      |

---

## 🔗 Connecting to FastAPI Backend

### Step 1 — Create `.env` in `renderer/`
```env
REACT_APP_BACKEND_URL=http://localhost:8000
```

### Step 2 — Update `renderer/src/services/attendanceService.js`

Replace the mock block with the real HTTP fetch:
```js
export async function markAttendanceAPI(imageBase64) {
  const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/mark-attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64 }),
  });
  if (!response.ok) throw new Error(`Server error: ${response.status}`);
  const data = await response.json();
  return { success: true, data };
}
```

### Step 3 — FastAPI endpoint (Python)
```python
from fastapi import FastAPI
from pydantic import BaseModel
import base64, datetime

app = FastAPI()

class AttendanceRequest(BaseModel):
    image: str  # base64 encoded JPEG

@app.post("/mark-attendance")
async def mark_attendance(req: AttendanceRequest):
    # Decode image
    img_bytes = base64.b64decode(req.image.split(",")[1])
    
    # TODO: Run your face recognition model here
    # result = face_model.predict(img_bytes)
    
    now = datetime.datetime.now()
    return {
        "name": "Parv Verma",         # From face recognition model
        "status": "Present",
        "confidence": 97.3,
        "time": now.strftime("%I:%M %p"),
        "date": now.strftime("%d %b %Y"),
        "timestamp": now.isoformat(),
    }
```

### Step 4 — Enable CORS in FastAPI
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "file://"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 🛡️ Security Architecture

```
Renderer (React)          Preload Script          Main Process
     │                         │                       │
     │── window.electronAPI ──►│── ipcRenderer ───────►│
     │   .markAttendance()     │   .invoke()            │── Mock / FastAPI
     │                         │                        │
     │◄─────────────────────────────────────────────────│
                            Result
```

- `nodeIntegration: false` — React has no direct Node access
- `contextIsolation: true` — Renderer runs in isolated context
- Only explicitly whitelisted APIs exposed via `contextBridge`

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `electron` | Desktop app shell |
| `react` | UI framework |
| `concurrently` | Run React + Electron simultaneously |
| `wait-on` | Wait for React server before starting Electron |
| `electron-builder` | Package app for distribution |

---

## 🔧 Troubleshooting

**Camera not working?**  
- In Electron: `webSecurity: false` is set in `main.js` for development
- In production: add camera permission in `app.on('web-contents-created', ...)`

**Electron not opening?**  
- Make sure React dev server is running on port 3000 first
- Check `NODE_ENV=development` is set

**Build fails?**  
- Run `cd renderer && npm run build` first, then `electron-builder`
