# Virens — Audit & Completion Checklist

Audit performed on the current tree. Every item marked done was changed and then verified with
`pnpm type-check`, `pnpm lint`, and `pnpm build:web`, all of which pass.

## Baseline audit

| Area | Finding before this pass | Status |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` failed — `pnpm-lock.yaml` was out of sync with `apps/web/package.json`, which also broke the Docker build | Fixed |
| Lockfiles | `package-lock.json` and `pnpm-lock.yaml` both committed; the npm lock was stale and implied a second package manager | Fixed |
| TypeScript | 0 errors | Already healthy |
| ESLint | 0 errors | Already healthy |
| Production build | Succeeded, ~800 kB vendor chunk | Healthy |
| Explore page | Pagination was faked with `useQuery`; `hasNextPage`/`fetchNextPage` were always `undefined`, so infinite scroll never loaded page 2 | Fixed |
| Settings | Profile "Save Changes", private-account toggle, notification toggles, password form, delete account, cancel subscription and "Connect Mock Card Account" were inert | Fixed |
| Collections | "New Collection" button had no handler | Fixed |
| Pin detail | "Purchase Asset" button had no handler | Fixed |
| Admin content | Page was a placeholder card with no moderation data | Fixed |
| Admin users | "Ban" reused `isPrivate`, so banned accounts only looked private and could never be unbanned | Fixed |
| Ads manager | `CreateAdModal` was imported but never rendered, so "Create Ad" and "Create Campaign" did nothing | Fixed |
| Checkout | The mock API returned `/payment/callback` while the router only declared `/payments/callback`, so every subscription and ad payment ended on the 404 page | Fixed |
| Uploads | Uploaded media and avatars used blob URLs, which break as soon as the page refreshes | Fixed |
| Purchases | Paying for a paid download or an asset changed nothing; the flow ended at the confirmation screen | Fixed |
| Checkout | A single ad payment created two campaigns when React StrictMode ran the callback effect twice | Fixed |
| Following | Profile and pin follow buttons always started at "Follow" after a reload | Fixed |
| Dead code | A strict `--noUnusedLocals` pass found 24 unused imports/locals across components, plus an unused `MediaPlayer` prop | Removed |
| Mock API | `updateUserCounts()` added the live follower count to itself on every call, inflating follower totals | Fixed |
| Mock API | Removing content from the report queue did not change the reported pin's status | Fixed |
| Dependencies | 20 packages were declared but never imported (all Radix primitives, Swiper, embla, react-player, vike, date-fns, etc.) | Removed |
| Env template | `.env.example` advertised a Python API, Cloudinary and Paystack that do not exist in this app | Rewritten |
| Docker | Dockerfile ran `pnpm install --frozen-lockfile` without copying `pnpm-lock.yaml` | Fixed |

## Completion checklist

### Build & tooling
- [x] `pnpm install` resolves cleanly from the committed lockfile
- [x] TypeScript passes with no emit
- [x] ESLint passes
- [x] Production build succeeds
- [x] Dockerfile copies the lockfile it installs from
- [x] Single package manager (pnpm); stale `package-lock.json` removed
- [x] Unused dependencies removed and lockfile regenerated
- [x] `.env.example` matches the frontend-only architecture

### Discovery & feed
- [x] For You / Trending / Latest tabs
- [x] Tag filtering
- [x] Infinite scroll on the home feed
- [x] Infinite scroll on Explore (was broken)
- [x] Sensitive-content and AI-content toggles
- [x] Masonry layout with skeleton and empty states
- [x] Sponsored card insertion

### Pins, media & commerce
- [x] Pin detail with media, metadata and protection overlay
- [x] Like, save, repost, share, download actions
- [x] Comments, replies and comment likes
- [x] Save-to-collection with inline collection creation
- [x] Report content flow
- [x] Protected download rules (free / subscribers / paid / none)
- [x] Asset purchase starts a simulated checkout and lands on the payment callback
- [x] A completed purchase unlocks the paid download and marks the asset as purchased

### Profiles & social
- [x] Creator profiles with pins, liked, reposts and collections tabs
- [x] Follow / unfollow
- [x] Edit profile (name, bio, website, privacy, avatar)
- [x] Private-account view
- [x] Follower counts no longer inflate on recalculation
- [x] Empty states for profiles without collections

### Upload & collections
- [x] Upload with drag-and-drop, metadata, tags and commerce flags
- [x] Upload validation and progress feedback
- [x] Uploaded photos survive a reload; video/GIF previews are session-only
- [x] Collection list per creator
- [x] Collection creation from the collections page
- [x] Collection detail with its pins

### Account & settings
- [x] Profile save persists through the mock API
- [x] Privacy toggle persists
- [x] Notification preferences persist in the browser
- [x] Password change with client-side validation
- [x] Payout bank details save
- [x] Subscription status and cancellation
- [x] Account deletion with confirmation, then sign-out

### Monetisation
- [x] Subscription checkout and activation
- [x] Payment callback verification with success/error states
- [x] Ad campaign creation with simulated ad payment
- [x] Ads manager with campaign stats
- [x] Ads Manager opens the campaign modal from both CTAs
- [x] Payout details

### Admin
- [x] Dashboard with revenue chart and platform stats
- [x] Content moderation queue (flagged / published / removed) with approve and remove
- [x] Report triage; removing content now removes the pin
- [x] User management with verify, ban and unban
- [x] Ads and revenue views

### Access, routing & resilience
- [x] Protected routes redirect to login
- [x] Admin routes restricted by role
- [x] Lazy-loaded routes with a shared loader
- [x] 404 page
- [x] Per-page document titles and meta tags
- [x] Local state survives reload and reseeds when corrupted

## Intentionally out of scope

These are product decisions for a frontend-only demo, not unfinished work:

- No real authentication, database, file storage or payment processing.
- Seeded media are generated SVG placeholders rather than photography.
- Password change and account deletion operate only on local browser state.
- Notification delivery is local; preferences are stored but do not send anything.

## If this ever becomes a real product

The demo already covers the full workflow, so none of this is needed to show it off. Production work would only be:

1. Replace the mock adapter in `apps/web/src/lib/api.ts` with a real API client, keeping the same method surface.
2. Move auth to a real provider and store sessions in httpOnly cookies.
3. Upload media to object storage and store signed URLs.
4. Swap the simulated checkout for a real payment provider.
5. Move the seeded data into a database.
