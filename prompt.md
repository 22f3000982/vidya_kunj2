# Prompt: Generate the Full Vidya Kunj Coaching Website (React + Flask)

You are a senior full-stack developer. Build a production-ready coaching institute website named **Vidya Kunj** using a **React + Vite frontend** and a **Flask backend (JSON APIs only)**.

## Core Goal
Create a modern, responsive, multi-page educational website with admin tools, matching this architecture and behavior:

- Frontend: React SPA with `react-router-dom`
- Backend: Flask REST API with CORS
- Data: SQLAlchemy-backed persistence (PostgreSQL via `DATABASE_URL`, fallback to SQLite)
- Assets: Frontend serves static images/docs from `public/assets`

---

## Required Tech Stack

### Frontend
- React (Vite)
- React Router (`react-router-dom`)
- Plain CSS (single `styles.css`, modern clean design)
- Service layer for API calls (e.g., `src/services/api.js`)

### Backend
- Flask
- Flask-CORS
- SQLAlchemy (Flask-SQLAlchemy)
- Endpoints returning JSON only (no server-side HTML rendering)

---

## Required Project Structure

Generate this structure:

```text
project/
├── app.py                      # compatibility entrypoint to backend app
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   ├── data/
│   │   ├── teachers.json       # optional local seed/fallback
│   │   └── gallery.json        # optional local seed/fallback
│   └── routes/
│       └── content.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── assets/
│   │       ├── images/
│   │       └── docs/
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles.css
│       ├── components/
│       │   ├── InfoCard.jsx
│       │   └── SectionHeader.jsx
│       ├── layouts/
│       │   └── MainLayout.jsx
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   ├── AboutPage.jsx
│       │   ├── CoursesPage.jsx
│       │   ├── TeachersPage.jsx
│       │   ├── ResultsPage.jsx
│       │   ├── FacilitiesPage.jsx
│       │   ├── GalleryPage.jsx
│       │   ├── FeedbackPage.jsx
│       │   ├── FaqPage.jsx
│       │   ├── ContactPage.jsx
│       │   ├── AdminTeachersPage.jsx
│       │   ├── AdminGalleryPage.jsx
│       │   └── NotFoundPage.jsx
│       └── services/
│           ├── api.js
│           └── usePageData.js
└── README.md
```

---

## Routing Requirements

### Frontend Routes
Implement these routes in `App.jsx`:

- `/` (Home)
- `/about`
- `/courses`
- `/teachers`
- `/results`
- `/facilities`
- `/gallery`
- `/feedback`
- `/faq`
- `/contact`
- `/admin/teachers`
- `/admin/gallery`
- `/home` redirects to `/`
- wildcard route to `NotFoundPage`

### Backend API Routes (JSON)
Implement:

- `GET /`
- `GET /about`
- `GET /courses`
- `GET /teachers`
- `PUT /admin/teachers` (password protected)
- `GET /results`
- `GET /facilities`
- `GET /gallery`
- `PUT /admin/gallery` (password protected)
- `POST /admin/gallery/upload` (password protected image upload)
- `GET /faq`
- `GET /contact`
- `POST /feedback`
- `GET /health`
- `GET /media/<id>/<filename>` for DB-backed uploaded images

All API responses must be JSON with proper status codes and validation errors.

---

## Data + Persistence Requirements

- Create SQLAlchemy models for:
  - `Teacher`
  - `GalleryImage`
  - `MediaAsset`
  - `Feedback`
- Use `DATABASE_URL` env var when available.
- If `DATABASE_URL` is absent, fallback to SQLite file DB (`backend/data/app.db`).
- Seed initial teacher/gallery data if DB is empty.
- Persist admin updates in DB.

---

## Security + Admin Requirements

- Protect admin write endpoints using `VIDYA_ADMIN_PASSWORD` env var.
- Default to `admin123` only for local development.
- Validate uploaded file extensions (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.bmp`, `.svg`).
- Sanitize file names using Werkzeug `secure_filename`.
- Return clear unauthorized/validation error responses.

---

## Frontend UX Requirements

Use a clean educational brand style with:

- Sticky header + responsive mobile navigation
- Hero section with background image + gradient overlay
- Cards, sections, and soft shadows
- Reusable components (`SectionHeader`, `InfoCard`)
- Active nav highlighting
- Footer with brand, quick links, contact details
- Fully responsive layouts

### Must-have Pages Behavior

- **Home**: hero, notice/admission text, features, toppers, testimonials
- **About**: director message, values, stats, timeline
- **Courses**: board batches + entrance programs
- **Teachers**: cards with photo/name/subject/qualification/bio
- **Results**: latest toppers + achievements
- **Facilities**: facility cards
- **Gallery**: image grid + optional cultural section
- **Feedback**: form posting to `POST /feedback`
- **FAQ**: expandable Q&A list
- **Contact**: phone/email/address/map link/docs links
- **Admin Teachers**: editable teacher list + save via API + admin password input
- **Admin Gallery**: reorder gallery (top/up/down/bottom), upload image, save order

---

## API Consumption Requirements

- Add `VITE_API_BASE_URL` support in frontend service layer.
- Default base URL to `http://127.0.0.1:5000` if env not set.
- Handle loading, error, and empty states on all data pages.

---

## CORS + Runtime Requirements

- Enable CORS in backend for:
  - `http://localhost:5173`
  - `http://127.0.0.1:5173`
  - optional overrides via env
- Backend and frontend should run independently.

---

## Output Requirements

Provide complete source code for all files plus setup instructions.
Include:

1. Backend install/run commands
2. Frontend install/run commands
3. Environment variables (`DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `VIDYA_ADMIN_PASSWORD`, `VITE_API_BASE_URL`)
4. Build command for frontend

---

## Quality Bar

- Clean, modular code
- Consistent naming
- No dead code
- Handle API failures gracefully
- Keep the UI professional and lightweight
- Ensure routes and endpoints exactly match requirements above
