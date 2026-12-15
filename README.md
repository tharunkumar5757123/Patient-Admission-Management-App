# CareFlow — Patient Admission Management

A responsive full-stack patient admissions dashboard built with React + Vite, Django REST Framework, and MongoDB.

## Tech stack

- Frontend: React.js + Vite
- Backend: Python + Django REST Framework
- Database: MongoDB (persistent storage)

## Features

- Add, edit, view, search, filter and delete patients
- Mark a patient as discharged
- Confirm before deletion
- Responsive desktop, tablet and mobile layout
- Frontend and backend validation for all required fields

## Run locally

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection URI

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
python manage.py runserver
```

Set `MONGO_URI` in the environment to your MongoDB URI. The API runs at `http://localhost:8000/api`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. For production, set `VITE_API_URL` to your deployed API URL and run `npm run build`.

## API

- `GET /api/patients/` — list, with optional `search`, `ward`, `department`, `doctor`
- `POST /api/patients/` — create
- `GET /api/patients/<id>/` — detail
- `PATCH /api/patients/<id>/` — update
- `DELETE /api/patients/<id>/` — delete
- `POST /api/patients/<id>/discharge/` — discharge
- `GET /api/options/` — allowed select values

## Deployment

Deploy the Django backend to a Python host with a MongoDB connection and set `MONGO_URI`, `DJANGO_SECRET_KEY`, `ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS`. Deploy the Vite frontend to a static host and set `VITE_API_URL` to the deployed API base, such as `https://api.example.com/api`.

## Screenshots

Add screenshots of the deployed application here:

- `screenshots/dashboard.png`
- `screenshots/add-patient.png`
- `screenshots/mobile.png`

## Live link

https://patient-admission-management-app-six.vercel.app/
