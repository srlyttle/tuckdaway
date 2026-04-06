# CLAUDE.md - Tuckdaway

## Project Overview

Tuckdaway is a personal content-saving mobile app — a fast, minimalist replacement for Google Keep. Users save links and notes (primarily from social media via the share sheet), categorise them with labels and personal contexts (e.g. "Golf Practice", "Gym Training"), and retrieve them quickly. A "Still Relevant?" swipe flow surfaces old items for review to keep the feed clean.

The app is local-first using SQLite. Cloud sync via Supabase is planned for Phase 3.

## Tech Stack

- **Framework:** Expo SDK 54 with Expo Router v4 (file-based routing), managed workflow
- **Language:** TypeScript 5.9 (strict mode)
- **UI:** React Native 0.81 + NativeWind 4 (TailwindCSS **v3** for React Native)
- **State Management:** Zustand
- **Database:** expo-sqlite + Drizzle ORM (local SQLite with WAL mode and FTS5)
- **Notifications:** expo-notifications (local push only, no backend)
- **Node:** 22 (see .nvmrc)

## Project Structure

```
app/                          # Expo Router file-based routing
├── _layout.tsx               # Root layout — DB init, seed, status bar
├── (tabs)/                   # Tab navigator group
│   ├── _layout.tsx           # Tab bar (Home, Add, Settings)
│   ├── index.tsx             # Home feed
│   ├── add.tsx               # Redirects to /add modal
│   └── settings.tsx          # Labels, contexts, archive
├── add.tsx                   # Save sheet modal
└── item/
    └── [id].tsx              # Item detail (inline edit)

src/
├── db/
│   ├── schema.ts             # Drizzle schema (items, labels, contexts, item_labels)
│   ├── client.ts             # SQLite init, FTS5 setup, triggers
│   └── seed.ts               # Dev seed data (5 items, 3 contexts, 5 labels)
├── store/                    # Zustand stores
├── components/               # Shared UI components
└── utils/
    └── id.ts                 # newId() via expo-crypto, now()

scripts/
└── import-keep.mjs           # One-time Google Keep → seed.sql import script
```

## Commands

```bash
npx expo start                           # Start dev server
npx expo start --ios --localhost         # iOS simulator (use --localhost if IP times out)
npx expo start --ios                     # iOS on device
eas build --platform ios --profile preview    # Build for TestFlight
eas submit --platform ios --latest            # Submit to TestFlight
npx tsc --noEmit                         # Type check
node scripts/import-keep.mjs <path>      # Import Google Takeout Keep folder → scripts/seed.sql
```

## Database Schema

SQLite database (`tuckdaway.db`) with WAL mode and foreign keys enabled. ORM: Drizzle.

| Table | Purpose |
|-------|---------|
| `items` | Core saved content — title, url, text_content, context_id, reminder_at, is_archived, last_reviewed_at |
| `labels` | Reusable user-defined tags |
| `contexts` | Personal activity contexts (e.g. "Golf Practice") — one per item, exclusive |
| `item_labels` | Many-to-many join: items ↔ labels |
| `items_fts` | FTS5 virtual table for full-text search on title + text_content |

Key indexes: `items.created_at DESC`, `items.is_archived`, `items.reminder_at`, `items.last_reviewed_at`.

FTS5 triggers (`items_fts_insert`, `items_fts_update`, `items_fts_delete`) keep the virtual table in sync automatically.

## Coding Conventions

### Naming

- **Database columns:** `snake_case` (matching SQLite) — e.g., `text_content`, `is_archived`, `context_id`
- **Drizzle schema fields:** `camelCase` mapped to `snake_case` — e.g., `textContent: text("text_content")`
- **TypeScript interfaces/types:** `PascalCase` — e.g., `Item`, `Label`, `ItemWithRelations`
- **Functions/variables:** `camelCase` — e.g., `saveItem`, `archiveItem`, `seedIfNeeded`
- **Constants:** `UPPER_SNAKE_CASE`

### TypeScript Patterns

- Strict mode is enabled — do not use `any`
- SQLite booleans stored as integers (0/1) — `isArchived: int("is_archived")` typed as `number` in schema
- Timestamps stored as Unix milliseconds (integer), not ISO strings
- `ItemWithRelations` extends `Item` with `labels: Label[]` and `context: Context | null`
- Path alias: `@/*` maps to `./src/*`

### State Management

- Zustand stores use `create<T>((set, get) => ({...}))` pattern
- Store actions call Drizzle query functions directly
- No global item list state — query SQLite per screen to avoid stale data with large datasets

### UI Patterns

- Expo Router for navigation with `(tabs)` layout group
- Theme is **dark only** — do not add light mode variants
- Colour tokens (defined in `tailwind.config.js`):
  - `bg-background` → `#0F0F0F`
  - `bg-surface` → `#1A1A1A`
  - `border-border` → `#2A2A2A`
  - `text-accent` / `bg-accent` → `#6C63FF`
  - `text-text-primary` → `#F0F0F0`
  - `text-text-muted` → `#888888`
- Always use `SafeAreaView` for screen roots
- Use NativeWind `className` props — avoid inline `style` objects unless unavoidable
- No loading spinners on the save flow — it must feel instant

### Database Patterns

- Drizzle client is a singleton exported from `src/db/client.ts`
- Schema types exported from `src/db/schema.ts` — use them, do not redefine
- FTS5 search: `SELECT id FROM items_fts WHERE items_fts MATCH ?` then fetch full items by ID
- Archive = set `is_archived = 1`, never hard-delete from the active flow
- Still Relevant? threshold: items where `last_reviewed_at IS NULL AND created_at < now - 30 days`, or `last_reviewed_at < now - 30 days`
- IDs generated via `newId()` from `src/utils/id.ts` (uses `expo-crypto`)

## Build Configuration

- **EAS Build** profiles: `development`, `preview`, `production`
- iOS bundle ID: `com.srlyttle.tuckdaway`
- Android package: `com.srlyttle.tuckdaway`
- App Group (for future share extension): `group.com.srlyttle.tuckdaway`
- New Architecture enabled
- Dark splash screen: `#0F0F0F`

## Git & Branches

- When creating branches, prefix with `cc/` to indicate Claude Code created them
- When working on a GitHub issue, use `cc/issue-{number}-short-description`
- Use the `gh` CLI to interact with GitHub

## Pull Requests

- Always use the `gh` CLI to create PRs after pushing a branch
- PR titles should be concise
- PR descriptions should list what changed and reference the issue number if applicable
- Before creating a PR, always bump the app version in `app.json`:
  - Increment the patch version (e.g. `1.0.0` → `1.0.1`)
  - Commit the version bump with message: `bump version to x.x.x`

## Versioning

- Version lives in `app.json` under `expo.version`
- Semantic versioning: patch bumps for fixes/features, minor for significant milestones
- Always bump when creating a PR deployed to TestFlight

## Phase Scope Reminders

- **Phase 1 (current):** Local SQLite only. No auth, no Supabase, no share extension, iOS only.
- **Phase 2:** Share extension (expo-share-extension), Android.
- **Phase 3:** Supabase sync, web app (Next.js).

Do not introduce Supabase, auth, or share extension code until the relevant phase begins.
