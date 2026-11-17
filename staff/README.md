# 🌿 EcoSort AI — Staff Field Operations Portal

> **Mobile-first** field operations dashboard for municipal sanitation workers.  
> Part of the **EcoSort AI** platform (Citizen · Municipal · **Staff**).

---

## 🗺️ Portal Overview

| Portal | Frontend | Backend | Description |
|---|---|---|---|
| Citizen | `EcoSortAi/frontend/` | port 8000 | Public complaint submission |
| Municipal | `municipal/` | port 8001 | Admin oversight & case management |
| **Staff** | **`staff/`** | **port 8002** | **Field worker task execution** ← you are here |

---

## 🚀 Quick Start

### 1 — Prerequisites

- **Node.js** ≥ 18 (for Vite frontend)
- **Python** ≥ 3.11 (3.14 tested)
- Both municipal backend (`municipal/backend/`) and its `municipal.db` present for task sync

### 2 — Create the Python Virtual Environment

> ⚠️ Use `--system-site-packages` to inherit system-installed packages (fastapi, uvicorn, pydantic, httpx).

```bash
python -m venv .venv --system-site-packages
```

### 3 — Install Frontend Dependencies

```bash
npm install
```

### 4 — Seed the Database

```bash
npm run seed:backend
```

This creates `backend/staff.db` with:
- 4 staff members (STF-101 through STF-104)
- 6 task assignments linked to municipal complaints
- 5 attendance logs, 3 waste collection records, 5 notifications

### 5 — Start the Backend (port 8002)

```bash
npm run start:backend
```

API docs available at: http://127.0.0.1:8002/docs

### 6 — Start the Frontend (port 5175)

```bash
npm run dev
```

Open: http://localhost:5175

---

## 📱 Pages & Features

| Route | Page | Features |
|---|---|---|
| `/` | **My Dashboard** | Assigned / pending / completed stats, active task spotlight, live shift timer, next task accept card |
| `/tasks` | **My Tasks** | Filter by status, search, priority dropdown, task cards with action buttons |
| `/tasks/:id` | **Task Details** | Complaint photo, AI classification confidence, citizen info, 4-step workflow progress |
| `/navigate/:id` | **GPS Navigation** | SVG vector map, animated truck marker, turn-by-turn instructions, ETA countdown, Google Maps link |
| `/tasks/:id/proof` | **Cleaning Proof** | Before/after photo upload (CameraUpload), GPS watermark, comparison preview |
| `/waste` | **Waste Collection** | Category grid, weight input with quick buttons, truck tare, facility selector, digital weighbridge slip |
| `/history` | **Task History** | KPI summary, date filter tabs, before/after photo pairs per completed task |
| `/notifications` | **Notifications** | Filter tabs (All / Unread / Alert / Assignment / Reminder), task deeplinks |
| `/attendance` | **Attendance** | Active shift card, punch in/out, monthly metrics, attendance log table |
| `/profile` | **Profile** | Staff identity card, credentials, vehicle telemetry, staff switcher grid, cloud sync |

---

## 👷 Staff Members (Demo / Switcher Mode)

| Staff ID | Name | Role | Ward |
|---|---|---|---|
| STF-101 | Ravi Kumar | Senior Field Operator | Ward 12 – Koramangala |
| STF-102 | Priya Sharma | Field Technician | Ward 7 – HSR Layout |
| STF-103 | Mohammed Ali | Waste Collection Specialist | Ward 15 – Indiranagar |
| STF-104 | Lakshmi Devi | Junior Field Operator | Ward 3 – Whitefield |

Switch between staff using the **profile pill** in the top-right header dropdown.  
No login is required — this portal uses a demo switcher for multi-user testing.

---

## 🔌 Backend API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/staff` | List all staff members |
| GET | `/api/staff/{staff_id}` | Get single staff profile |
| GET | `/api/staff/{staff_id}/dashboard` | Metrics: assigned, pending, completed counts |
| GET | `/api/staff/{staff_id}/tasks` | Tasks for a specific staff member |
| GET | `/api/tasks` | All tasks (filterable by `status`, `priority`) |
| GET | `/api/tasks/{task_id}` | Single task detail |
| POST | `/api/tasks/{task_id}/start` | Accept & mark task In Progress |
| POST | `/api/tasks/{task_id}/proof` | Submit cleaning proof (before/after URLs) |
| POST | `/api/tasks/{task_id}/collect` | Log waste collection & auto-complete task |
| GET | `/api/staff/{staff_id}/attendance` | Attendance records |
| POST | `/api/staff/{staff_id}/attendance/punch` | Punch in / punch out |
| GET | `/api/staff/{staff_id}/notifications` | Notifications list |
| POST | `/api/notifications/{notification_id}/read` | Mark notification as read |
| POST | `/api/notifications/read-all` | Mark all notifications read |
| GET | `/api/collections` | Waste collection records |
| POST | `/api/upload` | Photo file upload (requires `python-multipart`) |

Full interactive docs: http://127.0.0.1:8002/docs

---

## 🗄️ Database Schema

**`backend/staff.db`** (SQLite) — 5 tables:

```
staff_members       — id, name, role, ward, team, vehicle, rating, avatar …
staff_tasks         — id, complaint_id, assigned_to, status, priority, type …
staff_attendance    — id, staff_id, date, shift, punch_in, punch_out …
staff_collections   — id, task_id, staff_id, waste_type, weight_kg, facility …
staff_notifications — id, staff_id, type, title, message, task_id, is_read …
```

The backend also reads from / writes back to:  
`../municipal/backend/municipal.db` → `municipal_complaints` table (status sync)

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, react-router-dom v7 |
| Styling | CSS custom properties, Plus Jakarta Sans, mobile-first |
| Backend | FastAPI, Uvicorn, SQLite (via `sqlite3`) |
| Env | Python `.venv` (system-site-packages) |
| State | React Context API + localStorage persistence |
| Data | Mock fallback + live backend sync on mount |

---

## 🎨 Design System

Shares the same design language as the Municipal admin portal:

| Token | Value |
|---|---|
| `--primary` | `#1b5e20` (deep forest green) |
| `--accent` | `#2e7d32` |
| `--primary-light` | `#f0fdf4` |
| Font | Plus Jakarta Sans (Google Fonts) |
| Radius | `12px` cards, `8px` inputs, `20px` pill badges |
| Layout | Sidebar (256px) + Header (64px) + Content + Bottom Nav (mobile) |

---

## 📂 Project Structure

```
staff/
├── .venv/                    # Python virtual env (system-site-packages)
├── backend/
│   ├── database.py           # SQLite schema & table creation
│   ├── seed.py               # Initial data seeder
│   ├── main.py               # FastAPI app — 21 routes
│   ├── staff.db              # SQLite database (created by seed.py)
│   └── uploads/              # Uploaded photo storage
├── src/
│   ├── App.jsx               # Router + StaffProvider wrapper
│   ├── main.jsx              # React entry point
│   ├── index.css             # Global CSS (green eco-gov theme)
│   ├── components/
│   │   ├── common/
│   │   │   ├── Icons.jsx         # Lucide-style SVG icons
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── PriorityBadge.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── CameraUpload.jsx  # Before/after photo component
│   │   └── layout/
│   │       ├── StaffLayout.jsx   # Sidebar + Header + Content + BottomNav
│   │       ├── StaffSidebar.jsx
│   │       ├── StaffHeader.jsx
│   │       └── StaffBottomNav.jsx
│   ├── context/
│   │   └── StaffContext.jsx      # App-wide state + API sync
│   ├── data/
│   │   └── mockStaffData.js      # Seed data for offline fallback
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── MyTasks.jsx
│   │   ├── TaskDetails.jsx
│   │   ├── GpsNavigation.jsx
│   │   ├── CleaningProof.jsx
│   │   ├── WasteCollection.jsx
│   │   ├── TaskHistory.jsx
│   │   ├── Notifications.jsx
│   │   ├── Attendance.jsx
│   │   └── Profile.jsx
│   └── services/
│       └── staffApi.js           # API client with timeout + fallback
├── index.html
├── vite.config.js                # Port 5175, /api proxy → 8002
├── package.json
├── requirements.txt
├── .env                          # VITE_API_BASE_URL=http://127.0.0.1:8002
├── .env.example
└── .gitignore
```

---

## 🔧 Troubleshooting

**Backend won't start:**
```bash
# Verify Python can import required packages:
.venv\Scripts\python.exe -c "import fastapi, uvicorn, pydantic; print('OK')"
```

**File upload returns "unavailable":**
```bash
# python-multipart is required for /api/upload
.venv\Scripts\pip.exe install python-multipart
```

**Frontend can't reach backend (CORS/404):**
- Make sure backend is running on port 8002: `npm run start:backend`
- Check `.env` has: `VITE_API_BASE_URL=http://127.0.0.1:8002`
- The frontend falls back to `mockStaffData.js` automatically if backend is unreachable

**Task sync to municipal portal not working:**
- Ensure `municipal/backend/municipal.db` exists (run `npm run seed:backend` in `municipal/`)
- The staff backend computes path: `../../municipal/backend/municipal.db` relative to `staff/backend/`

---

## 📜 License

Part of the EcoSort AI civic waste management platform. Internal / demo use.
