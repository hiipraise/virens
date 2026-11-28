# Virens — Frontend-Only Visual Discovery Platform

Virens is a polished creator-centric visual discovery app that runs entirely in the browser. It has no API server, database, authentication provider, payment gateway, cloud storage, or external data dependency.

The application ships with realistic mock creators, pins, collections, reports, notifications, ads, payments, uploads, and account flows. Runtime changes are stored in `localStorage`/`sessionStorage`, making the experience self-contained while still feeling like a production product prototype.

## Architecture

```
virens/
├── apps/
│   └── web/          — React 18 + Vite + TailwindCSS + Framer Motion
├── packages/
│   └── shared/       — Shared TypeScript constants and types
├── docker-compose.yml
├── TODO.md           — Audit findings and completion checklist
└── turbo.json        — Frontend-only Turborepo pipeline
```

## What “frontend-only” means here

- **Mock API adapter**: `apps/web/src/lib/api.ts` exposes the same helper interface the UI expects, but all routes resolve against local in-browser state.
- **Local sessions**: login, register, logout, and refresh are simulated with local state rather than cookies, JWTs, or an auth provider.
- **Client-side uploads**: uploaded files are previewed via browser object URLs and added to the local pin feed.
- **Simulated payments**: subscription, ad, and asset-purchase flows redirect to an internal callback URL and verify against locally-created payment records.
- **No remote assets**: seeded media and avatars are generated as inline SVG data URLs; fonts use system fallbacks.
- **No backend containers**: Docker Compose builds and serves only the static frontend.

## Quick Start

### Prerequisites

- Node 20+
- pnpm 9+ (`corepack enable` will pick up the pinned `packageManager` version)

### Install

```bash
pnpm install
```

### Develop

```bash
pnpm dev:web
```

Open <http://localhost:3000>.

### Build

```bash
pnpm build:web
```

### Preview the production build

```bash
pnpm --filter @virens/web preview
```

### Docker

```bash
docker compose up --build
```

The static app is served on <http://localhost:3000>.

## Demo Accounts

Any email/password can be used because authentication is simulated. Useful seeded usernames/emails include:

| Role | Username | Email |
| --- | --- | --- |
| Superadmin | `nova` | `nova@virens.local` |
| Creator | `miralens` | `miralens@virens.local` |
| Creator | `kaiworks` | `kaiworks@virens.local` |
| Creator | `amastudio` | `amastudio@virens.local` |
| User | `guest` | `guest@virens.local` |

Sign in as `nova` to reach the admin dashboard, moderation queue, report triage, and user management.

## Demo walkthrough

Every step below works in the browser with no backend. This is the intended end-to-end tour.

1. **Browse** — the feed (For You / Trending / Latest), tag filters, Explore and Search all load from seeded data.
2. **Sign in** — use any of the demo emails with any password; the session is remembered locally.
3. **Upload** — `/upload`, drop an image, add a title and tags, then publish. You land on the new pin. Photos are downscaled and stored in the browser, so they survive a refresh; videos and GIFs keep a session-only blob URL.
4. **Engage** — like, save, repost, comment and reply, follow a creator, then save a pin into a new collection from the save dialog.
5. **Manage your account** — edit your profile from your own page, or use `/settings` for privacy, notification preferences, password and payout details.
6. **Subscribe** — `/subscribe` → simulated ₦700 checkout → confirmation screen, and your plan shows as active in Settings.
7. **Advertise** — `/ads` → Create Ad → fill the campaign → simulated ₦200 payment → the campaign appears in your list.
8. **Moderate** — sign out, sign in as `nova@virens.local`, open `/admin`: approve or remove flagged pins, resolve reports, and verify/ban users.
9. **Start over** — clear the storage keys under [State Reset](#state-reset) to return to seeded data.

Payments, subscriptions and payouts are simulated in the browser. There is no gateway, no card is stored, and no money moves.

## Feature Set

- Responsive discovery feed with For You, Trending, Latest, tags, infinite paging, and masonry layout.
- Pin details, related content, comments and replies, likes, saves, reposts, shares, and simulated downloads.
- Creator profiles with pins, liked pins, reposts, and collections, plus a working collection-creation flow.
- Local uploads with metadata, commerce flags, watermark/protection flags, and mock media handling.
- Collections, notifications, reports, profile editing, payout details, ad campaigns, subscription and asset-purchase flows.
- Settings for profile, privacy, notification preferences, password change, and account deletion.
- Admin dashboard, content moderation queue, report resolution, ads, revenue, and user management (verify, ban, unban).

## Quality Gates

```bash
pnpm type-check   # TypeScript, no emit
pnpm lint         # ESLint
pnpm build:web    # Production build
```

All three pass on the current tree. See `TODO.md` for the audit that produced this state.

## State Reset

To reset the app to seeded data, clear site data for the app origin or remove these browser storage keys:

- `virens.frontend.state.v2`
- `virens.frontend.session`
- `virens.pendingAdDraft`
- `virens.notificationPrefs`

## Configuration

The app needs no environment variables. `apps/web/.env.example` lists the optional cosmetic values only.

## License

MIT © Virens
