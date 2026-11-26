# ♻️ EcoSort AI — 3-Layered Smart Waste Management & AI Segregation Platform

<p align="center">
  <img src="https://img.shields.io/badge/YOLOv11-Custom_Trained-00FFFF?style=for-the-badge&logo=yolo&logoColor=black" alt="YOLOv11" />
  <img src="https://img.shields.io/badge/PyTorch-MobileNetV3-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" alt="PyTorch" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React_19-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Leaflet-GIS_Mapping-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/TailwindCSS-v3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

---

## 📌 Executive Summary

**EcoSort AI** is an end-to-end smart municipal waste management ecosystem connecting **Citizens**, **Municipal Administrators**, and **Sanitation Field Workers** through real-time computer vision, telematics, and automated dispatch workflows.

Instead of generic classification or hardcoded heuristics, EcoSort AI features a **dual-stage custom-trained ML pipeline** (YOLOv11n + MobileNetV3-Large) that achieves genuine inference across **9 distinct municipal waste classes**, complete with contamination analysis, reverse-geocoded spatial mapping, SLA-driven task dispatch, and verified cleaning proof.

---

## 🌐 The 3-Layered Architecture

```
                                  ┌───────────────────────────┐
                                  │      EcoSort AI Backend    │
                                  │   (FastAPI + SQLite + ML) │
                                  │      http://localhost:8000│
                                  └─────────────┬─────────────┘
                                                │
         ┌──────────────────────────────────────┼──────────────────────────────────────┐
         ▼                                      ▼                                      ▼
┌──────────────────┐                  ┌──────────────────┐                  ┌──────────────────┐
│  Citizen Portal  │                  │ Municipal Portal │                  │   Staff Portal   │
│   (EcoSortAi)    │                  │   (municipal)    │                  │     (staff)      │
│  Port: 5173      │                  │  Port: 5174      │                  │  Port: 5175      │
├──────────────────┤                  ├──────────────────┤                  ├──────────────────┤
│• AI Camera Scan  │                  │• Live GIS Map    │                  │• Worker Shift    │
│• 9 Waste Classes │                  │• SLA Dispatch    │                  │• Task Navigation │
│• Geo-Complaints  │                  │• Fleet Telemetry │                  │• Photo Proof     │
│• ESG Metrics     │                  │• IoT Smart Bins  │                  │• GPS Validation  │
│• AI Chatbot      │                  │• ESG Audits/PDF  │                  │• Payouts Tracker │
└──────────────────┘                  └──────────────────┘                  └──────────────────┘
```

---

## 🚀 Key Modules & Capabilities

### 1. 📱 Citizen Portal (`/EcoSortAi` — Port 5173)
* **Real-Time AI Waste Scanner**: Scans objects via camera or photo upload. Returns material classification, recyclable status, decomposition timeframe, and disposal instructions.
* **Geotagged Garbage Reporting**: Citizens report roadside dumping or overflowing bins with live GPS coordinates, photo evidence, and automatic priority calculation.
* **Interactive GIS Map**: Plots nearby smart dustbins, recycling centers, composting facilities, and e-waste hubs using Leaflet and OpenStreetMap.
* **ESG Environmental Impact Tracker**: Quantifies personal contributions: CO₂ emissions avoided (kg), water saved (liters), and clean energy generated (kWh).
* **AI Sustainability Assistant**: Context-aware chatbot providing immediate guidance on segregation, hazardous material handling, and composting.

### 2. 🏛️ Municipal Admin Command Center (`/municipal` — Port 5174)
* **Live GIS Heatmap & Hotspots**: Visualizes active complaints, cluster density, ward boundaries, fleet vehicles, and IoT sensor nodes.
* **Automated Ticket Triage**: 4-tier SLA countdown watchdog (P1: 4 hrs, P2: 12 hrs, P3: 24 hrs, P4: 48 hrs) with supervisor auto-escalation.
* **Task Assignment Kanban**: Real-time dispatching board to assign field squads and compactor trucks to open complaints.
* **Smart Bin IoT Telemetry**: Live fill levels (<70% Normal, 70-84% High, ≥85% Critical Alert), battery levels, and internal temperature.
* **Fleet & Weighbridge Management**: Automated gross, tare, and net waste logging with disposal routing to Material Recovery Facilities (MRF).
* **Official Governance Reporting**: One-click CSV and printable PDF audit generation with municipal letterhead formatting.

### 3. 👷 Field Staff Portal (`/staff` — Port 5175)
* **Mobile-First Field UI**: Engineered specifically for frontline sanitary workers and truck drivers on handheld devices.
* **Daily Task Execution**: Prioritized task queue showing target location, distance, ward, priority, and citizen-uploaded photos.
* **Turn-by-Turn GPS Navigation**: Integrated route link to Google Maps / OpenStreetMap directly to the waste hotspot.
* **Proof of Cleaning Verification**: Mandatory camera submission of the cleared location with GPS metadata verification before resolving tickets.
* **Shift & Attendance Tracking**: One-tap punch-in/punch-out with live duty status tracking.

---

## 🧠 Custom AI & Computer Vision Pipeline

Unlike standard implementations using generic COCO weights, EcoSort AI uses a **hybrid multi-stage deep learning pipeline**:

| Stage | Model Architecture | Weights File | Primary Responsibility |
|:---:|:---:|:---:|:---|
| **Stage 1** | **YOLOv11n** (Fine-tuned) | `backend/models/object_detection/best.pt` (~5.2 MB) | Real-time object localization, bounding box detection across 9 waste classes |
| **Stage 2** | **MobileNetV3-Large** | `backend/models/material_classifier/best_material.pt` (~16.3 MB) | Deep material texture & visual feature refinement on cropped detections |
| **Stage 3** | **Ensemble Fusion + TTA** | Multi-Crop Test-Time Augmentation | Score calibration, contamination risk estimation, and fallback classification |

### 🎯 9 Supported Waste Classes
1. `plastic` (Bottles, containers, polymers)
2. `glass` (Bottles, jars, glassware)
3. `metal` (Aluminium cans, tins, scrap)
4. `paper_cardboard` (Boxes, paper waste, cartons)
5. `food_container` (Takeout boxes, disposable packaging)
6. `battery` (Alkaline, lead-acid, lithium-ion)
7. `electronics` (E-waste, circuit boards, appliances)
8. `organic_waste` (Biodegradable scraps, wet waste)
9. `hazardous_waste` (Chemicals, bio-medical, paint)

> **Dataset Lineage**: Unified dataset synthesized and balanced from 5 benchmark corpora: **TACO (Litter in the Wild)**, **TrashNet**, **Keremberke Garbage Dataset**, **Oma's Team Waste**, and **GIZ E-Waste**.

---

## 🛠️ Technology Stack

| Domain | Technologies |
|:---|:---|
| **Frontends** | React 19, Vite, Tailwind CSS, Lucide Icons, Leaflet GIS, React Router DOM v7 |
| **Backend API** | FastAPI, Python 3.11+, Pydantic v2, Uvicorn, SQLite3 |
| **Computer Vision** | PyTorch, Ultralytics YOLOv11, Torchvision, OpenCV, PIL |
| **Telematics / GIS** | OpenStreetMap, Leaflet Heatmap Layer, GeoJSON, Haversine spatial indexing |

---

## ⚡ Quick Start Guide

### 1. Prerequisites
* **Node.js** ≥ 18
* **Python** ≥ 3.10
* **Git**

### 2. Clone the Repository
```bash
git clone https://github.com/17agl/Ecosort-Three_Layered.git
cd Ecosort-Three_Layered
```

### 3. Launch All Services (One-Click)
On Windows, run the included batch script:
```bash
start_all.bat
```
This automatically boots:
* **Backend API**: `http://localhost:8000` (FastAPI)
* **Citizen Portal**: `http://localhost:5173`
* **Municipal Portal**: `http://localhost:5174`
* **Staff Portal**: `http://localhost:5175`

---

### 4. Manual Setup (Alternative)

<details>
<summary><b>Click to expand step-by-step setup</b></summary>

#### Backend
```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate

pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

#### Citizen Portal
```bash
cd EcoSortAi
npm install
npm run dev
```

#### Municipal Portal
```bash
cd municipal
npm install
npm run dev -- --port 5174
```

#### Staff Portal
```bash
cd staff
npm install
npm run dev -- --port 5175
```
</details>

---

## 🔑 Demo & Evaluation Credentials

For testing and hackathon evaluation:

| Portal | Role / Account | Username / Email | Password |
|:---|:---|:---|:---|
| **Municipal Portal** | Municipal Commissioner / Dispatcher | `admin@municipal.gov` | `admin123` |
| **Staff Portal** | Field Sanitation Worker | `GNN-SWM-0001` *(to 0030)* | `staff123` |
| **Citizen Portal** | Registered Citizen | *Self-register or use demo login* | *Any valid string* |

---

## 📖 API Documentation

Once the backend is running, explore interactive endpoints via:
* **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
* **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

### Key Endpoints:
* `POST /predict` — Dual-stage AI waste classification & confidence scoring
* `GET /complaints` & `POST /complaints` — Citizen complaint intake & geocoding
* `POST /complaints/{id}/assign` — Field staff ticket assignment
* `POST /staff/attendance` — Frontline worker check-in & GPS logging
* `POST /staff/proof` — Before/after cleanup proof upload & verification
* `GET /gis/hotspots` — Real-time spatial clustering of high-density garbage areas

---

## 📂 Repository Directory Layout

```
EcoSortAI/
├── EcoSortAi/                 # Citizen Portal (React 19 + Vite)
│   ├── src/components/        # Camera scanner, interactive map, rewards
│   └── src/pages/             # Scan, Reports, Leaderboard, Chatbot
├── municipal/                 # Municipal Admin Command Center (React 19)
│   ├── src/components/        # Charts, Leaflet maps, Kanban dispatch
│   └── src/pages/             # Complaints, Staff, Fleet, Smart Bins, Reports
├── staff/                     # Field Staff Operations Portal (Mobile-First)
│   ├── src/pages/             # Tasks queue, Attendance, GPS Navigation, Proof
│   └── src/services/          # Staff API client & GPS tracker
├── backend/                   # Unified FastAPI Backend
│   ├── ai/
│   │   ├── object_detection/  # Custom YOLOv11 prediction & training pipelines
│   │   ├── classification/    # MobileNetV3 material inference & predictor
│   │   └── preprocessing/     # Dataset unification & split balancing
│   ├── models/                # Trained production model weights (< 25MB)
│   ├── main.py                # Core REST APIs, auth, GIS & routing
│   └── database.py            # SQLite schema, mock seeds, and CRUD
├── .gitignore                 # Excludes raw datasets, temp crops, venv, node_modules
├── start_all.bat              # One-click startup script for all 4 services
└── README.md                  # Project documentation
```

---

## 👥 Authors & Acknowledgments

* **Project**: EcoSort AI (Smart Waste Segregation & Municipal Operations System)
* **Datasets**: TACO, TrashNet, Keremberke Garbage, Oma's Team, GIZ E-Waste
* **License**: MIT License
