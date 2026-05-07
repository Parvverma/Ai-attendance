# 🎓 superAttendance

> **AI-powered Smart Classroom Attendance System** — Marks attendance automatically using real-time face recognition, no roll calls needed.

---

## Overview

**superAttendance** is a three-tier desktop application that uses **InsightFace** (a state-of-the-art face recognition library) to automatically detect and identify students via a webcam. Attendance is marked in real time through an **Electron + React** desktop UI that communicates with a **FastAPI** Python backend.

---

## ✨ Features

- 🎥 **Live webcam feed** with real-time face detection & bounding boxes
- 🧠 **InsightFace embeddings** — highly accurate face recognition using cosine similarity
- 🖥️ **Electron desktop app** — works offline, no browser needed
- ⚡ **FastAPI backend** — fast REST API for image processing
- 👤 **Face registry GUI** — register new students (college enrollment or manual entry)
- 📊 **Attendance logging** — automatically records who is present
- 🔄 **Incremental training** — new face images are trained without reprocessing old ones
- 🪞 **Mirror / flip toggle** — adjustable camera orientation

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Desktop UI** | Electron 28 + React |
| **Backend API** | Python 3 · FastAPI · Uvicorn |
| **Face Recognition** | InsightFace · OpenCV · scikit-learn |
| **Data Storage** | NumPy `.npz` (embeddings) · JSON (profiles) |
| **IPC / Bridge** | HTTP (localhost) |

---

## 📁 Project Structure

```
superAttendance/
│
├── backend/                  # FastAPI REST API
│   ├── main.py               # API entry point (/mark-attendance)
│   ├── services/
│   │   └── face_service.py   # Face recognition logic
│   └── venv/                 # Python virtual environment (git-ignored)
│
├── ai_model/                 # Face registry & training GUI
│   ├── main.py               # Tkinter GUI + live camera loop
│   ├── recognizer.py         # Recognition utilities
│   ├── train_model.py        # Batch training script
│   ├── run.py                # Entry point for the AI module
│   ├── faces/                # Training face images (git-ignored)
│   ├── face_db.npz           # Trained embeddings DB (git-ignored)
│   └── db.json               # User profile database (git-ignored)
│
├── frontend/                 # Electron + React desktop app
│   ├── main/                 # Electron main process
│   ├── renderer/             # React renderer process
│   ├── package.json
│   └── setup.sh
│
├── database/                 # Attendance records (git-ignored)
├── requirements.txt          # Python dependencies
└── .gitignore
```

---

## ✅ Prerequisites

Make sure you have the following installed:

| Tool | Minimum Version |
|---|---|
| Python | 3.9+ |
| Node.js | 18+ |
| npm | 9+ |
| A webcam | — |

---

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Parvverma/Ai-attendance.git
cd Ai-attendance
```

### 2. Set up the Python backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r ../requirements.txt
```

### 3. Set up the AI model dependencies

```bash
cd ../ai_model
pip install insightface scikit-learn pillow
```

> **Note:** InsightFace will automatically download its model weights (~500 MB) on first run.

### 4. Set up the Electron frontend

```bash
cd ../frontend
npm install
cd renderer
npm install
cd ..
```

---

## ▶️ Running the App

You need **three terminals** running simultaneously:

### Terminal 1 — FastAPI Backend

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### Terminal 2 — AI Face Registry (optional, for registering new faces)

```bash
cd ai_model
python run.py
```

### Terminal 3 — Electron Desktop App

```bash
cd frontend
npm run dev
```

The desktop window will open automatically once the React dev server is ready.

---

## 🧠 How It Works

```
Webcam frame
     │
     ▼
Electron UI  ──(base64 image)──▶  FastAPI /mark-attendance
                                          │
                                          ▼
                                  InsightFace detects face
                                          │
                                          ▼
                               Cosine similarity vs face_db.npz
                                          │
                          ┌──────────────┴──────────────┐
                       Match ≥ 0.48                  No match
                          │                              │
                    Return name                   Return "Unknown"
                    status: Present               status: Failed
```

1. The Electron app captures a webcam frame and sends it as a base64-encoded image to the FastAPI backend.
2. The backend decodes the image and passes it to `face_service.py`.
3. InsightFace extracts a 512-dimensional embedding from the detected face.
4. The embedding is compared against all stored embeddings using **cosine similarity**.
5. If the best match score exceeds the **threshold (0.48)**, the student is identified and marked **Present**.

---

## 👤 Adding New Faces

Use the **Face Registry GUI** (`ai_model/main.py`):

1. Run `python run.py` inside `ai_model/`
2. Point the camera at the person's face
3. Click **"Learn Face"**
4. Choose:
   - **College student** → enter enrollment number (looks up `bigdata.json`)
   - **Manual** → enter name, role, phone, notes
5. The embedding is saved to `face_db.npz` and the profile to `db.json`

**Keyboard shortcut:** Press `Q` to quit the registry GUI.

---

## 🌐 API Reference

### `POST /mark-attendance`

Accepts a webcam frame and returns the recognized student.

**Request body:**
```json
{
  "image": "data:image/jpeg;base64,<base64-encoded-frame>"
}
```

**Response (success):**
```json
{
  "name": "John Doe",
  "status": "Present"
}
```

**Response (unknown face):**
```json
{
  "name": "Unknown",
  "status": "Failed"
}
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push and open a Pull Request

---

## 📄 License

This project is for educational purposes. Feel free to use and modify it.

---

<p align="center">Built with ❤️ using InsightFace · FastAPI · Electron</p>
