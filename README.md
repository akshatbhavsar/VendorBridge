# VendorBridge Backend

Python FastAPI backend for the Procurement & Vendor Management ERP.

## Stack

- FastAPI
- PostgreSQL
- SQLAlchemy 2
- JWT authentication
- Role-based route protection

## Setup

### Option A: Start PostgreSQL with Docker

From the project root, run:

```powershell
docker compose up -d postgres
```

If this says `dockerDesktopLinuxEngine` cannot be found, open Docker Desktop first and wait until it says Docker is running, then run the command again.

This starts PostgreSQL on:

```text
postgresql+psycopg://postgres:postgres@localhost:5432/vendorbridge
```

No manual `CREATE DATABASE` command is needed with Docker Compose. The database is created automatically.

### Option B: Use an Installed PostgreSQL Server

If PostgreSQL is installed locally, run SQL through `psql` or pgAdmin, not directly in PowerShell.

Example with `psql`:

```powershell
psql -U postgres -c "CREATE DATABASE vendorbridge;"
```

If `psql` is not recognized, PostgreSQL command-line tools are not on your PATH.

## Run Backend

Create and activate a virtual environment:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and update `DATABASE_URL` only if your PostgreSQL credentials differ.

Run the API:

```powershell
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

## Demo Login

All seeded users use password:

```text
vendorbridge
```

- `officer@vendorbridge.erp`
- `vendor@supplies.example`
- `manager@vendorbridge.erp`
- `admin@vendorbridge.erp`

## Main Endpoints

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `GET /api/v1/dashboard`
- `GET|POST /api/v1/vendors`
- `GET|POST /api/v1/rfqs`
- `GET|POST /api/v1/quotations`
- `GET /api/v1/rfqs/{rfq_id}/compare`
- `GET|POST /api/v1/approvals`
- `PATCH /api/v1/approvals/{approval_id}/decision`
- `GET /api/v1/purchase-orders`
- `GET /api/v1/invoices`
- `POST /api/v1/invoices/{invoice_id}/email`
- `POST /api/v1/invoices/{invoice_id}/print`
- `GET /api/v1/activity`

Swagger docs are available at `http://127.0.0.1:8000/docs`.
