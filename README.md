# Debatium App

React frontend for the Debatium debate sparring platform. Connects to [debatium-core](../debatium-core/) backend.

## Architecture

```
src/
├── App.tsx                    # Router + QueryClientProvider + lazy loading
├── main.tsx                   # React entry point
│
├── layouts/                   # Layout wrappers
│   ├── ProtectedLayout.tsx    #   JWT auth guard (redirects to /login)
│   └── RootLayout.tsx         #   Navbar + CreateSparModal + <Outlet/>
│
├── pages/                     # Route pages (lazy loaded)
│   ├── LoginPage.tsx          #   Login with branding panel
│   ├── RegisterPage.tsx       #   Register with confirm password
│   ├── SetupPage.tsx          #   Profile setup (fetches user profile)
│   ├── DashboardPage.tsx      #   Spar discovery + management
│   └── NotFoundPage.tsx       #   404 page
│
├── forms/                     # Form components
│   ├── LoginForm.tsx          #   Email/password login
│   └── RegisterForm.tsx       #   Registration with validation
│
├── components/                # Reusable UI
│   ├── Dashboard.tsx          #   Tabs + filters + paginated card grid
│   ├── MatchCard.tsx          #   Spar card (join/leave/cancel/requests)
│   ├── CreateSparModal.tsx    #   Create spar form (useMutation)
│   ├── BasicInfo.tsx          #   Profile form with avatar picker
│   ├── Experience.tsx         #   Tournament entry management
│   ├── AlertBadge.tsx         #   Info/error/confirm notifications
│   └── LazyLoader.tsx         #   Suspense fallback spinner
│
├── services/                  # API client layer
│   ├── api-client.ts          #   Fetch wrapper, JWT management, auto-refresh
│   ├── auth-api.ts            #   login, logout, register
│   ├── profile-api.ts         #   getProfile, updateProfile
│   └── spars-api.ts           #   All spar CRUD operations
│
├── stores/
│   └── userStore.ts           #   Reactive user profile store
│
├── hooks/
│   └── useUser.ts             #   React hook for user store
│
├── types/index.ts             #   Shared TypeScript types
│
└── utils/
    ├── apiMappers.ts          #   API ↔ display format converters
    └── sparMappers.ts         #   Raw API → MatchCard data mapper
```

## Prerequisites

- Node.js 18+
- [debatium-core](../debatium-core/) running on port 4000

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app starts at **http://localhost:5173**.

Make sure `debatium-core` is running first:
```bash
cd ../debatium-core
npm run dev
```

## Route Structure

| Path | Auth | Layout | Description |
|------|------|--------|-------------|
| `/` | -- | -- | Redirects to `/dashboard` or `/login` |
| `/login` | Public | None | Login page |
| `/register` | Public | None | Registration page |
| `/setup` | Protected | Navbar | Profile setup |
| `/dashboard` | Protected | Navbar | Spar discovery + management |
| `*` | -- | None | 404 page |

## Key Features

### Authentication Flow
1. Login/Register stores JWT tokens in `localStorage`
2. `ProtectedLayout` checks tokens, auto-refreshes if expired
3. `api-client.ts` attaches `Bearer` header to all requests
4. On 401, auto-refreshes via `POST /auth/refresh`
5. Logout clears tokens + user store

### Data Fetching (React Query)
- Dashboard uses `useQuery` for 3 spar lists (discover, my, history)
- CreateSparModal uses `useMutation` with `invalidateQueries(["spars"])` for auto-refetch
- Stale time: 30 seconds
- Refresh button manually invalidates all spar queries

### Color Theme

Defined in `src/index.css` using Tailwind v4 `@theme`:

| Name | Colors | Usage |
|------|--------|-------|
| `primary` | Pink/Magenta (#FAEDF5 → #3A132F) | Brand, buttons, text |
| `secondary` | Blue/Steel (#DCECF5 → #0C161B) | Debater badges, info |
| `accent` | Green/Lime (#C9E491 → #0F1207) | Success, confirmations |
| `neutral` | Gray (#F1F0F1 → #242123) | Borders, muted text |

Usage: `bg-primary-300`, `text-secondary-400`, `border-neutral-200`, etc.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 5173) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## API Connection

The frontend connects to `http://localhost:4000` (configured in `src/services/api-client.ts`).

Backend API docs: **http://localhost:4000/docs** (Swagger UI)
