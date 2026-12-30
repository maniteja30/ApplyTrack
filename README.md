# ApplyTrack

[Open ApplyTrack](https://applytrack-frontend-psi.vercel.app/) · [v2.0.0 source](https://github.com/maniteja30/ApplyTrack/tree/v2.0.0) · [Screenshots](#screenshots) · [Local setup](#local-setup) · [Tests](#tests)

ApplyTrack helps job seekers track applications from submission to offer or rejection. Save the job link and notes, record an interview date, and see the next three events on the dashboard. The full schedule and analytics update from the same application records.

![Dashboard showing application counts, upcoming events and recent applications](docs/screenshots/dashboard.webp)

## Using ApplyTrack

| Page | What you can do |
| --- | --- |
| Dashboard | Review status counts, upcoming events and the five most recent applications. |
| My Applications | Add, edit, search, filter and sort applications. Filters are reflected in the URL. |
| Upcoming Deadlines | Filter active applications by event type and date range. An interview and a deadline can appear separately for the same role. |
| Analytics | Explore application activity and current status by applied date, with an interactive chart and a table view. |
| My Profile | Edit your name, change your password or permanently delete your account and its applications. |

**Reading the analytics.** Select all time or the last 7, 30 or 90 days. The range selects applications by the date you applied. The status breakdown shows where those applications stand today. For example, the dashboard above shows 2 offers from 12 applications, an offer rate of 16.7%. Applications without a valid applied date count towards all-time totals and status metrics only.

## Screenshots

Select a preview to open the full image.

| My Applications | Upcoming Deadlines |
| --- | --- |
| [![Application table with search, filters and sorting](docs/screenshots/applications.webp)](docs/screenshots/applications.webp) | [![Interviews and application deadlines grouped by date](docs/screenshots/deadlines.webp)](docs/screenshots/deadlines.webp) |
| **Analytics** | **My Profile** |
| [![Application activity chart and status breakdown](docs/screenshots/analytics.webp)](docs/screenshots/analytics.webp) | [![Personal information and account security controls](docs/screenshots/profile.webp)](docs/screenshots/profile.webp) |

<details>
<summary>Dashboard on mobile</summary>

<a href="docs/screenshots/mobile-dashboard.webp"><img src="docs/screenshots/mobile-dashboard.webp" alt="Dashboard with a two-column overview on a phone" width="300"></a>

</details>

## Architecture

```mermaid
flowchart LR
    V[Vercel] -->|Serves React app| B[Browser]
    B -->|HTTPS JSON requests| R[Express API on Render]
    R -->|SQL over TLS| D[(TiDB Cloud)]
```

- **Frontend** — React, React Router, Vite, Tailwind CSS and Lucide React.
- **Backend** — Node.js, Express, mysql2, bcrypt, JSON Web Tokens and express-rate-limit.
- **Storage** — MariaDB for local development and TiDB Cloud in production.

The browser calls the API directly. Protected requests carry a bearer token. The backend checks the token's version against `users.token_version` on each protected request. Changing a password increments the stored version, so existing sessions are rejected on their next request.

## Database schema

One user can track multiple applications. Each application belongs to one user. Deleting an account removes its applications through `ON DELETE CASCADE`.

```mermaid
erDiagram
    users ||--o{ applications : tracks
    users {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        int token_version
        timestamp created_at
    }
    applications {
        int id PK
        int user_id FK
        varchar company_name
        varchar role
        varchar application_link
        enum status
        date applied_date
        date deadline
        date interview_date
        text notes
        timestamp created_at
        timestamp updated_at
    }
```

The [SQL schema](database/schema.sql) defines two indexes for application lookups. `idx_user_id` covers the owner, and `idx_user_status` covers the owner and status together.

## Local setup

Use Git, Node.js with npm, and a local MariaDB server with the `mariadb` command-line client. The v2.0.0 checks ran on Node.js 26.14.0 and npm 11.21.3.

### 1. Install dependencies

```bash
git clone https://github.com/maniteja30/ApplyTrack.git
cd ApplyTrack
(cd backend && npm ci)
(cd frontend && npm ci)
```

### 2. Initialise an empty local database

The [schema](database/schema.sql) selects `applytrack_db`. Create that database first. Replace `root` with a local database administrator if needed.

```bash
mariadb -u root -p -e "CREATE DATABASE applytrack_db CHARACTER SET utf8mb4;"
mariadb -u root -p applytrack_db < database/schema.sql
```

If the database already exists, check its schema before making changes. The fresh schema includes `token_version`. See [Upgrading an existing database](#upgrading-an-existing-database) for older installations.

### 3. Configure local settings

For a fresh checkout, copy the [backend template](backend/.env.example) from the repository root. Skip this command if you already have a working `backend/.env`.

```bash
cp -n backend/.env.example backend/.env
```

In `backend/.env`, fill in `DB_USER` and `DB_PASSWORD` for a local MariaDB user with access to both tables. Adjust the host and port if needed.

Generate a fresh signing secret locally and copy the result into `JWT_SECRET`.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep secrets out of Git. The frontend defaults to `http://localhost:3000/api`. To override the default, use the [frontend template](frontend/.env.example) as a guide for `frontend/.env`. Set `VITE_API_URL` including the `/api` suffix. This value is visible in the browser.

### 4. Start both services

Run each command from the repository root in a separate terminal.

```bash
(cd backend && npm run dev)
```

```bash
(cd frontend && npm run dev)
```

Open [localhost:5173](http://localhost:5173) and register a local test account. If Vite uses another port, set `FRONTEND_URL` in `backend/.env` to the exact frontend origin and restart the backend.

## Tests

Run from the repository root. The v2.0.0 suite contains 32 backend tests and 20 frontend tests.

```bash
(cd backend && node --test test/*.test.js)
(cd frontend && node --test test/*.test.js && npm run lint && npm run build)
```

Backend tests cover input validation, environment checks, API errors, rate limits, password changes and account deletion. Frontend tests cover scheduling, analytics and API response handling.

## API overview

All routes use the `/api` prefix. Protected routes require an `Authorization: Bearer <token>` header.

| Access | Method and path |
| --- | --- |
| Public health checks | `GET /health`, `GET /health/db` |
| Public account access | `POST /auth/register`, `POST /auth/login` |
| Profile | `GET /auth/me`, `PATCH /auth/me` |
| Account security | `PATCH /auth/password`, `DELETE /auth/account` |
| Applications | `GET /applications`, `POST /applications`, `GET /applications/stats` |
| Individual application | `PUT /applications/:id`, `DELETE /applications/:id` |

Login allows 10 failed attempts per 15 minutes per client IP. Registration allows 5 attempts per hour per IP. Password changes and account deletion share a limit of 5 requests per 15 minutes per authenticated user. Counters are held in process memory and reset when the process restarts.

## Upgrading an existing database

Before deploying v2, verify that the database connection matches the backend's configured host, port and database name. Run these checks against that database.

```sql
SELECT DATABASE();
SHOW COLUMNS FROM users LIKE 'token_version';
```

If the column is missing, back up the database and apply [migration 001](database/migrations/001_add_token_version.sql) once. Verify that the column is an unsigned integer with `NOT NULL DEFAULT 0`. Skip the migration if it already exists with that definition.

The database health endpoint runs `SELECT 1`. It can succeed even if the schema is outdated. After deploying, sign in with a test account and confirm that the dashboard loads profile details, statistics and applications.

## Production configuration

| Service | Settings |
| --- | --- |
| Vercel | Use `frontend` as the project root. Set `VITE_API_URL` to the public HTTPS API base ending in `/api` before building. Run `npm run build` and serve `dist`. |
| Render | Use `backend` as the service root. Install dependencies with `npm ci` and start with `npm start`. Set `NODE_ENV=production` and `FRONTEND_URL` to the HTTPS frontend origin without a path. |
| Database | Configure the production `DB_*` connection values. Set `DB_CA_PATH` to the mounted CA certificate, for example `/etc/secrets/ca.pem`. |
| Sessions and proxy | Use a separate production `JWT_SECRET` of at least 32 UTF-8 bytes. Set `TRUST_PROXY_HOPS` only after verifying the trusted proxy path. Confirm that different client networks receive independent rate limits. |
