# ⚡ TaskFlow — Production-Ready Task Management Platform

A full-stack task management application built with React, Node.js, PostgreSQL, and Socket.IO featuring real-time synchronization, JWT authentication, role-based access control, and Docker support.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Nginx (Port 80)                      │
│           Reverse Proxy + WebSocket + Rate Limiting         │
└───────────┬──────────────────────┬──────────────────────────┘
            │                      │
    ┌───────▼───────┐      ┌───────▼───────┐
    │   Frontend    │      │    Backend    │
    │  React + TS   │      │ Express + TS  │
    │  Port 3000    │◄────►│   Port 5000   │
    │  Tailwind CSS │      │  Socket.IO    │
    └───────────────┘      └───────┬───────┘
                                   │
                           ┌───────▼───────┐
                           │  PostgreSQL   │
                           │   Port 5432   │
                           │  Prisma ORM   │
                           └───────────────┘
```

---

## 📁 Folder Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── controllers/       # HTTP request handlers
│   │   ├── middleware/        # Auth, validation, rate limiting, error handling
│   │   ├── prisma/            # Schema, client singleton, seed script
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic layer
│   │   ├── socket/            # Socket.IO server setup
│   │   ├── types/             # TypeScript type extensions
│   │   ├── utils/             # Logger, JWT, AppError, response helpers
│   │   ├── validators/        # Zod schemas
│   │   ├── app.ts             # Express app factory
│   │   └── index.ts           # Server entry point
│   ├── tests/
│   │   ├── integration/       # Supertest API tests
│   │   └── unit/              # Unit tests
│   ├── Dockerfile
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          # ProtectedRoute
│   │   │   ├── layout/        # Sidebar, AppLayout
│   │   │   ├── tasks/         # TaskCard, TaskForm, TaskFiltersBar, etc.
│   │   │   └── ui/            # Button, Input, Modal, Badge, Skeleton, etc.
│   │   ├── hooks/             # useTasks (TanStack Query), useRealtimeSync
│   │   ├── pages/             # LoginPage, RegisterPage, DashboardPage, etc.
│   │   ├── services/          # api.ts (Axios), auth.service.ts, task.service.ts, socket.service.ts
│   │   ├── store/             # AuthContext (React Context)
│   │   ├── types/             # Shared TypeScript types
│   │   ├── utils/             # cn(), formatDueDate, PRIORITY_CONFIG, STATUS_CONFIG
│   │   ├── App.tsx            # Router setup
│   │   └── main.tsx           # Entry point
│   ├── Dockerfile
│   ├── nginx.conf             # SPA serving config
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── docker/
│   └── nginx.conf             # Reverse proxy config
├── docs/
│   └── migration.sql          # Initial DB schema SQL
├── docker-compose.yml         # Production stack
├── docker-compose.dev.yml     # Dev DB only
└── README.md
```

---

## 🗄️ Database Schema

| Table           | Key Fields                                                             |
|----------------|------------------------------------------------------------------------|
| `users`        | id, email, username, password_hash, role (ADMIN/USER), is_active       |
| `tasks`        | id, title, description, status, priority, due_date, tags[], owner_id   |
| `refresh_tokens` | id, token, user_id, expires_at                                       |

---

## 📡 API Reference

### Auth
| Method | Endpoint              | Auth | Description              |
|--------|-----------------------|------|--------------------------|
| POST   | /api/auth/register    | ✗    | Register new user        |
| POST   | /api/auth/login       | ✗    | Login, get tokens        |
| POST   | /api/auth/refresh     | ✗    | Refresh access token     |
| POST   | /api/auth/logout      | ✗    | Invalidate refresh token |
| GET    | /api/auth/me          | ✓    | Get current user profile |

### Tasks
| Method | Endpoint              | Auth | Description                        |
|--------|-----------------------|------|------------------------------------|
| GET    | /api/tasks            | ✓    | List tasks (filter/sort/paginate)  |
| GET    | /api/tasks/stats      | ✓    | Task statistics                    |
| GET    | /api/tasks/:id        | ✓    | Get single task                    |
| POST   | /api/tasks            | ✓    | Create task                        |
| PATCH  | /api/tasks/:id        | ✓    | Update task                        |
| DELETE | /api/tasks/:id        | ✓    | Delete task                        |

### Admin (ADMIN role only)
| Method | Endpoint                      | Description           |
|--------|-------------------------------|-----------------------|
| GET    | /api/admin/users              | List all users        |
| PATCH  | /api/admin/users/:id/toggle   | Activate/deactivate   |
| GET    | /api/admin/stats              | System-wide stats     |

### Query Parameters for `GET /api/tasks`
| Param     | Type    | Description                            |
|-----------|---------|----------------------------------------|
| page      | number  | Page number (default: 1)               |
| limit     | number  | Items per page (max: 100, default: 20) |
| search    | string  | Full-text search on title/description  |
| status    | string  | Filter: TODO / IN_PROGRESS / DONE      |
| priority  | string  | Filter: LOW / MEDIUM / HIGH / URGENT   |
| sortBy    | string  | Field to sort by                       |
| sortOrder | string  | asc / desc                             |
| tags      | string  | Comma-separated tag filter             |

---

## 🔌 Real-Time Events (Socket.IO)

| Event                | Payload                       | Description              |
|----------------------|-------------------------------|--------------------------|
| `task:created`       | `{ task, userId }`            | New task created         |
| `task:updated`       | `{ task, userId }`            | Task fields updated      |
| `task:statusChanged` | `{ task, userId }`            | Task status changed      |
| `task:deleted`       | `{ taskId, userId }`          | Task deleted             |
| `user:joined`        | `{ userId, username }`        | User connected           |
| `user:left`          | `{ userId }`                  | User disconnected        |

Socket authentication: pass JWT access token in `socket.auth.token`.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (or Docker)
- npm 10+

### 1. Clone & Install

```bash
git clone <repo-url>
cd taskflow
npm install
```

### 2. Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# Frontend
cp frontend/.env.example frontend/.env
```

### 3. Start Database (via Docker)

```bash
docker compose -f docker-compose.dev.yml up -d
```

### 4. Setup Database

```bash
cd backend

# Generate Prisma client
npx prisma generate --schema=src/prisma/schema.prisma

# Run migrations
DATABASE_URL="postgresql://taskflow_user:taskflow_pass@localhost:5432/taskflow_db" \
  npx prisma migrate dev --name init --schema=src/prisma/schema.prisma

# Seed demo data
npx ts-node src/prisma/seed.ts
```

### 5. Run Development Servers

```bash
# From root — starts both backend and frontend
npm run dev
```

Or separately:
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open http://localhost:3000

**Demo Accounts:**
- Admin: `admin@taskflow.com` / `Admin@123`
- User: `user@taskflow.com` / `User@123`

---

## 🐳 Docker Deployment

### Build & Start Full Stack

```bash
# Set required secrets
export JWT_SECRET="your-super-secret-min-32-chars-here"
export JWT_REFRESH_SECRET="your-refresh-secret-min-32-chars"
export FRONTEND_URL="http://your-domain.com"

# Build and start
docker compose up -d --build

# Run migrations inside container
docker exec taskflow_backend npx prisma migrate deploy --schema=src/prisma/schema.prisma

# Seed (optional)
docker exec taskflow_backend npx ts-node src/prisma/seed.ts
```

Access at http://localhost (via Nginx reverse proxy on port 80).

### Useful Commands

```bash
docker compose logs -f backend       # Backend logs
docker compose logs -f frontend      # Frontend logs
docker compose ps                    # Container status
docker compose down                  # Stop all
docker compose down -v               # Stop + wipe volumes
```

---

## 🧪 Running Tests

```bash
cd backend

# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

---

## 🔒 Security Features

- **JWT + Refresh Token rotation** — short-lived access tokens (15m), long-lived refresh tokens (7d) stored in DB and rotated on use
- **Password hashing** — bcrypt with 12 salt rounds
- **Rate limiting** — 100 req/15min general, 10 req/15min on auth endpoints
- **Helmet** — sets secure HTTP headers (CSP, HSTS, X-Frame-Options, etc.)
- **CORS** — restricted to configured frontend origin
- **Input validation** — Zod schemas on all endpoints
- **Role-based access control** — ADMIN vs USER at both API and UI level
- **Ownership checks** — users can only modify their own tasks
- **Request size limiting** — 10kb body limit
- **SQL injection prevention** — Prisma ORM with parameterized queries

---

## 🌍 Production Deployment (Cloud)

### Environment Variables (set in your cloud platform)

```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...
JWT_SECRET=<generate with: openssl rand -base64 32>
JWT_REFRESH_SECRET=<generate with: openssl rand -base64 32>
FRONTEND_URL=https://your-domain.com
```

### Recommended Stack
- **App hosting**: Railway, Render, Fly.io, or AWS ECS
- **Database**: Supabase, Railway Postgres, or AWS RDS
- **Frontend CDN**: Vercel, Netlify, or Cloudflare Pages

### Generate Secure Secrets

```bash
# Generate JWT secrets
openssl rand -base64 32   # JWT_SECRET
openssl rand -base64 32   # JWT_REFRESH_SECRET
```

---

## 🛠️ Tech Stack

| Layer          | Technology                            |
|----------------|---------------------------------------|
| Frontend       | React 18, TypeScript, Vite            |
| Styling        | Tailwind CSS, custom design tokens    |
| State          | TanStack Query v5, React Context      |
| Forms          | React Hook Form + Zod                 |
| HTTP Client    | Axios (with interceptor token refresh)|
| Real-time      | Socket.IO client                      |
| Backend        | Node.js, Express, TypeScript          |
| Database       | PostgreSQL 16, Prisma ORM             |
| Auth           | JWT (access + refresh), bcrypt        |
| Validation     | Zod                                   |
| Real-time      | Socket.IO                             |
| Logging        | Winston                               |
| Testing        | Jest, Supertest, ts-jest              |
| Container      | Docker, Docker Compose, Nginx         |

---

## 📄 License

MIT © TaskFlow
