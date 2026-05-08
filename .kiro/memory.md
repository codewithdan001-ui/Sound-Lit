# 🧠 Soundlit — Project Memory

> This file is the **single source of truth** for the Soundlit project.
> Update it after every new feature, structural change, or API addition.
> Never overwrite — always update the relevant section.

---

## 1. Project Overview

**Soundlit** is a production-ready, full-stack music streaming web application.

- **Core Purpose:** Allow listeners to discover and stream music, artists to upload and manage tracks, and admins to moderate content.
- **Target Users:**
  - 🎧 **Listeners** — browse, search, like, and stream music
  - 🎤 **Artists** — upload tracks, manage their catalog, view stats
  - 🛡️ **Admins** — approve/reject uploads, manage users and roles

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js (App Router) |
| UI Language | JavaScript + JSX (NO TypeScript) |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose ORM |
| Auth | JWT (httpOnly cookies) |
| Media Storage | Cloudinary (audio + cover images) |
| Server State | TanStack React Query |
| Font | Inter (via Next.js font optimization) |

> **Important:** The entire codebase uses `.js` and `.jsx` only. No `.ts` or `.tsx` files exist anywhere.

---

## 3. Folder Structure

```
soundlit/
├── frontend/                   # Next.js App Router application
│   ├── app/                    # All routes and layouts (App Router)
│   │   ├── layout.jsx          # Root layout — wraps all pages
│   │   ├── page.jsx            # Home page (/)
│   │   ├── login/
│   │   │   └── page.jsx        # Login page (/login)
│   │   ├── signup/
│   │   │   └── page.jsx        # Signup page (/signup)
│   │   ├── dashboard/
│   │   │   └── page.jsx        # Artist dashboard (/dashboard)
│   │   ├── admin/
│   │   │   └── page.jsx        # Admin dashboard (/admin)
│   │   └── search/
│   │       └── page.jsx        # Search page (/search)
│   ├── components/             # Reusable UI components
│   │   ├── ui/                 # Base components (Button, Input, Card, Skeleton)
│   │   ├── layout/             # SidebarNav, BottomNav, PlayerBar
│   │   ├── player/             # MusicPlayer, ProgressBar, Controls
│   │   ├── track/              # TrackCard, TrackList, TrackUploadForm
│   │   └── auth/               # LoginForm, SignupForm, AuthGuard
│   ├── lib/                    # Utility functions and API helpers
│   │   ├── api.js              # Fetch wrappers for all API calls
│   │   └── theme.js            # Design tokens (colors, spacing, typography)
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAuth.js          # Auth state hook
│   │   └── usePlayer.js        # Music player state hook
│   ├── public/                 # Static assets
│   └── tailwind.config.js      # Tailwind config referencing theme.js tokens
│
├── backend/                    # Node.js + Express API
│   ├── routes/                 # Express router definitions only (no logic)
│   ├── controllers/            # Request handlers (parse req, call service, send res)
│   ├── services/               # Business logic (DB queries, Cloudinary, etc.)
│   ├── middleware/             # JWT validation, rate limiting, error handling
│   ├── models/                 # Mongoose schema + model definitions
│   ├── utils/                  # Logger, response formatter, helpers
│   ├── .env.example            # Required env variables (no real secrets)
│   └── server.js               # Express app entry point
│
└── .kiro/
    └── memory.md               # ← You are here. Project source of truth.
```

---

## 4. Features Implemented

| Feature | Status |
|---|---|
| Requirements document | ✅ Complete |
| JS-only + beginner-friendly code rules | ✅ Complete |
| Backend project scaffold | ✅ Complete |
| Express server + MongoDB connection | ✅ Complete |
| User model (Mongoose) | ✅ Complete |
| Track model (Mongoose) | ✅ Complete |
| Playlist model (Mongoose) | ✅ Complete |
| Auth service (signup/login/JWT) | ✅ Complete |
| Auth controller + routes | ✅ Complete |
| JWT middleware (protect + restrictTo) | ✅ Complete |
| Rate limiter middleware | ✅ Complete |
| Global error handler | ✅ Complete |
| Structured logger (Winston) | ✅ Complete |
| Standardized API response format | ✅ Complete |
| Frontend project scaffold (Next.js) | ✅ Complete |
| Tailwind CSS + design token system | ✅ Complete |
| Global CSS + glassmorphism utilities | ✅ Complete |
| React Query setup | ✅ Complete |
| API helper (axios) | ✅ Complete |
| useAuth hook | ✅ Complete |
| usePlayer hook | ✅ Complete |
| Button component | ✅ Complete |
| Input component | ✅ Complete |
| GlassCard component | ✅ Complete |
| Skeleton loader component | ✅ Complete |
| SidebarNav (desktop) | ✅ Complete |
| BottomNav (mobile) | ✅ Complete |
| PlayerBar (sticky, animated) | ✅ Complete |
| Root layout + providers | ✅ Complete |
| Home page (hero + sections) | ✅ Complete |
| Login page | ✅ Complete |
| Signup page | ✅ Complete |
| Search page (UI shell) | ✅ Complete |
| Artist dashboard (UI shell) | ✅ Complete |
| Admin dashboard (UI shell) | ✅ Complete |
| Terms + Privacy placeholder pages | ✅ Complete |
| Track upload system (Artist) | ✅ Complete |
| Track API routes (CRUD) | ✅ Complete |
| Admin approve/reject tracks | ✅ Complete |
| Admin user management | ✅ Complete |
| Cloudinary upload integration | ✅ Complete |
| Real track data on home/search pages | ✅ Complete |
| Artist dashboard connected to real data | ✅ Complete |
| Admin dashboard connected to real data | ✅ Complete |
| Search with debounce | ✅ Complete |
| TrackCard component | ✅ Complete |
| TrackStatusBadge component | ✅ Complete |
| Upload page (with file picker + ownership) | ✅ Complete |
| Play count recording | ✅ Complete |
| Likes system | 🔲 Pending |
| Playlists system | 🔲 Pending |
| Player connected to global state | 🔲 Pending |

---

## 5. Database Schema

### User
```js
{
  name:      String,   // required
  email:     String,   // required, unique
  password:  String,   // required, bcrypt hashed — never returned in API responses
  role:      String,   // enum: 'user' | 'artist' | 'admin', required
  createdAt: Date,     // auto-generated
}
```

### Track *(planned)*
```js
{
  title:       String,   // required
  genre:       String,   // required
  audioUrl:    String,   // Cloudinary URL
  coverUrl:    String,   // Cloudinary URL
  artist:      ObjectId, // ref: User
  status:      String,   // enum: 'pending' | 'approved' | 'rejected'
  plays:       Number,   // default: 0
  ownershipConfirmed: Boolean, // required: true
  createdAt:   Date,
}
```

### Playlist *(planned)*
```js
{
  name:    String,
  owner:   ObjectId, // ref: User
  tracks:  [ObjectId], // ref: Track
  createdAt: Date,
}
```

---

## 6. API Routes

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user, returns JWT cookie |
| POST | `/api/auth/login` | Login, returns JWT cookie |
| POST | `/api/auth/logout` | Clears JWT cookie |

### Tracks
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/tracks` | Public | Get all approved tracks (supports `?genre=`, `?search=`, `?limit=`, `?page=`) |
| GET | `/api/tracks/trending` | Public | Get trending tracks sorted by play count |
| GET | `/api/tracks/:id` | Public | Get single track by ID |
| POST | `/api/tracks/:id/play` | Public | Increment play count |
| POST | `/api/tracks` | Artist | Upload new track (multipart/form-data: audio, cover, title, genre, ownershipConfirmed) |
| GET | `/api/tracks/my-tracks` | Artist | Get authenticated artist's own tracks |
| DELETE | `/api/tracks/:id` | Artist/Admin | Delete a track (owner or admin) |
| GET | `/api/tracks/admin/pending` | Admin | Get all pending tracks |
| GET | `/api/tracks/admin/all` | Admin | Get all tracks (any status) |
| PATCH | `/api/tracks/:id/approve` | Admin | Approve a pending track |
| PATCH | `/api/tracks/:id/reject` | Admin | Reject a pending track |

### Users
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/users` | Admin | List all users |
| PATCH | `/api/users/:id/role` | Admin | Change a user's role |
| DELETE | `/api/users/:id` | Admin | Delete a user account |

---

## 7. Key Decisions

| Decision | Reason |
|---|---|
| JavaScript only (no TypeScript) | Beginner-friendly; easier to read and modify for developers who know HTML/CSS/JS |
| Next.js App Router | Modern routing, server components, built-in layout system |
| MongoDB + Mongoose | Flexible schema for music metadata; easy to iterate |
| JWT in httpOnly cookies | Secure against XSS; stateless auth |
| Cloudinary | CDN-backed media storage; handles audio + image optimization. `resource_type: 'video'` used for audio (Cloudinary requirement) |
| TanStack React Query | Consistent loading/error/cache states without boilerplate |
| Framer Motion | Smooth, declarative animations with minimal code |
| Tailwind CSS | Utility-first; fast to build consistent UI |
| `useState` / `useEffect` only | Keeps state management simple and approachable |
| Glassmorphism dark UI | Premium feel; consistent with modern music app aesthetics |
| multer-storage-cloudinary | Streams file uploads directly to Cloudinary without saving to disk |
| Track status flow: pending → approved/rejected | All uploads start as pending; only admin can make tracks public |
| Debounced search (400ms) | Avoids excessive API calls while user is still typing |

---

## 8. Environment Variables

### Backend (`.env`)
```
MONGO_URI=              # MongoDB connection string
JWT_SECRET=             # Secret key for signing JWT tokens
CLOUDINARY_CLOUD_NAME=  # Cloudinary cloud name
CLOUDINARY_API_KEY=     # Cloudinary API key
CLOUDINARY_API_SECRET=  # Cloudinary API secret
FRONTEND_URL=           # Allowed CORS origin (e.g. http://localhost:3000)
PORT=                   # Express server port (e.g. 5000)
```

### Frontend (`.env.local`)
```
NEXT_PUBLIC_API_URL=    # Backend API base URL (e.g. http://localhost:5000)
```

---

## 9. Setup Instructions

```bash
# 1. Clone the repo
git clone <repo-url>
cd soundlit

# 2. Install backend dependencies
cd backend
npm install
cp .env.example .env
# Fill in your .env values

# 3. Start the backend
npm run dev

# 4. Install frontend dependencies
cd ../frontend
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_API_URL

# 5. Start the frontend
npm run dev
# App runs at http://localhost:3000
```

---

## 10. Pending Tasks / TODO

- [ ] Scaffold Next.js frontend project (JS/JSX only)
- [ ] Scaffold Express backend project
- [ ] Implement User model + auth routes (signup, login, logout)
- [ ] Build JWT middleware + role guard
- [ ] Build home page with glassmorphism UI
- [ ] Build login + signup pages with form validation
- [ ] Build responsive Sidebar + Bottom navigation
- [ ] Set up Tailwind + design token system (`theme.js`)
- [ ] Build reusable component library (Button, Input, Card, Skeleton)
- [ ] Build sticky animated music player
- [ ] Build track upload form (Artist role)
- [ ] Build admin dashboard (approve/reject tracks, manage users)
- [ ] Build artist dashboard (track list, stats, upload)
- [ ] Build search page (tracks + artists)
- [ ] Implement likes system
- [ ] Implement playlists
- [ ] Add Framer Motion page transitions + hover animations
- [ ] Add skeleton loaders + toast notifications
- [ ] Add ownership confirmation on upload
- [ ] Add Terms + Privacy placeholder pages
- [ ] Performance: lazy loading, CDN usage, optimized rendering
- [ ] Write `.env.example` for both frontend and backend

---

*Last updated: Phase 2 complete — track upload system, Cloudinary integration, admin moderation, user management, and all dashboards connected to real data. Next: likes, playlists, and global player state.*
