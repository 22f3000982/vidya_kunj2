# Vidya Kunj — React + Flask API Refactor

This project is now split into a production-style architecture:

- Flask backend provides JSON APIs only (no `render_template`)
- React + Vite frontend is a SPA using `react-router-dom`
- Reusable layout/components with responsive, modern UI

## New Architecture

project/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── routes/
│       └── content.py
├── frontend/
│   ├── package.json
│   ├── public/assets/
│   │   ├── images/
│   │   └── docs/
│   └── src/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
└── app.py  (compat entrypoint to backend app)

## API Routes (JSON)

The backend keeps the original route paths and now returns JSON:

- `GET /`
- `GET /about`
- `GET /courses`
- `GET /teachers`
- `GET /results`
- `GET /facilities`
- `GET /gallery`
- `GET /faq`
- `GET /contact`
- `GET /health`

## CORS

CORS is enabled in `backend/app.py` for:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

## Frontend Pages

Each legacy HTML template has been converted into a React page component:

- `HomePage`
- `AboutPage`
- `ContactPage`
- `CoursesPage`
- `FacilitiesPage`
- `FaqPage`
- `GalleryPage`
- `ResultsPage`
- `TeachersPage`

## Installation & Run Commands

### 1) Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Backend runs at: `http://127.0.0.1:5000`

### 2) Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

### 3) Optional Frontend Env

If your API runs on a different host/port, create `frontend/.env`:

```bash
VITE_API_BASE_URL=http://127.0.0.1:5000
```

## Build Frontend

```bash
cd frontend
npm run build
```

## Notes

- Legacy `templates/` are no longer required by runtime.
- Static assets are migrated to `frontend/public/assets/`.
- Root `app.py` now points to the new backend API app for compatibility.

## Durable Persistence (Uploads + Feedback)

The backend now supports database-backed persistence for:

- Gallery image order
- Admin uploaded images (stored in DB, served via `/media/<id>/<filename>`)
- Contact/feedback submissions (`POST /feedback`)

For production durability across redeploys/platforms, set a managed DB URL:

```bash
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<db>
```

You can configure this now using backend env file:

1. Copy `backend/.env.example` to `backend/.env`
2. Fill `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `VIDYA_ADMIN_PASSWORD`
3. Restart backend

Set deployed frontend origin(s) for CORS:

```bash
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com,https://www.your-frontend-domain.com
```

If `DATABASE_URL` is not set, backend falls back to local SQLite (`backend/data/app.db`) for local development.

### Where data is stored now

- With `DATABASE_URL` (Postgres): data is stored in Postgres tables (`teachers`, `gallery_images`, `media_assets`, `feedback`) and visible in pgAdmin.
- Without `DATABASE_URL`: data is stored locally in SQLite file `backend/data/app.db`.

## Teachers Admin (No-Code Updates)

You can now edit teacher details from the frontend at:

- `http://localhost:5173/admin/teachers`

How it works:

- The page loads current teachers from backend API.
- Save uses password-protected endpoint: `PUT /admin/teachers`.
- Data is persisted in database (`teachers` table). JSON is kept only as local legacy seed/fallback.

## Gallery Admin

Gallery admin panel:

- `http://localhost:5173/admin/gallery`

Capabilities:

- Reorder images (move top/up/down/bottom)
- Upload image (stored in DB)
- Save ordered gallery list with admin password

Default admin password:

- `admin123`

Recommended: set your own password before running backend.

PowerShell example:

```bash
$env:VIDYA_ADMIN_PASSWORD="your-strong-password"
python app.py
```
