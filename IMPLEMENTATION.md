# Technical Implementation Plan
# Apex Academy Pro — Sports Academy Management System

**Project Type:** Vibe Coding Challenge 2.0  
**Version:** 1.0 (MVP)  
**Target Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, MongoDB Atlas, Mongoose, Vercel  

---

## Current Project Inspection Summary

Before planning, the workspace (`c:\Users\Mr.Computer\Desktop\vibe coding`) was inspected:
- **`prd.md`**: Present (7,667 bytes; covers Project Overview, Problem Statement, Product Goals, Success Criteria, Role Permission Matrix, and Functional Requirements 5.1–5.5 up to Match fields).
- **`DESIGN_PREFERENCES`**: Present (11,198 bytes; extracted design tokens, typography, layout, components, and screen inventory).
- **`design_preference/`**: Present (`stitch_sports_academy_management_system/` containing `sports_academy_management_system_design_system.md` and 12 static HTML prototypes).
- **Existing Application Code / `package.json`**: Not yet initialized. No `package.json`, `src/`, `app/`, or `public/` directory exists yet. Therefore, this plan recommends **TypeScript** with Next.js App Router for type safety across Mongoose models, API route handlers, and React components.

### Recommended Minimal Dependencies (Beyond Core Next.js + React + Tailwind CSS)
Only install packages that are strictly necessary:
1. **`mongoose`**: Schema definition, reference validation, indexing, and MongoDB Atlas connection pooling.
2. **`bcryptjs`** (or `bcrypt`): Industry-standard salted password hashing for `User` credentials.
3. **`jose`**: Lightweight, Edge-compatible JWT signing/verification for HTTP-only session cookies (works seamlessly in Next.js Middleware and Route Handlers).
4. **`zod`**: Concise request-body and form validation with clear field-level error messages.
5. **`lucide-react`** (optional) or **Google Material Symbols Outlined** (via `next/font` / `<link>`): The Stitch export uses `Material Symbols Outlined`; loading it via stylesheet preserves 100% visual fidelity with zero icon-bundle overhead.

---

## Section 1: Project Technical Overview

### Project Architecture
The **Sports Academy Management System** is a monolithic full-stack web application built on **Next.js App Router**. A single Next.js deployment serves both the React UI (Server & Client Components) and the backend REST API (Next.js Route Handlers under `src/app/api/**`), backed by **MongoDB Atlas** via **Mongoose**.

### Application Responsibilities
1. **Frontend (Next.js App Router + React + Tailwind CSS):**
   - Renders role-specific portals (`/coach/*`, `/player/*`, `/scout/*`) and `/login`.
   - Enforces client-side form validation, loading/empty/error states, and responsive sidebar/drawer navigation.
2. **Authentication & Authorization Layer (Next.js Middleware + Session Utilities):**
   - Verifies signed HTTP-only session cookies on every protected page and API request.
   - Enforces Role-Based Access Control (`Coach`, `Player`, `Scout`) and `academyId` ownership on the server.
3. **Backend API & Business Logic Layer (Route Handlers + Services):**
   - Validates inputs (`zod` + `mongoose.Types.ObjectId.isValid`).
   - Executes domain rules: session locking, complete attendance before closure, match-to-closed-session eligibility, dynamic attendance percentage, and dynamic `Ready` status calculation.
4. **Database Layer (MongoDB Atlas + Mongoose):**
   - Persists `Academy`, `User`, `Player`, `Session`, `Attendance`, `Match`, and `MatchPerformance` documents with strict schemas, unique compound indexes, and referential integrity.

### Communication Flow
1. Browser submits credentials or triggers an action via `fetch('/api/...')` with `credentials: 'include'`.
2. Next.js Middleware inspects the `session` HTTP-only cookie for route-level protection and role redirects.
3. Route Handler authenticates the session, checks role + academy ownership, validates payload, and delegates to a Business Logic Service.
4. Service interacts with Mongoose Models connected to MongoDB Atlas via a cached singleton connection (`lib/db.ts`).
5. Route Handler returns structured JSON (`{ data }` or `{ error, details }`) with appropriate HTTP status codes.

---

## Section 2: System Architecture

```mermaid
flowchart TD
    U["User (Coach / Player / Scout)"] -->|HTTPS + HTTP-only Cookie| FE["Next.js Frontend (App Router Pages & React UI)"]
    FE -->|Page Navigation| MW["Next.js Middleware (Route Guard & Role Redirect)"]
    FE -->|fetch /api/*| API["Next.js Route Handlers (/api/*)"]
    MW -->|Verify JWT Cookie| AUTH["Authentication & RBAC Helper (jose + session)"]
    API -->|Verify Session, Role & Academy| AUTH
    AUTH -->|Authorized Context| BL["Business Logic Layer (Services: Eligibility, Attendance %, Ready Status)"]
    BL -->|Schema Queries & Transactions| ODM["Mongoose Models (7 Collections)"]
    ODM -->|Cached Connection Pool| DB[("MongoDB Atlas")]
```

### Layer Responsibilities
- **User:** Interacts with role-scoped dashboards in desktop or mobile browsers.
- **Next.js Frontend:** Renders the persistent Deep Navy sidebar shell, top bar, KPI cards, tables, and modals matching `design_preference/`.
- **Authentication Layer:** Issues and verifies HMAC-SHA256 signed JWTs stored in `HttpOnly`, `SameSite=Lax`, `Secure` cookies; resolves `{ userId, role, academyId, playerId }`.
- **API Route Handlers:** Parse HTTP requests, validate parameters/bodies, invoke authorization guards, call services, and map domain errors to HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`).
- **Business Logic Layer:** Pure, testable server-side functions encapsulating academy rules (session closure checks, match participant eligibility, attendance percentage, and `Ready` status computation).
- **Mongoose Models:** Enforce field types, enums, required constraints, and compound unique indexes.
- **MongoDB Atlas:** Managed cloud document database storing academy records.

---

## Section 3: Recommended Folder Structure

> **Note:** Do not create these folders/files yet. This is the target blueprint for development.

```text
project-root/
├── PRD.md (or prd.md)
├── DESIGN_PREFERENCES
├── IMPLEMENTATION.md
├── design_preference/                  # Untouched Google Stitch reference export
├── package.json
├── next.config.mjs
├── tailwind.config.ts                  # Extended with Stitch tokens from DESIGN_PREFERENCES
├── .env.local                          # Local secrets (gitignored)
├── public/
│   └── icons/                          # Optional favicon / static academy assets
└── src/
    ├── middleware.ts                   # Protects /coach/*, /player/*, /scout/* and redirects /login
    ├── app/
    │   ├── layout.tsx                  # Root layout (Inter & JetBrains Mono fonts, Material Symbols)
    │   ├── globals.css                 # Tailwind directives & tabular-nums utility
    │   ├── page.tsx                    # Redirects to role dashboard or /login
    │   ├── login/
    │   │   └── page.tsx                # Login page (extends Stitch design system)
    │   ├── coach/
    │   │   ├── layout.tsx              # Coach Sidebar + TopBar shell
    │   │   ├── dashboard/page.tsx      # Coach Dashboard
    │   │   ├── players/page.tsx        # Player Management + Add/Edit Modal
    │   │   ├── sessions/page.tsx       # Session Management + Create Modal
    │   │   ├── attendance/page.tsx     # Attendance Marking + Close Confirmation
    │   │   ├── matches/page.tsx        # Match Management + Score Sheet
    │   │   └── ready-players/page.tsx  # Coach Ready Players Grid
    │   ├── player/
    │   │   ├── layout.tsx              # Player Sidebar + TopBar shell
    │   │   ├── dashboard/page.tsx      # Player Dashboard
    │   │   ├── attendance/page.tsx     # My Attendance
    │   │   ├── matches/page.tsx        # My Matches
    │   │   └── profile/page.tsx        # My Profile
    │   ├── scout/
    │   │   ├── layout.tsx              # Scout Sidebar + TopBar shell
    │   │   ├── dashboard/page.tsx      # Scout Dashboard
    │   │   └── directory/page.tsx      # Ready Player Directory
    │   └── api/
    │       ├── auth/
    │       │   ├── login/route.ts
    │       │   ├── logout/route.ts
    │       │   ├── me/route.ts
    │       │   └── register-user/route.ts   # Coach creates Player/Scout credentials
    │       ├── players/
    │       │   ├── route.ts                 # GET list, POST create
    │       │   └── [id]/route.ts            # GET detail, PATCH update
    │       ├── sessions/
    │       │   ├── route.ts                 # GET list, POST create
    │       │   └── [id]/
    │       │       ├── route.ts             # GET detail
    │       │       └── close/route.ts       # POST close & lock session
    │       ├── attendance/
    │       │   └── route.ts                 # GET by session, POST/PUT bulk mark
    │       ├── matches/
    │       │   ├── route.ts                 # GET list, POST create
    │       │   └── [id]/
    │       │       └── performance/route.ts # GET/POST/PUT scores for Present players
    │       ├── coach/dashboard/route.ts
    │       ├── player/dashboard/route.ts
    │       └── scout/
    │           ├── dashboard/route.ts
    │           └── players/route.ts         # Ready players only
    ├── models/
    │   ├── Academy.ts
    │   ├── User.ts
    │   ├── Player.ts
    │   ├── Session.ts
    │   ├── Attendance.ts
    │   ├── Match.ts
    │   └── MatchPerformance.ts
    ├── lib/
    │   ├── db.ts                       # Cached Mongoose connection helper
    │   ├── auth.ts                     # Password hashing, JWT sign/verify, cookie helpers
    │   ├── rbac.ts                     # requireAuth(), requireRole(), assertAcademyOwnership()
    │   └── utils.ts                    # Date formatting (DD MMM YYYY), ObjectId validation
    ├── services/
    │   ├── eligibility.service.ts      # Attendance % & Ready status dynamic calculation
    │   ├── session.service.ts          # Duplicate check, closure completeness check
    │   └── match.service.ts            # Closed-session & Present-player verification
    ├── validators/
    │   ├── auth.schema.ts
    │   ├── player.schema.ts
    │   ├── session.schema.ts
    │   ├── attendance.schema.ts
    │   └── match.schema.ts
    └── components/
        ├── layout/
        │   ├── AppShell.tsx            # Responsive sidebar + mobile drawer + topbar
        │   ├── Sidebar.tsx
        │   └── TopBar.tsx
        ├── ui/
        │   ├── KpiCard.tsx
        │   ├── StatusBadge.tsx
        │   ├── DataTable.tsx
        │   ├── SearchFilterBar.tsx
        │   ├── Modal.tsx
        │   ├── ConfirmDialog.tsx
        │   ├── Toast.tsx
        │   ├── LoadingState.tsx
        │   └── EmptyState.tsx
        └── features/                   # Role-specific client widgets (modals, forms, charts)
```

---

## Section 4: Database Implementation Plan

### Entity-Relationship Diagram

```mermaid
erDiagram
    ACADEMY ||--o{ USER : "employs / enrolls"
    ACADEMY ||--o{ PLAYER : "registers"
    ACADEMY ||--o{ SESSION : "conducts"
    ACADEMY ||--o{ MATCH : "hosts"
    USER ||--o| PLAYER : "linked account"
    SESSION ||--o{ ATTENDANCE : "records"
    PLAYER ||--o{ ATTENDANCE : "has"
    SESSION ||--o{ MATCH : "validates"
    MATCH ||--o{ MATCH_PERFORMANCE : "tracks"
    PLAYER ||--o{ MATCH_PERFORMANCE : "scores in"
```

### Collection Specifications

#### 1. `Academy`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `name`: `String` (required, trimmed, e.g., `"Dumka Sports Academy"`)
  - `location`: `String` (optional, e.g., `"Dumka, Jharkhand"`)
  - `sports`: `[String]` (required, e.g., `["Football", "Cricket"]`)
  - `createdAt`, `updatedAt`: `Date` (`timestamps: true`)
- **Indexes:** `{ name: 1 }`

#### 2. `User`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `email`: `String` (required, lowercase, trimmed, unique)
  - `passwordHash`: `String` (required, `select: false`)
  - `fullName`: `String` (required, trimmed)
  - `role`: `String` (required, enum: `['Coach', 'Player', 'Scout']`)
  - `isActive`: `Boolean` (default: `true`)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes & Constraints:** Unique index on `{ email: 1 }`; index on `{ academyId: 1, role: 1 }`.

#### 3. `Player`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `userId`: `ObjectId` (ref: `User`, optional/nullable — linked login account)
  - `fullName`: `String` (required, trimmed)
  - `age`: `Number` (required, min `5`, max `60`)
  - `sport`: `String` (required, trimmed — one primary sport per MVP)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes & Constraints:**
  - Index on `{ academyId: 1, sport: 1 }`.
  - Index on `{ academyId: 1, fullName: 1 }`.
  - Sparse unique index on `{ userId: 1 }` (ensures one login account maps to at most one player).

#### 4. `Session`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `date`: `Date` (required, normalized to UTC midnight `YYYY-MM-DDT00:00:00.000Z`)
  - `sport`: `String` (required, trimmed)
  - `status`: `String` (required, enum: `['Open', 'Closed']`, default: `'Open'`)
  - `closedAt`: `Date` (optional)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes & Constraints:**
  - **Unique compound index** on `{ academyId: 1, date: 1, sport: 1 }` to prevent duplicate sessions for the same academy, date, and sport.
  - Index on `{ academyId: 1, status: 1, sport: 1 }`.

#### 5. `Attendance`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `sessionId`: `ObjectId` (ref: `Session`, required)
  - `playerId`: `ObjectId` (ref: `Player`, required)
  - `status`: `String` (required, enum: `['Present', 'Absent']` — never defaults to Present)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes & Constraints:**
  - **Unique compound index** on `{ sessionId: 1, playerId: 1 }` (one attendance record per player per session).
  - Index on `{ playerId: 1, status: 1 }`.

#### 6. `Match`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `relatedSessionId`: `ObjectId` (ref: `Session`, required)
  - `matchDate`: `Date` (required, normalized UTC midnight)
  - `sport`: `String` (required, trimmed)
  - `opponentName`: `String` (required, trimmed)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ academyId: 1, matchDate: -1 }`, `{ relatedSessionId: 1 }`.

#### 7. `MatchPerformance`
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `academyId`: `ObjectId` (ref: `Academy`, required)
  - `matchId`: `ObjectId` (ref: `Match`, required)
  - `playerId`: `ObjectId` (ref: `Player`, required)
  - `score`: `Number` (required, min `0`)
  - `notes`: `String` (optional, max `500`)
  - `createdAt`, `updatedAt`: `Date`
- **Indexes & Constraints:**
  - **Unique compound index** on `{ matchId: 1, playerId: 1 }` (one score record per player per match).
  - Index on `{ playerId: 1 }`.

### Academy Ownership & Reference Validation
Every query and mutation in the service layer must:
1. Filter by `academyId: sessionUser.academyId`.
2. Verify referenced documents (`playerId`, `sessionId`, `matchId`) exist **and** have `doc.academyId.equals(sessionUser.academyId)`.
3. Verify cross-entity sport consistency (`attendance.player.sport === session.sport`, `match.sport === relatedSession.sport`).

---

## Section 5: Authentication and Authorization Architecture

### Authentication Flows
- **Login (`POST /api/auth/login`):**
  1. Validate `email` and `password` with Zod.
  2. Look up `User` by lowercase email (`+passwordHash`).
  3. Verify password with `bcrypt.compare(password, user.passwordHash)`.
  4. If `user.role === 'Player'`, look up `Player` by `userId` to attach `playerId`.
  5. Sign JWT (`{ userId, role, academyId, playerId, fullName }`, 7-day expiry) with `jose` (`HS256`).
  6. Set cookie `sams_session` (`HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`).
  7. Return `{ user: { userId, role, fullName, academyId, playerId } }`; frontend redirects to `/coach/dashboard`, `/player/dashboard`, or `/scout/dashboard`.
- **Logout (`POST /api/auth/logout`):**
  - Clears `sams_session` cookie (`maxAge: 0`) and returns `200 OK`.
- **Password Hashing:**
  - `bcryptjs` with cost factor `10`–`12`. Plaintext passwords are never logged or returned.

### Protected Routes & Server-Side Authorization
1. **Middleware (`src/middleware.ts`):**
   - Intercepts `/coach/:path*`, `/player/:path*`, `/scout/:path*`, and `/login`.
   - Unauthenticated users hitting protected routes are redirected to `/login`.
   - Authenticated users hitting another role's prefix (e.g., `Player` visiting `/coach/dashboard`) are redirected to their own dashboard.
2. **Route Handler Guards (`src/lib/rbac.ts`):**
   - Every `/api/*` route (except `/api/auth/login` and `/api/auth/logout`) calls `requireAuth()` and `requireRole([...])` on the server. Frontend hiding is never relied upon for security.

### Role Permissions & Data Isolation
- **Coach:** Full CRUD on academy players, sessions, attendance (while `Open`), matches, and match scores; can create Player/Scout login accounts; views both `Ready` and `Not Ready` players within their `academyId`.
- **Player:** Read-only access to **only their own** `Player` profile, `Attendance` records, `MatchPerformance` history, attendance percentage, and `Ready`/`Not Ready` status.
  - **Isolation Enforcement:** Player endpoints (`/api/player/*`) ignore any client-supplied `playerId` query/param and derive `playerId` strictly from the verified JWT (`session.playerId`). Attempting to call `/api/players/[id]` returns `403 Forbidden`.
- **Scout:** Read-only access to **only `Ready` players** in the academy.
  - **Isolation Enforcement:** Scout endpoints (`/api/scout/*`) compute `Ready` status server-side via `eligibility.service.ts` and filter out all `Not Ready` players before returning JSON. Scouts cannot access `/api/players`, `/api/sessions`, `/api/attendance`, or `/api/matches`.

---

## Section 6: API Implementation Plan

All endpoints return JSON. Standard error format: `{ error: string, details?: unknown }`.

### 6.1 Authentication
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticate user & set cookie | `{ email, password }` | `200 { user }` | Email format, non-empty password; `401` invalid credentials |
| `POST` | `/api/auth/logout` | Any Auth | Clear session cookie | — | `200 { ok: true }` | — |
| `GET` | `/api/auth/me` | Any Auth | Get current session user | — | `200 { user }` | `401` if unauthenticated |
| `POST` | `/api/auth/register-user` | Coach | Create Player/Scout account | `{ fullName, email, password, role, playerId? }` | `201 { user }` | Role in `['Player','Scout']`, password >= 8 chars; `409` duplicate email |

### 6.2 Players
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `GET` | `/api/players` | Coach | List/search/filter academy players | Query: `search?`, `sport?` | `200 { players }` (with computed stats) | Scoped to `academyId`; `403` non-Coach |
| `POST` | `/api/players` | Coach | Add new player | `{ fullName, age, sport, userId? }` | `201 { player }` | Age 5–60, valid sport; `400` invalid input |
| `GET` | `/api/players/[id]` | Coach | Get single player + stats | Param: `id` | `200 { player, stats }` | Valid ObjectId; `404` not found / wrong academy |
| `PATCH` | `/api/players/[id]` | Coach | Update player details | `{ fullName?, age?, sport?, userId? }` | `200 { player }` | Valid ObjectId; `400` invalid fields, `404` not found |

### 6.3 Sessions
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `GET` | `/api/sessions` | Coach | List training sessions | Query: `sport?`, `status?` | `200 { sessions }` | Scoped to `academyId` |
| `POST` | `/api/sessions` | Coach | Create Open session | `{ date, sport }` | `201 { session }` | Valid date & sport; `409` duplicate `(academyId, date, sport)` |
| `GET` | `/api/sessions/[id]` | Coach | Get session + sport roster | Param: `id` | `200 { session, players, attendance }` | Valid ObjectId; `404` not found |
| `POST` | `/api/sessions/[id]/close` | Coach | Close & lock session | Param: `id` | `200 { session }` | Must be `Open`; all sport players must have attendance; `400`/`409` otherwise |

### 6.4 Attendance
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `GET` | `/api/attendance` | Coach | Get attendance for a session | Query: `sessionId` | `200 { records }` | Valid `sessionId` in academy |
| `POST` | `/api/attendance` | Coach | Save/update attendance for Open session | `{ sessionId, records: [{ playerId, status }] }` | `200 { savedCount }` | Session must be `Open`; `status` in `['Present','Absent']`; players must match session sport & academy; `409` if Closed |

### 6.5 Matches & Performance
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `GET` | `/api/matches` | Coach | List matches | Query: `sport?` | `200 { matches }` | Scoped to `academyId` |
| `POST` | `/api/matches` | Coach | Create match linked to Closed session | `{ relatedSessionId, matchDate, sport, opponentName }` | `201 { match }` | Referenced session must be `Closed`, same `academyId`, same `sport`, same normalized `date`; `400`/`409` on mismatch |
| `GET` | `/api/matches/[id]/performance` | Coach | Get match, Present pool & scores | Param: `id` | `200 { match, eligiblePlayers, performances }` | `eligiblePlayers` = players marked `Present` in `match.relatedSessionId` |
| `POST` | `/api/matches/[id]/performance` | Coach | Record/update player match scores | `{ entries: [{ playerId, score, notes? }] }` | `200 { performances }` | `score >= 0`; **every `playerId` must be `Present` in `match.relatedSessionId`**; `400`/`403` if Absent |

### 6.6 Role Dashboards
| Method | URL | Role | Purpose | Request | Success Response | Validation / Errors |
|---|---|---|---|---|---|---|
| `GET` | `/api/coach/dashboard` | Coach | Academy KPIs, chart data, recent activity | — | `200 { kpis, chartData, recentActivities }` | `403` non-Coach |
| `GET` | `/api/player/dashboard` | Player | Own profile, attendance %, matches, Ready status | — | `200 { player, stats, attendanceHistory, matchHistory }` | Derived from `session.playerId`; `404` if unlinked |
| `GET` | `/api/scout/dashboard` | Scout | Ready players KPIs + filtered Ready list | Query: `search?`, `sport?` | `200 { kpis, readyPlayers }` | Strictly `Ready` players only; `403` non-Scout |
| `GET` | `/api/scout/players` | Scout | Ready Player Directory | Query: `search?`, `sport?` | `200 { readyPlayers }` | Strictly `Ready` players only |

---

## Section 7: Business Logic Implementation

All core rules live in `src/services/` and run exclusively on the server.

### A. Session Management (`session.service.ts`)
- **Create Session:** Normalize `date` to UTC midnight (`YYYY-MM-DD`). Check for existing session with `(academyId, date, sport)` and rely on the MongoDB unique index as a final race-condition guard (`11000` -> `409 Conflict`).
- **States:** Created as `Open`. Only `Coach` can transition `Open -> Closed`. No `Closed -> Open` transition exists in the MVP.

### B. Attendance (`session.service.ts`)
- **Marking:** Only allowed when `session.status === 'Open'`. Every `playerId` must belong to the same `academyId` and `session.sport`. Uses `bulkWrite` with `upsert: true` keyed on `{ sessionId, playerId }` to prevent duplicates.
- **No Silent Defaults:** Unmarked players are never auto-marked `Present`.
- **Closure Gate:** `closeSession(sessionId)` queries all `Player` documents for `(academyId, session.sport)` and verifies that every player has an `Attendance` record (`Present` or `Absent`) for that `sessionId`. If any are missing, it throws a `400` error listing the unmarked count. Once `Closed`, `closedAt` is set and attendance mutations are rejected with `409 Conflict`.

### C. Match Eligibility (`match.service.ts`)
- **Match Creation:** Fetches `Session` by `relatedSessionId`. Rejects if not found, wrong `academyId`, `session.status !== 'Closed'`, `session.sport !== sport`, or normalized `session.date !== matchDate`.
- **Score Entry:** Fetches `Attendance` for `match.relatedSessionId` where `status === 'Present'`. Builds a `Set` of eligible `playerId`s. If any submitted `playerId` is not in the `Present` set (including `Absent` players), the entire request is rejected with `400 Bad Request` (`"Only players marked Present in the related closed session can participate"`).

### D. Attendance Calculation (`eligibility.service.ts`)
$$\text{Attendance Percentage} = \text{Math.round}\left(\frac{\text{Present Sessions}}{\text{Total Closed Sessions for Player's Sport}} \times 100\right)$$
- **Edge Case:** If `Total Closed Sessions for Player's Sport === 0`, Attendance Percentage is `0%` (never `NaN` or `Infinity`).
- Only `Closed` sessions are counted in the denominator so open/in-progress sessions do not skew percentages.

### E. Ready Status (`eligibility.service.ts`)
$$\text{Ready} = (\text{Attendance Percentage} \ge 75) \land (\text{Matches Played} \ge 2)$$
- **Matches Played:** Count of `MatchPerformance` records for the player.
- **Dynamic Computation:** `isReady` is **never stored as a manually editable database field**. It is computed dynamically whenever player stats, coach dashboards, player dashboards, or scout directories are queried.

---

## Section 8: Frontend Implementation Plan

### Screen Mapping (Stitch Export -> Next.js App Router)

| Stitch Export Folder | Next.js Route | Role | Key Components & Interactions | API Data |
|---|---|---|---|---|
| *(Missing in export — extend system)* | `/login` | Public | Email/password form, error alert, role-based redirect | `POST /api/auth/login` |
| `coach_dashboard` | `/coach/dashboard` | Coach | Welcome banner, 6 KPI cards, quick actions, attendance bar chart (75% line), recent activity | `GET /api/coach/dashboard` |
| `coach_player_management` | `/coach/players` | Coach | Search + sport filter toolbar, players table, Add/Edit Player modal, Toast | `GET/POST /api/players`, `PATCH /api/players/[id]` |
| `coach_session_management` | `/coach/sessions` | Coach | Top controls, sessions table (`Open`/`Closed`), Create Session modal, Toast | `GET/POST /api/sessions` |
| `coach_attendance_management` | `/coach/attendance` | Coach | Session selector/context, Locked Session banner, Mark All Present, Present/Absent toggles, Close Session confirmation dialog | `GET /api/sessions/[id]`, `POST /api/attendance`, `POST /api/sessions/[id]/close` |
| `coach_match_management` | `/coach/matches` | Coach | Create Match modal, two-column layout (7-col Match List + 5-col Score Sheet with Present pool & score inputs) | `GET/POST /api/matches`, `GET/POST /api/matches/[id]/performance` |
| `coach_ready_players` | `/coach/ready-players` | Coach | Summary header, Ready Player cards grid (`>=75%` & `>=2 matches`) | `GET /api/players` (filtered Ready) |
| `player_dashboard` | `/player/dashboard` | Player | Simplified sidebar, profile summary + Trial Status pill, 3 KPIs, recent matches & attendance | `GET /api/player/dashboard` |
| `player_my_attendance` | `/player/attendance` | Player | Summary metrics, monthly attendance chart, attendance history table | `GET /api/player/dashboard` |
| `player_my_matches` | `/player/matches` | Player | Personal match history table & recorded scores | `GET /api/player/dashboard` |
| `player_my_profile` | `/player/profile` | Player | Read-only personal profile card (name, age, sport, academy, status) | `GET /api/player/dashboard` |
| `scout_dashboard` | `/scout/dashboard` | Scout | Scout KPIs (Total Ready, per-sport counts), search/sport filter, Ready players table | `GET /api/scout/dashboard` |
| `scout_ready_player_directory` | `/scout/directory` | Scout | Search/sport filter, Ready Player Directory table/cards | `GET /api/scout/players` |

### Missing Screens Identified
1. **`/login` Page:** Not included in `design_preference/`. Must be created using the Deep Navy (`#101C35`) + Royal Blue (`#315EF5`) card/input tokens on the `#F5F7FB` canvas.
2. **Edit Player & Credential Assignment Modal:** `coach_player_management` only has an Add Player modal; extend the same modal component for editing player details and creating linked Player/Scout login accounts (`POST /api/auth/register-user`).
3. **Loading, Error & Empty States:** Every data-fetching view must implement skeleton placeholders (`surface-container` pulse), inline API error banners with retry actions, and clear empty-state cards (e.g., `"No Ready players match your filter"`).

---

## Section 9: Reusable Component Architecture

- **`AppShell` / `Sidebar` / `TopBar` (`src/components/layout/`):** Shared across all 3 role layouts. Accepts `roleNavItems`, `portalLabel`, and `user` props; handles mobile slide-over drawer (`-translate-x-full` -> `translate-x-0`) and active route highlighting (`bg-secondary text-on-secondary`).
- **`KpiCard` (`src/components/ui/KpiCard.tsx`):** Used in Coach (6 cards), Player (3 cards), and Scout (3 cards) dashboards. Displays uppercase `label-md`, `display-lg tabular-nums` metric, and `body-sm` subtitle.
- **`StatusBadge` (`src/components/ui/StatusBadge.tsx`):** Maps `Ready`/`Present`/`Verified` (green), `Not Ready`/`Pending`/`Open` (amber), and `Absent`/`Closed`/`Locked` (red) to exact `DESIGN_PREFERENCES` pill tokens.
- **`DataTable` (`src/components/ui/DataTable.tsx`):** Reusable `#EFF1F5` header, `1px` `#EFF1F5` row dividers, `tabular-nums` alignment, and responsive horizontal scroll wrapper.
- **`SearchFilterBar` (`src/components/ui/SearchFilterBar.tsx`):** Leading-icon search input + sport/status `<select>` dropdowns used in Players, Attendance, Ready Players, and Scout Directory.
- **`Modal` & `ConfirmDialog` (`src/components/ui/Modal.tsx`, `ConfirmDialog.tsx`):** Backdrop `bg-primary/50`, `200ms` enter transition; used for Add/Edit Player, Create Session, Create Match, and Close Session confirmation.
- **`Toast` (`src/components/ui/Toast.tsx`):** Non-blocking feedback banner for save/close/error notifications.
- **`LoadingState` & `EmptyState`:** Consistent skeleton cards/rows and empty-state messaging across all pages.

---

## Section 10: Design Integration Strategy

1. **Preserve `design_preference/` Untouched:** Never edit or delete files inside `design_preference/`. Use them strictly as visual reference.
2. **Exact Tailwind Token Mapping:** Copy the exact `colors`, `borderRadius`, `spacing`, `fontFamily`, `fontSize`, and `transition*` config from `design_preference/stitch_sports_academy_management_system/sports_academy_management_system_design_system.md` into `tailwind.config.ts`.
3. **Fonts & Icons:** Load `Inter` and `JetBrains Mono` via `next/font/google` and `Material Symbols Outlined` in `src/app/layout.tsx`.
4. **Layout Fidelity:** Maintain the `w-64` Deep Navy sidebar, sticky white top bar, `#F5F7FB` canvas, `max-w-7xl` / `max-w-6xl` containers, and `1px` `#E0E3E6` card borders without adding gradients or glassmorphism.
5. **Responsive Behavior:** Preserve the `lg:static` sidebar / mobile slide-over drawer pattern and responsive grid breakpoints (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`).
6. **Extending Missing Screens:** Build `/login` and loading/empty states using the exact same card, input, button (`bg-secondary`), and badge tokens.

---

## Section 11: Validation and Error Handling

### Frontend Validation
- Validate required fields, email format, age range (`5–60`), non-negative scores (`>= 0`), and password length before submitting.
- Disable submit buttons while requests are in flight (`isSubmitting`) to prevent double submissions.
- Display field-level validation messages beneath inputs and server error banners/toasts at the top of forms or pages.

### Backend Validation & Error Mapping
| Scenario | Detection | HTTP Status | User-Facing Error Message |
|---|---|---|---|
| Invalid input / missing fields | Zod schema `.safeParse()` | `400 Bad Request` | Specific field validation summary |
| Invalid MongoDB ObjectId | `mongoose.Types.ObjectId.isValid(id)` | `400 Bad Request` | `"Invalid resource identifier"` |
| Duplicate record (email, session, attendance) | Pre-check + MongoDB error `11000` | `409 Conflict` | `"A session for this date and sport already exists"` |
| Unauthenticated request | Missing/invalid JWT cookie | `401 Unauthorized` | Redirect to `/login` (UI) or `"Authentication required"` |
| Wrong role / cross-player / Not Ready access | `requireRole()` / ownership check | `403 Forbidden` | `"You do not have permission to perform this action"` |
| Editing Closed session attendance | `session.status === 'Closed'` | `409 Conflict` | `"This session is closed and attendance is locked"` |
| Closing session with unmarked players | Missing `Attendance` count > 0 | `400 Bad Request` | `"Mark attendance for all players before closing"` |
| Match linked to Open session / mismatched date or sport | `match.service.ts` checks | `400 Bad Request` | `"Match must reference a closed session with matching date and sport"` |
| Absent player in match score submission | Not in `Present` set | `400 Bad Request` | `"Absent players cannot participate or receive match scores"` |
| Database connection / unexpected error | `try/catch` in Route Handler | `500 Internal Server Error` | Generic safe message (log details server-side only) |

---

## Section 12: Security Implementation

1. **Password Security:**
   - Hash all passwords with `bcryptjs` (salt rounds `>= 10`).
   - Exclude `passwordHash` by default in Mongoose queries (`select: false`); only select it explicitly during login verification.
2. **Session & Cookie Security:**
   - Sign session JWTs with `AUTH_SECRET` (minimum 32-byte random secret) using `jose`.
   - Store tokens in `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies so client-side JavaScript cannot read them (mitigating XSS token theft).
3. **Environment Variables (`.env.local` & Vercel Project Settings):**
   - `MONGODB_URI`: MongoDB Atlas connection string (never committed to Git).
   - `AUTH_SECRET`: Cryptographic signing key for session cookies.
   - `NODE_ENV`: `development` / `production`.
   - Never prefix secrets with `NEXT_PUBLIC_`.
4. **Server-Side Authorization & Injection Prevention:**
   - Enforce `requireAuth()`, `requireRole()`, and `academyId` scoping on every API Route Handler.
   - Use Zod schemas to strip unknown fields and prevent mass-assignment or NoSQL operator injection (`$gt`, `$ne`, etc.).
5. **Deployment & Git Hygiene:**
   - Keep `.env.local` in `.gitignore`.
   - Configure `MONGODB_URI` and `AUTH_SECRET` in Vercel Environment Variables before deploying from GitHub.
