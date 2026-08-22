# MoneyAI — Web + PWA

A responsive, installable Progressive Web App rebuild of the **MoneyAI** Android
app (Jetpack Compose / Material 3). Same three destinations — **Chat**,
**Dashboard**, **Calendar** — redesigned for mobile, tablet, and desktop, and
installable from the browser.

> **Design note:** no reference screenshot was provided alongside the Android
> source, so the visual direction was carried over from the Android app's own
> design tokens (dark navy surfaces, blue→cyan gradient accent used sparingly,
> category color-coding) and adapted for responsive web layouts. If you have a
> reference image, share it and the UI can be re-directed to match.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

No environment variables are required to run the app — it works fully offline
against local sample/seed data, exactly like the Android source project ("No
API keys, no backend"). See [Wiring a real backend](#wiring-a-real-backend)
below if you want to connect one.

## Android → Web mapping

| Android screen/feature | Web equivalent | Notes |
|---|---|---|
| `ChatScreen.kt` | `src/pages/ChatPage.tsx` + `src/components/chat/*` | Chat bubbles, spending-summary card, thinking indicator, suggestion chips, input bar |
| `DashboardScreen.kt` | `src/pages/DashboardPage.tsx` + `src/components/dashboard/*` | Balance card, budget card, categories, AI insight — reflows into a multi-column grid on desktop |
| `CalendarScreen.kt` | `src/pages/CalendarPage.tsx` + `src/components/calendar/*` | Month grid, day markers, transaction list, empty state |
| `MoneyAIApp.kt` bottom nav | `src/components/layout/BottomNav.tsx` (mobile) + `src/components/layout/Sidebar.tsx` (desktop) | Bottom tabs below `md:`, a persistent sidebar above it |
| `Components.kt` (`OnDeviceBadge`, `GradientHairline`, `SectionLabel`, `ThinProgressBar`) | `src/components/ui/*` | 1:1 ports |
| `data/Models.kt` | `src/types/index.ts` | Same shapes, TypeScript |
| Hardcoded sample state (`seedMessages()`, `categories`, `buildAugust2026()`, `transactionsForDay()`) | `src/data/seed.ts` | Same sample data |
| No backend / no local storage (ephemeral Compose state) | `src/services/storage.ts` (localStorage) + `src/services/api.ts` (placeholder REST client) | Web version persists chat + transactions across reloads via localStorage — closest web equivalent to durable state; `api.ts` is wired but inert until `VITE_API_BASE_URL` is set |
| Calendar FAB (`onAddTransaction` — empty callback in source) | `src/components/calendar/AddTransactionModal.tsx` | Implemented as a real, working form since a no-op button doesn't make sense as a standalone website |
| N/A | Install banner, offline banner, update banner | Web-only additions — see [PWA features](#pwa-features) |

Nothing from the Android source was dropped. The one addition beyond a literal
port is a working Add Transaction form, because the Android version's FAB was
an intentionally-empty demo hook (`onAddTransaction: () -> Unit = {}`), and a
web deliverable needs the button to do something.

## Responsive behavior

- **< 768px (mobile):** bottom tab bar, single-column stacked cards, full-width modal sheet for Add Transaction.
- **768–1023px (tablet):** sidebar navigation appears, dashboard cards start reflowing into 2 columns.
- **≥ 1024px (desktop):** persistent sidebar, dashboard grid up to 3 columns, wider content max-widths, modal centers instead of sheeting from the bottom.

## PWA features

- **`public/manifest.webmanifest`** — name, icons (192/512/maskable), theme
  colors, `display: standalone`, app shortcuts to each of the three screens.
- **`public/sw.js`** — hand-written service worker (no build plugin, so it's
  easy to read/audit):
  - Precaches the app shell on install.
  - Network-first for navigations, falling back to the cached shell and then
    `public/offline.html` when there's no network and nothing cached.
  - Cache-first (populated at runtime) for hashed build assets, since their
    filenames change every build.
  - Never caches `/api/*` requests.
- **Install banner** (`src/components/layout/InstallBanner.tsx`) — listens for
  `beforeinstallprompt` and shows an in-app "Install" button; dismissible.
- **Offline banner** — shows when `navigator.onLine` goes false.
- **Update banner** — shows when a new service-worker build is waiting, with a
  one-click reload.

To verify the PWA after a production build, serve `dist/` over HTTPS (or
`localhost`) — service workers won't register otherwise — and check
Lighthouse's PWA audit or your browser's install icon in the address bar.

## Wiring a real backend

The Android source ships with no backend, so this project doesn't invent one.
When you're ready to connect a real API:

1. Set `VITE_API_BASE_URL` in `.env.local` (see `.env.example`).
2. Replace the bodies of the functions in `src/services/chatService.ts` and
   `src/services/transactionService.ts` with calls to `request()` from
   `src/services/api.ts` — the function signatures are already shaped like a
   real request/response cycle.
3. `src/services/api.ts` already attaches a bearer token from
   `localStorage['moneyai:auth_token']` if present, and throws a typed
   `ApiError` you can catch to drive loading/error/empty states.

Never put real API keys or secrets in frontend source — only in
`VITE_`-prefixed env vars for values that are safe to ship to the browser, or
behind your backend for anything that isn't.

## Project structure

```
src/
  components/
    layout/     AppShell, Sidebar, BottomNav, banners
    chat/       Chat-specific UI
    dashboard/  Dashboard-specific UI
    calendar/   Calendar-specific UI
    ui/         Shared primitives (badges, progress bars, labels)
  pages/        One component per route
  hooks/        useOnlineStatus, useInstallPrompt, useServiceWorker
  contexts/     ToastContext (app-wide feedback)
  services/     storage.ts, api.ts, chatService.ts, transactionService.ts
  data/         seed.ts (sample/demo data)
  types/        Shared TypeScript types
  utils/        categoryColors.ts, categoryIcons.ts
public/
  manifest.webmanifest
  sw.js
  offline.html
  icons/
```

## Built With
* [React](https://reactjs.org/)
* [TypeScript](https://www.typescriptlang.org/)
* [Vite](https://vitejs.dev/)
* [Tailwind CSS](https://tailwindcss.com/)
* [Dexie.js](https://dexie.org/)
* [Supabase](https://supabase.com/)

## AI Architecture

FinanceFlow isolates AI natural language interpretation from hard deterministic financial math:

React PWA
 ↓
chatService
 ↓
aiService
 ↓
Supabase Edge Function
 ↓
AI Provider
 ↓
Structured JSON
 ↓
Validation
 ↓
Confirmation
 ↓
Dexie
 ↓
Sync Queue
 ↓
Supabase

**Why does deterministic math live outside the LLM?**
LLMs are excellent at parsing intents ("I spent 500 on lunch") but unreliable at adding floats over hundreds of transactions or preserving strong ACID constraints. FinanceFlow routes conversational requests to the AI but performs all mathematical aggregations (e.g., getting total balance) directly in Dexie locally, passing only aggregated facts to the AI context. This preserves privacy and ensures exactly 100% mathematical accuracy.

## Deployment

The project is a static build (`npm run build` → `dist/`) and deploys to any
static host. A few notes specific to each:

### Vercel
- Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
- No extra config needed — `vercel.json` isn't required for a single-page app on Vercel's default Vite preset.

### Netlify
- Build command `npm run build`, publish directory `dist`.
- Add a `_redirects` file (or `netlify.toml` redirect rule) so client-side
  routes resolve on refresh:
  ```
  /*  /index.html  200
  ```

### Cloudflare Pages
- Build command `npm run build`, output directory `dist`.
- Add a `_redirects` file identical to the Netlify one above (Pages supports the same syntax) for SPA fallback routing.

### Firebase Hosting
- `firebase init hosting`, set public directory to `dist`, and answer **yes**
  to "configure as a single-page app" (this sets up the SPA rewrite for you).
- `firebase deploy`.

**Whichever host you pick:** serve over HTTPS (all of the above do this by
default) so the service worker and install prompt work, and make sure your
host serves `manifest.webmanifest` with a JSON content type (most do
automatically based on the `.webmanifest` extension).

## What wasn't reproduced 1:1

- The Android app's `LockedDataPill` component (`Components.kt`) exists in
  source but isn't used anywhere in the three screens shipped — it wasn't
  ported since nothing renders it in the original either.
- Compose's screen-transition animations were re-expressed as CSS
  transitions/keyframes (`animate-fade-in-up`, `animate-scale-in`,
  `animate-thinking-bounce` in `tailwind.config.js`) rather than ported
  literally, since Compose's animation APIs don't have a direct web analog —
  the visual effect (fade/scale-in on new items) is preserved.
