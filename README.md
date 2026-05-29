# SAHAY

AI-powered longitudinal developmental monitoring for toddlers (12–36 months). Parents log weekly behavioral milestones, upload play videos for computer vision analysis, chat with a supportive AI consultant (Google Gemini), and download PDF reports for their pediatrician.

> **Not a diagnostic tool.** SAHAY supports observation and parent–pediatrician communication only.

## Features

- Weekly parent assessments (4 behavioral domains, 1–5 scale)
- Play video analysis (OpenCV face/gaze metrics)
- Longitudinal trajectory charts and z-score alerts
- AI chat with child context (Gemini 2.5 Flash)
- Deterministic clinical-style reports + client-side PDF export
- Demo dataset: three children × 12 weeks (stable, regression, fluctuating)

## Tech stack

| Layer | Stack |
|--------|--------|
| Backend | Python 3.10+, FastAPI, SQLAlchemy, SQLite, JWT, OpenCV, httpx (Gemini REST) |
| Frontend | React 19, Vite, Tailwind CSS v4, Recharts, Axios, jsPDF |

## Project structure

```
sahay/
├── backend/
│   ├── app/              # API: main, models, auth, routes, vision, agent, seed
│   ├── demo_setup.py     # Reset DB + seed demo data
│   ├── requirements.txt
│   └── .env.example      # Copy to .env (not committed)
├── frontend/
│   ├── src/pages/        # Landing, Auth, Dashboard, LogWeek, Chat, Analytics
│   └── package.json
└── README.md
```

## Prerequisites

- Python 3.10 or 3.11 recommended (3.12+ usually works)
- Node.js 18+
- Optional: webcam only if using `record_demo_video.py`

## Setup

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env    # Windows
# cp .env.example .env    # macOS / Linux
```

Edit `backend/.env`:

- `GEMINI_API_KEY` — from [Google AI Studio](https://aistudio.google.com/apikey) (required for live AI chat; optional for other features)
- `SECRET_KEY` — random string for JWT signing

Seed the demo database:

```bash
python demo_setup.py
```

Start the API:

```bash
uvicorn app.main:app --reload
```

API: http://localhost:8000 — health check: http://localhost:8000/api/health

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

Production build:

```bash
npm run build
```

### Demo login

After running `demo_setup.py`:

| Email | Password |
|--------|----------|
| `demo@sahay.com` | `demo123` |

Demo children: **Ayaan** (stable), **Meera** (regression), **Kabir** (fluctuating).

## Environment variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google AI Studio API key for `/api/chat` |
| `SECRET_KEY` | JWT signing secret |

Never commit `.env` or `sahay.db` — they are listed in `.gitignore`.

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register parent |
| POST | `/api/auth/login` | Login → JWT |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/children` | List / create children |
| GET | `/api/children/{id}/trajectory` | Metrics + alerts |
| POST | `/api/children/{id}/weekly-entry` | Log weekly scores |
| POST | `/api/children/{id}/upload-video` | CV analysis |
| POST | `/api/chat` | AI message |
| GET | `/api/chat/{child_id}/history` | Chat history |
| POST | `/api/children/{id}/weeks/{week}/generate-report` | Local report template |

## Push to GitHub

From the `sahay` folder (this README’s directory):

```bash
git init
git add .
git commit -m "Initial commit: SAHAY full-stack app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sahay.git
git push -u origin main
```

Create the empty repository on GitHub first (no README if you already have one locally).

## License

Add a license file if you plan to open-source (e.g. MIT). SAHAY is intended for educational and parent-support use; clinical use requires professional oversight.
