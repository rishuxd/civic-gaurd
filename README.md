# CivicGuard — Crowdsourced Infrastructure Reporting Platform

A full-stack civic tech platform that bridges the gap between citizens and municipal authorities for transparent infrastructure issue reporting and resolution. Built for Bengaluru, scalable to any city.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (CDN + Babel), Tailwind CSS, Leaflet.js, Chart.js |
| Backend | Node.js, Express, Prisma ORM |
| Database | PostgreSQL 16 |
| Object Storage | MinIO (S3-compatible, self-hosted) |
| Auth | JWT + bcrypt |
| Runtime | Podman + podman-compose |

---

## Project Structure

```
proj-shiks/
  podman-compose.yml          Orchestrates all services
  civicguard-backend/
    src/
      index.js                Express entry point
      middleware/
        auth.js               JWT verify middleware
      routes/
        auth.js               Register, login, /me
        issues.js             Issues CRUD, upvote, comments
        upload.js             File upload → MinIO
        stats.js              Aggregate stats + monthly trends
    prisma/
      schema.prisma           DB schema (User, Issue, IssueEvent, Upvote)
      migrations/             SQL migrations
    Dockerfile
    .env
  civicguard-frontend/
    index.html                App entry point
    js/
      api.js                  All fetch calls + JWT injection
      utils.js                AppState (global state, wired to API)
      mockData.js             Static category/department definitions
      components.js           Shared React components
      App.js                  Client-side router
      pages/
        LandingPage.js
        AuthPage.js
        CitizenDashboard.js
        ReportIssuePage.js
        PublicFeedPage.js
        IssueDetailPage.js
        UserProfilePage.js
        AuthorityDashboard.js
        AuthorityIssueManagement.js
```

---

## Running Locally

**Prerequisites:** Podman and podman-compose installed.

```bash
# Clone / enter the project
cd proj-shiks

# Start all services (Postgres + MinIO + API + Frontend)
podman-compose up --build
```

App is available at **http://localhost:4000**

MinIO console at **http://localhost:9001** (user: `minioadmin`, pass: `minioadmin`)

---

## Services

| Service | Port | Description |
|---|---|---|
| `api` | 4000 | Express backend + serves frontend static files |
| `db` | 5432 | PostgreSQL 16 |
| `minio` | 9000 / 9001 | Object storage API / Admin console |

The API container automatically runs Prisma migrations on startup before starting the server.

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account, returns JWT |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | Bearer | Current user |

### Issues
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/issues` | Optional | List issues (filter: status, category, priority, sort, search) |
| POST | `/api/issues` | Citizen | Create issue |
| GET | `/api/issues/:id` | Optional | Single issue with status history + comments |
| PATCH | `/api/issues/:id/status` | Authority | Update status, add to audit trail |
| POST | `/api/issues/:id/upvote` | Citizen | Toggle upvote |
| GET | `/api/issues/:id/comments` | — | List comments |
| POST | `/api/issues/:id/comments` | Bearer | Add comment |

### Other
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/upload` | Bearer | Upload image → MinIO, returns URL |
| GET | `/api/stats` | — | Aggregate stats + monthly + category breakdown |

---

## Database Schema

```
User          id, name, email, password, phone, role (CITIZEN|AUTHORITY),
              avatar, location, department, createdAt

Issue         id, title, description, category, status (PENDING|INPROGRESS|RESOLVED),
              priority (LOW|MEDIUM|HIGH), lat, lng, address, imageUrls[],
              upvoteCount, assignedTo, remarks, createdAt, updatedAt, reportedById

IssueEvent    id, type (STATUS_CHANGE|COMMENT), remark, newStatus, actor,
              createdAt, issueId, userId

Upvote        userId + issueId (composite PK — prevents double-voting)
```

---

## Pages & Navigation

| Page | Route | Role | Description |
|---|---|---|---|
| Landing | `landing` | Public | Hero, stats, features, categories, CTA |
| Login | `login` | Public | Sign in with role selection |
| Register | `register` | Public | Create account |
| Citizen Dashboard | `citizen-dashboard` | Citizen | My stats, city overview chart, trending issues |
| Report Issue | `report-issue` | Citizen | 4-step wizard: details → map → photos → review |
| Public Feed | `public-feed` | Public | Grid / List / Map view with filters |
| Issue Detail | `issue-detail` | Public | Full details, timeline, upvote, comments, map |
| User Profile | `user-profile` | Citizen | My reports, badges, activity, settings |
| Authority Dashboard | `auth-dashboard` | Authority | KPIs, trend chart, category chart, priority queue |
| Issue Management | `authority-issues` | Authority | Table view, status update modal |

---

## Environment Variables

`civicguard-backend/.env`:

```env
DATABASE_URL="postgresql://civicguard:civicguard@db:5432/civicguard"
JWT_SECRET="changeme_use_a_long_random_string_in_production"
PORT=4000

MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=civicguard

# Set this to your public server IP/domain in production
# MINIO_PUBLIC_URL=http://your-server:9000
```

---

## Issue Categories

`pothole` · `waterlogging` · `streetlight` · `garbage` · `sewage` · `footpath` · `tree` · `signboard`

## Departments

Roads & Infrastructure · BESCOM (Electricity) · BWSSB (Water & Sewage) · BBMP Solid Waste Management · BBMP Tree Division · Traffic Police · BBMP Roads Division · Fire & Emergency Services

---

## Future Enhancements

- Real-time status push notifications (WebSocket)
- YOLO AI image verification for submitted photos
- Advanced heatmap analytics
- Multilingual support (Kannada, Hindi, Tamil)
- PWA for offline support
- Mobile app (React Native)
- Smart city portal integration

---

*Built for a better Bengaluru*
