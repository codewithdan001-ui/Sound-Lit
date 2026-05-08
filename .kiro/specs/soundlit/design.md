# Soundlit Design Document

## Architecture Overview

Soundlit is a fullstack music streaming web application with a clear separation between frontend and backend.

```
soundlit/
├── backend/          Express + MongoDB API server
│   ├── routes/       HTTP route definitions (no logic)
│   ├── controllers/  Request parsing + response formatting
│   ├── services/     Business logic + DB queries
│   ├── middleware/   JWT auth, rate limiting, error handling
│   ├── models/       Mongoose schemas
│   ├── config/       DB + Cloudinary setup
│   └── utils/        Logger + response helpers
│
└── frontend/         Next.js 14 App Router
    ├── app/          Pages (file-based routing)
    ├── components/   Reusable UI components
    ├── hooks/        Custom React hooks
    └── lib/          API client, React Query config, theme tokens
```

---

## Backend Architecture

### Layered Design

Every request flows through exactly four layers:

```
Request → Route → Controller → Service → Model → DB
                                              ↓
Response ← Controller ← Service ←────────────┘
```

- **Routes** (`routes/`): Map HTTP verbs + paths to controller functions. Zero logic.
- **Controllers** (`controllers/`): Parse `req`, call service, call `sendSuccess`/`sendError`. No DB queries.
- **Services** (`services/`): All business logic. Return plain objects. Never touch `req`/`res`.
- **Models** (`models/`): Mongoose schema definitions only.

### Authentication Flow

1. User submits credentials → `POST /api/auth/login`
2. `authController` validates fields, calls `authService.loginUser()`
3. `authService` queries MongoDB, compares bcrypt hash, generates JWT
4. JWT is set as an `httpOnly` cookie (`token`) with 7-day expiry
5. Subsequent requests include the cookie automatically
6. `protect` middleware extracts + verifies the JWT, attaches `req.user`

### API Response Envelope

All responses follow this structure:

```json
{
  "success": true | false,
  "message": "Human-readable description",
  "data": { ... } | null,
  "error": null | "ERROR_CODE"
}
```

---

## Frontend Architecture

### State Management

- **Server state** (API data): TanStack React Query — `useQuery` for reads, `useMutation` for writes
- **Local UI state**: `useState` — form fields, toggles, modals
- **Auth state**: `useAuth` hook wraps a React Query `useQuery` for `/api/auth/me`
- **Player state**: `usePlayer` hook with `useState` + HTML5 Audio API

### Routing (Next.js App Router)

| Route | Page | Access |
|---|---|---|
| `/` | Home — trending + new releases | Public |
| `/login` | Login form | Unauthenticated only |
| `/signup` | Signup form | Unauthenticated only |
| `/search` | Track search | Public |
| `/upload` | Track upload form | Artist only |
| `/dashboard` | Artist track management | Artist only |
| `/admin` | Admin moderation panel | Admin only |
| `/playlists` | User library | Authenticated |
| `/library/liked` | Liked songs | Authenticated |
| `/profile` | User profile + logout | Authenticated |
| `/terms` | Terms of Service | Public |
| `/privacy` | Privacy Policy | Public |

### Component Hierarchy

```
RootLayout
├── Providers (QueryClientProvider)
├── SidebarNav (desktop, fixed left)
├── main > {page content}
├── PlayerBar (sticky bottom)
├── BottomNav (mobile, fixed bottom)
└── Toaster (toast notifications)
```

### Design System

All visual tokens are defined in `lib/theme.js` and referenced by `tailwind.config.js`.

**Color palette:**
- `background`: `#0a0a0a` — base page background
- `surface`: `rgba(255,255,255,0.05)` — card/panel background
- `primary`: `#8b5cf6` — purple accent
- `secondary`: `#3b82f6` — blue accent
- `accent`: `#ec4899` — pink accent
- `text-primary`: `#f1f5f9`
- `text-secondary`: `#94a3b8`
- `error`: `#ef4444`
- `success`: `#22c55e`
- `warning`: `#f59e0b`

**Glassmorphism card** (`.glass` utility class):
```css
background: rgba(255,255,255,0.05);
backdrop-filter: blur(12px);
border: 1px solid rgba(255,255,255,0.1);
border-radius: 16px;
```

---

## Data Models

### User
```
id, name, email (unique), password (hashed), role (user|artist|admin), createdAt, updatedAt
```

### Track
```
id, title, genre, audioUrl, coverUrl, artist (→ User), status (pending|approved|rejected),
plays, likes, ownershipConfirmed, createdAt, updatedAt
```

### Playlist
```
id, name, owner (→ User), tracks [→ Track], createdAt, updatedAt
```

---

## Security Decisions

- JWT stored in `httpOnly` cookie — inaccessible to JavaScript (XSS protection)
- `sameSite=strict` — CSRF protection
- `secure` flag enabled in production (HTTPS only)
- Passwords hashed with bcrypt (12 salt rounds)
- Rate limiting on `/auth/signup` and `/auth/login` (10 req / 15 min per IP)
- CORS restricted to `FRONTEND_URL` environment variable
- Passwords never returned in API responses (`select: false` on schema)
- Generic "Invalid credentials" message on login failure (prevents user enumeration)
- All environment secrets loaded from `.env` — never hardcoded

---

## File Upload Flow

1. Artist submits form with MP3 + cover image
2. Multer (`memoryStorage`) buffers files in memory
3. `trackService.createTrack()` streams buffers to Cloudinary via `upload_stream`
4. Cloudinary returns `secure_url` for both files
5. Track saved to MongoDB with `status: 'pending'`
6. Admin reviews and approves/rejects via Admin Dashboard
7. Only `approved` tracks appear in public API responses
