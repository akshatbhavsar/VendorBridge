# VendorBridge

Procurement & Vendor Management ERP with a React frontend and Python/PostgreSQL backend.

## Frontend

```powershell
npm install
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

## Backend

Start PostgreSQL:

```powershell
docker compose up -d postgres
```

If Docker says `dockerDesktopLinuxEngine` cannot be found, open Docker Desktop first and wait until it is running.

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env`, then run:

```powershell
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API docs:

```text
http://127.0.0.1:8000/docs
```

Seeded password for demo users:

```text
vendorbridge
```
