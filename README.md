# Plant Darbar — Admin Panel & Backend

## Run locally

1. Install Node.js 18+
2. In project root:

```bash
npm install
npm start
```

Open `http://localhost:3000/admin`

## Default admin

- Username: `admin`
- Password: `admin123`

Override defaults via env vars (PowerShell):

```bash
$env:ADMIN_USER="youruser"; $env:ADMIN_PASS="yourstrongpass"; npm start
```

## API

- Auth: `POST /api/auth/login { username, password }` → `{ token }`
- Attach `Authorization: Bearer <token>` for writes
- Collections (public GET, protected POST/PUT/DELETE):
  - `/api/products`
  - `/api/services`
  - `/api/news`
  - `/api/arrivals`

## Data storage

- File-based JSON at `data/db.json`. Commit or back up as needed. For production, use a DB.

## Security

- Change default credentials immediately
- Run behind HTTPS
- Use a real database and proper session storage for production


