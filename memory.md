# Soundlit — Project Memory

> Single source of truth. Update after every session.
> When cloning to a new machine, read this file first before touching any code.

---

## What is Soundlit?
A fullstack music streaming web app built by Daniel Ogue.
- **Frontend:** Next.js 14 (App Router), Tailwind CSS, Framer Motion, TanStack React Query
- **Backend:** Node.js + Express, MongoDB (Mongoose), JWT auth (httpOnly cookies), Cloudinary for media
- **Language:** JavaScript only — `.js` and `.jsx` throughout, no TypeScript

---

## Ports
- **Frontend:** http://localhost:3001 (runs on port 3001, NOT 3000)
- **Backend:** http://localhost:5001 (runs on port 5001, NOT 5000)

---

## How to Run

### Backend
```bash
cd "C:\Users\user\3D Objects\Dan\Soundlit\SoundLit\backend"
npm install
npm run dev
```
Runs on: http://localhost:5001
Look for: `🎵 Soundlit server running on port 5001` + `✅ MongoDB connected`

### Frontend
```bash
cd "C:\Users\user\3D Objects\Dan\Soundlit\SoundLit\frontend"
npm install
npm run dev
```
Runs on: http://localhost:3001
First compile is slow (~2-3 min). Subsequent loads are fast.

### IMPORTANT: Paths with spaces need quotes in CMD
```cmd
cd "C:\Users\user\3D Objects\Dan\Soundlit\SoundLit\backend"
```

---

## Environment Variables

### backend/.env (must be created — real values below)
```
MONGO_URI=mongodb+srv://DanielOgue:Readytoearn%4012@cluster0.irc5u1s.mongodb.net/soundlit?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=codewithdan001_secretcode
CLOUDINARY_CLOUD_NAME=dgwwxuvsp
CLOUDINARY_API_KEY=434781923736814
CLOUDINARY_API_SECRET=PvNwFF2kb2Pj99KBg_LMhQY6UA4
FRONTEND_URL=http://localhost:3001
PORT=5001
NODE_ENV=development
```
Note: The `@` in the MongoDB password is URL-encoded as `%40` — intentional and required.

### frontend/.env.local (must be created)
```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

---

## Project Structure

```
SoundLit/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js       — Cloudinary SDK setup + multer storage
│   │   └── db.js               — MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js   — signup, login, logout, getMe
│   │   ├── trackController.js  — upload, get, approve, reject, delete, play, like, liked
│   │   └── userController.js   — getUsers, changeRole, removeUser, getRecentlyPlayed
│   ├── middleware/
│   │   ├── authMiddleware.js   — protect(), restrictTo(), optionalAuth()
│   │   ├── errorHandler.js     — global Express error handler
│   │   └── rateLimiter.js      — 10 req/15min on auth routes
│   ├── models/
│   │   ├── User.js             — name, email, password, role, recentlyPlayed[]
│   │   ├── Track.js            — title, genre, audioUrl, coverUrl, artist, status, plays, likes, likedBy[]
│   │   └── Playlist.js         — name, owner, tracks[]
│   ├── routes/
│   │   ├── authRoutes.js       — POST /signup /login /logout, GET /me
│   │   ├── trackRoutes.js      — full CRUD + approve/reject/trending/my-tracks/like/liked
│   │   └── userRoutes.js       — admin user management + GET /me/recently-played
│   ├── services/
│   │   ├── authService.js      — signupUser, loginUser (bcrypt + JWT)
│   │   ├── trackService.js     — createTrack, getApprovedTracks, toggleLike, getLikedTracks, etc.
│   │   └── userService.js      — getAllUsers, changeUserRole, deleteUser, recordRecentlyPlayed, getRecentlyPlayed
│   ├── utils/
│   │   ├── logger.js           — Winston structured JSON logger
│   │   └── response.js         — sendSuccess / sendError helpers
│   ├── .env                    — REAL credentials (gitignored)
│   ├── .env.example            — template with placeholder values
│   ├── package.json            — dev script uses npx nodemon
│   └── server.js               — Express entry point
│
├── frontend/
│   ├── app/
│   │   ├── layout.jsx          — RootLayout: Providers + SidebarNav + PlayerBar + BottomNav
│   │   ├── page.jsx            — Home dashboard (cinematic hero, trending, recently played, liked, new releases)
│   │   ├── providers.jsx       — QueryClientProvider + PlayerProvider
│   │   ├── globals.css         — Tailwind base + glass/gradient/skeleton/eq/waveform utilities
│   │   ├── login/page.jsx      — Login form
│   │   ├── signup/page.jsx     — Signup form with role selection
│   │   ├── dashboard/page.jsx  — Artist dashboard (tracks + stats + delete)
│   │   ├── admin/page.jsx      — Admin panel (approve/reject/users/stats)
│   │   ├── upload/page.jsx     — Track upload form (artist only)
│   │   ├── search/page.jsx     — Debounced track search
│   │   ├── playlists/page.jsx  — Playlists page (UI placeholder)
│   │   ├── profile/page.jsx    — User profile + logout
│   │   ├── library/liked/page.jsx — Liked songs (real data from backend)
│   │   ├── terms/page.jsx      — Terms of Service (placeholder)
│   │   └── privacy/page.jsx    — Privacy Policy (placeholder)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SidebarNav.jsx  — Desktop sidebar (sectioned, animated active pill, mini player, profile card)
│   │   │   └── BottomNav.jsx   — Mobile bottom nav (animated active pill)
│   │   ├── player/
│   │   │   └── PlayerBar.jsx   — Floating player (connected to PlayerContext, dynamic album color, waveform)
│   │   ├── track/
│   │   │   ├── TrackCard.jsx       — Compact list card (real like button via useLike hook)
│   │   │   ├── FeaturedTrackCard.jsx — Large square card for carousels (real like button)
│   │   │   └── TrackStatusBadge.jsx  — pending/approved/rejected badge
│   │   ├── dashboard/
│   │   │   ├── HeroSection.jsx  — Cinematic personalized hero (animated orbs, waveform, greeting)
│   │   │   └── SectionHeader.jsx — Reusable section header with icon + "See all" link
│   │   └── ui/
│   │       ├── Button.jsx      — primary/secondary/ghost variants + loading spinner
│   │       ├── GlassCard.jsx   — glassmorphism card wrapper
│   │       ├── Input.jsx       — label + error + icon input
│   │       └── Skeleton.jsx    — shimmer skeleton + TrackCardSkeleton
│   ├── context/
│   │   └── PlayerContext.jsx   — Global player state (playTrack, togglePlay, seekTo, setVolume, skipNext/Prev, accentColor)
│   ├── hooks/
│   │   ├── useAuth.js          — React Query /auth/me, returns user/isLoggedIn/isLoading
│   │   ├── usePlayer.js        — re-exports from PlayerContext
│   │   └── useLike.js          — optimistic like/unlike toggle with React Query
│   ├── lib/
│   │   ├── api.js              — Axios instance (withCredentials, interceptors, authApi/tracksApi/usersApi)
│   │   └── theme.js            — Design tokens (colors, gradients, glass)
│   ├── jsconfig.json           — Path alias @/* → ./* (REQUIRED for imports)
│   ├── next.config.js          — images.domains: ['res.cloudinary.com']
│   ├── tailwind.config.js      — extends theme with Soundlit design tokens
│   └── package.json            — dev runs on port 3001
│
├── .kiro/specs/soundlit/
│   ├── requirements.md
│   ├── design.md
│   └── .config.kiro
│
└── memory.md                   — THIS FILE
```

---

## API Routes

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user, returns JWT cookie |
| POST | `/api/auth/login` | Login, returns JWT cookie |
| POST | `/api/auth/logout` | Clears JWT cookie |
| GET  | `/api/auth/me` | Get current user (protected) |

### Tracks
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/tracks` | Public | Get all approved tracks (`?genre=`, `?search=`, `?limit=`, `?page=`) |
| GET | `/api/tracks/trending` | Public | Get trending tracks sorted by play count |
| GET | `/api/tracks/liked` | Auth | Get all tracks liked by current user |
| POST | `/api/tracks/liked-status` | Auth | Check which track IDs are liked by current user |
| GET | `/api/tracks/my-tracks` | Artist | Get authenticated artist's own tracks |
| GET | `/api/tracks/:id` | Public | Get single track by ID |
| POST | `/api/tracks/:id/play` | Optional auth | Increment play count + record recently played |
| POST | `/api/tracks/:id/like` | Auth | Toggle like/unlike |
| POST | `/api/tracks` | Artist | Upload new track (multipart/form-data) |
| DELETE | `/api/tracks/:id` | Artist/Admin | Delete a track |
| GET | `/api/tracks/admin/pending` | Admin | Get all pending tracks |
| GET | `/api/tracks/admin/all` | Admin | Get all tracks (any status) |
| PATCH | `/api/tracks/:id/approve` | Admin | Approve a pending track |
| PATCH | `/api/tracks/:id/reject` | Admin | Reject a pending track |

### Users
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me/recently-played` | Auth | Get current user's recently played tracks |
| GET | `/api/users` | Admin | List all users |
| PATCH | `/api/users/:id/role` | Admin | Change a user's role |
| DELETE | `/api/users/:id` | Admin | Delete a user account |

---

## Database Schema

### User
```js
{
  name:      String,   // required
  email:     String,   // required, unique
  password:  String,   // bcrypt hashed, select: false
  role:      String,   // 'user' | 'artist' | 'admin'
  recentlyPlayed: [{ track: ObjectId, playedAt: Date }],  // last 20, deduped
  createdAt: Date,
}
```

### Track
```js
{
  title:       String,
  genre:       String,
  audioUrl:    String,   // Cloudinary URL
  coverUrl:    String,   // Cloudinary URL
  artist:      ObjectId, // ref: User
  status:      String,   // 'pending' | 'approved' | 'rejected'
  plays:       Number,
  likes:       Number,
  likedBy:     [ObjectId], // ref: User — array of users who liked
  ownershipConfirmed: Boolean,
  createdAt:   Date,
}
```

### Playlist (model exists, UI is placeholder)
```js
{
  name:    String,
  owner:   ObjectId,
  tracks:  [ObjectId],
  createdAt: Date,
}
```

---

## Roles
- `user` — listener (default on signup)
- `artist` — can upload tracks, access /dashboard and /upload
- `admin` — can approve/reject tracks, manage users, access /admin

### How to make yourself admin
1. Go to MongoDB Atlas → Browse Collections → soundlit → users
2. Find your document → edit → change `role` to `"admin"`
3. Log out and back in (JWT needs refresh)
4. Admin Panel appears in sidebar at /admin

---

## Design System
- Background: `#060608`
- Primary: `#7c3aed` (violet)
- Secondary: `#4f46e5` (indigo)
- Accent: `#ec4899` (pink)
- Text primary: `#e8eaf0`
- Text secondary: `rgba(255,255,255,0.4)`
- Glass: `rgba(255,255,255,0.035)` + `backdrop-filter: blur(24px)`
- Font: Inter (variable weight)

### CSS Utilities (globals.css)
- `.glass`, `.glass-md`, `.glass-dark`, `.glass-sidebar` — surface variants
- `.gradient-text`, `.gradient-text-warm`, `.gradient-text-fire` — text gradients
- `.btn-gradient` — purple→indigo gradient button with glow on hover
- `.glow-purple`, `.glow-blue`, `.glow-pink`, `.glow-amber` — box shadow glows
- `.skeleton` — shimmer loading animation
- `.eq-bar-1/2/3/4` — animated equalizer bars
- `.orb-drift`, `.orb-drift-2`, `.orb-drift-3` — floating gradient orb animations
- `.float` — gentle up/down float animation
- `.scroll-x` — horizontal scroll without scrollbar
- `.section-label` — uppercase tracking label style
- `.card-hover` — lift + shadow on hover
- `wave1–wave5` keyframes — waveform bar animations

---

## What's Working ✅
- Full auth flow (signup, login, logout, JWT cookie, /me endpoint)
- Role-based access (user/artist/admin)
- Track upload to Cloudinary (artist only)
- Admin moderation (approve/reject/delete tracks)
- Admin user management (change roles, delete users)
- Home dashboard (cinematic hero, trending carousel, new releases list, continue listening, mood tiles, activity stats)
- Likes system — toggle like/unlike, liked songs page, optimistic UI, real counts in hero + stats
- Recently played — tracked per user on every play, shown in "Continue Listening" section
- Global music player (PlayerContext) — plays real audio, skip next/prev, volume, seek
- Dynamic album color extraction — player progress bar tints to match cover art
- Search page (debounced)
- Artist dashboard (track list + stats)
- Responsive layout (SidebarNav desktop 220px, BottomNav mobile)
- Cinematic dark UI (animated orbs, waveform, glassmorphism)
- Framer Motion animations throughout
- Rate limiting on auth routes
- Structured Winston logging
- Standardized API response envelope

## What's Left 🔲
- **Playlists** — backend model exists, routes not built, UI is placeholder
- **Play count after 30s** — currently increments immediately on play, should wait 30s
- **Terms/Privacy** — placeholder pages, need real content
- **Artist public profile page** — no route exists yet
- **Track detail page** — no route exists yet
- **Signup terms checkbox** — requirement 31.4 not implemented

---

## Key Bugs Fixed
1. Route ordering — `/my-tracks`, `/admin/pending` moved before `/:id`
2. MongoDB URI `@` encoded as `%40`
3. Missing `jsconfig.json` for `@/` path aliases
4. Stale `.next` cache after deleting `queryClient.js`
5. QueryClient in module scope — moved inside `useState`
6. Redundant layout imports removed
7. `nodemon` not in PATH — fixed to use `npx nodemon`
8. Port conflicts — moved to 3001 (frontend) and 5001 (backend)
9. MongoDB Atlas IP whitelist — must add current IP when network changes

---

## External Services
- **MongoDB Atlas:** cluster0.irc5u1s.mongodb.net — database: `soundlit`
- **Cloudinary:** cloud name `dgwwxuvsp` — folders: `soundlit/audio`, `soundlit/covers`
- **GitHub:** https://github.com/codewithdan001-ui/Sound-Lit.git

---

## Setup on a New Machine
```bash
# 1. Clone
git clone https://github.com/codewithdan001-ui/Sound-Lit.git
cd Sound-Lit

# 2. Backend
cd backend
npm install
# Create .env with the values from the "Environment Variables" section above
npm run dev

# 3. Frontend (new terminal)
cd ../frontend
npm install
# Create .env.local with: NEXT_PUBLIC_API_URL=http://localhost:5001
npm run dev

# 4. Open http://localhost:3001
```

**Important on new machine:**
- Add your IP to MongoDB Atlas Network Access (cloud.mongodb.com → Network Access → Add IP)
- The `.env` and `.env.local` files are gitignored — recreate them from the values above

---

*Last updated: Likes system, recently played tracking, global player with dynamic album color, cinematic dashboard redesign all complete. Next: playlists.*
