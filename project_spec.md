# Project Spec — Keeplike

A fast, minimalist mobile app for saving, categorising, and retrieving content — built to replace Google Keep.

---

## 1. Problem

Google Keep has become slow and clunky under heavy use (thousands of saved links and notes). Label management is buried, there is no concept of retrieval context ("show me golf tips when I'm at the range"), and the share sheet experience is not optimised for speed.

---

## 2. Goals

- Save a link or note in under 5 seconds from any app
- Categorise via labels and personal contexts with no friction
- Retrieve content quickly, filtered by label or context
- Stay fast with large datasets
- Import existing Google Keep data

---

## 3. Non-Goals (MVP)

- AI-assisted categorisation or summarisation
- Cloud sync (local-first for MVP; Supabase sync is post-MVP)
- Web app
- Collaboration or sharing between users
- Rich text / image attachments

---

## 4. User Stories

### Saving
- As a user, I can share a link from any app and it opens the save sheet in Keeplike
- As a user, I can type a title for the item
- As a user, I can select one or more existing labels or type a new one
- As a user, I can optionally assign a context (e.g. "golf practice")
- As a user, I can optionally set a time-sensitive reminder
- As a user, I can save in under 5 taps with no loading states

### Browsing & Retrieval
- As a user, I can view all saved items in reverse chronological order
- As a user, I can filter items by label
- As a user, I can filter items by context
- As a user, I can search across title and content
- As a user, I can open the original URL from any item

### Contexts
- As a user, I can define personal contexts during onboarding (e.g. "gym training", "golf practice")
- As a user, I can add or edit contexts later in settings

### Reminders
- As a user, I can attach a date/time reminder to any item
- As a user, I receive a push notification at the reminder time with a link to the item

### Import
- As a user, I can import my Google Takeout Keep export (folder of JSON files) to seed the app with existing data

---

## 5. Product Requirements

### P0 — MVP
| # | Requirement |
|---|-------------|
| 1 | Share sheet extension registered for URLs and text |
| 2 | Save sheet: title input, label picker (multi-select + free text), context picker, optional reminder |
| 3 | Home feed: list of all items, newest first |
| 4 | Filter bar: filter by label or context |
| 5 | Full-text search across title and content |
| 6 | Item detail: displays title, URL (tappable), labels, context, reminder, created date |
| 7 | Onboarding: define initial contexts and labels |
| 8 | Settings: manage labels and contexts (add, rename, delete) |
| 9 | Google Takeout importer (in-app, select folder or zip) |
| 10 | Local push notifications for reminders |

### P1 — Post-MVP
| # | Requirement |
|---|-------------|
| 11 | Supabase cloud sync |
| 12 | Web app (same schema, shared Supabase backend) |
| 13 | Context-aware home screen widget |
| 14 | Archived / trashed items |
| 15 | Bulk label management |

---

## 6. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React Native (Expo SDK 52+, managed workflow) | Cross-platform, share extensions via config plugins, web later |
| Styling | NativeWind v4 (Tailwind CSS) | Fast styling, consistent design system |
| Local DB | expo-sqlite (SQLite) | Fast, on-device, no network dependency |
| ORM | Drizzle ORM | Type-safe SQL, great Expo SQLite support, lightweight |
| Navigation | Expo Router (file-based) | Natural fit with Expo, handles deep links |
| Notifications | expo-notifications | Local push, no backend required for MVP |
| State | Zustand | Minimal, no boilerplate |
| Import parsing | Built-in (JSON.parse) | Keep export is plain JSON, no library needed |
| Future sync | Supabase (post-MVP) | Postgres-backed, good RN SDK, auth included |

---

## 7. Data Model

```sql
-- Labels: reusable, user-defined tags
CREATE TABLE labels (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);

-- Contexts: places or activities defined by user (e.g. "golf practice")
CREATE TABLE contexts (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);

-- Items: the core saved content
CREATE TABLE items (
  id          TEXT PRIMARY KEY,
  title       TEXT,
  url         TEXT,
  text_content TEXT,
  reminder_at INTEGER,       -- unix timestamp, nullable
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);

-- Item ↔ Label (many-to-many)
CREATE TABLE item_labels (
  item_id  TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  label_id TEXT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, label_id)
);

-- Item ↔ Context (many-to-many)
CREATE TABLE item_contexts (
  item_id    TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  context_id TEXT NOT NULL REFERENCES contexts(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, context_id)
);

-- Indexes for fast filtering
CREATE INDEX idx_items_created_at ON items(created_at DESC);
CREATE INDEX idx_items_reminder_at ON items(reminder_at) WHERE reminder_at IS NOT NULL;
CREATE VIRTUAL TABLE items_fts USING fts5(id UNINDEXED, title, text_content);
```

---

## 8. Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Expo App (RN)                      │
│                                                      │
│  ┌──────────────┐   ┌──────────────────────────┐    │
│  │  Expo Router │   │   Share Extension (iOS/  │    │
│  │  (screens)   │   │   Android intent filter) │    │
│  └──────┬───────┘   └────────────┬─────────────┘    │
│         │                        │                   │
│  ┌──────▼────────────────────────▼─────────────┐    │
│  │              Zustand Store                   │    │
│  │  (labels, contexts, active filters)          │    │
│  └──────────────────────┬───────────────────────┘   │
│                         │                            │
│  ┌──────────────────────▼───────────────────────┐   │
│  │           Drizzle ORM (query layer)           │   │
│  └──────────────────────┬───────────────────────┘   │
│                         │                            │
│  ┌──────────────────────▼───────────────────────┐   │
│  │        expo-sqlite (on-device SQLite)         │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │        expo-notifications (reminders)         │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘

Post-MVP:
┌──────────────────────────────────────────┐
│  Supabase (Postgres + Auth + Realtime)   │
│  — sync layer, web app backend           │
└──────────────────────────────────────────┘
```

### Key architectural decisions
- **SQLite FTS5** virtual table for full-text search — no external search service
- **Share extension** runs in a separate process; communicates with the main app via a shared SQLite file (App Group on iOS, content provider on Android). Managed via `expo-share-extension` config plugin — no bare workflow required.
- **Drizzle migrations** version the schema; safe to run on every app launch
- **No global state for item lists** — query SQLite directly per screen to avoid stale data and memory bloat with large datasets
- **UUIDs** (nanoid) as primary keys — avoids collisions when future sync merges local and remote records

---

## 9. Screen Map

```
Onboarding (first launch only)
  └── Define contexts
  └── Define initial labels
  └── Import Google Keep (optional)

App (tab navigation)
  ├── Home (/)
  │     ├── Filter bar (labels / contexts)
  │     ├── Search bar
  │     └── Item list → Item Detail
  ├── Add (/add)  ← also opened by share extension
  │     ├── Title input
  │     ├── URL (pre-filled from share)
  │     ├── Label picker
  │     ├── Context picker
  │     └── Reminder picker
  └── Settings (/settings)
        ├── Manage labels
        ├── Manage contexts
        └── Import / Export
```

---

## 10. Google Takeout Import

Keep exports a ZIP containing one JSON file per note. The importer will:

1. Accept a folder path or ZIP file selected via `expo-document-picker`
2. Parse each JSON file — map fields to the items schema:
   - `textContent` → `text_content`
   - `annotations[0].url` → `url`
   - `annotations[0].title` → `title` (fallback to user-edited title)
   - `labels[].name` → create labels and link via `item_labels`
   - `createdTimestampUsec / 1000` → `created_at` (convert microseconds → ms)
   - Skip items where `isTrashed: true`
3. Batch insert into SQLite (chunked transactions of 100 items for performance)
4. Show progress and a summary on completion

---

## 11. Milestones

### Milestone 1 — Foundation
- [ ] Expo project scaffolded with NativeWind, Expo Router, Drizzle, expo-sqlite
- [ ] Database schema created with migrations
- [ ] Seed script for development (mock items, labels, contexts)

### Milestone 2 — Core Save Flow
- [ ] Add screen: title, label picker, context picker, reminder
- [ ] Labels: create on the fly or select existing
- [ ] Contexts: select from user-defined list
- [ ] Reminder: date/time picker → schedules local notification
- [ ] Item saved to SQLite on submit

### Milestone 3 — Home & Retrieval
- [ ] Home feed: item list, newest first
- [ ] Filter by label
- [ ] Filter by context
- [ ] Full-text search (FTS5)
- [ ] Item detail screen

### Milestone 4 — Share Extension
- [ ] iOS share extension registered for URLs
- [ ] Android intent filter for share
- [ ] Shared SQLite file accessible from extension
- [ ] Opens Add screen with URL pre-filled

### Milestone 5 — Onboarding & Settings
- [ ] Onboarding flow: define contexts and labels on first launch
- [ ] Settings: manage labels (add, rename, delete)
- [ ] Settings: manage contexts (add, rename, delete)

### Milestone 6 — Google Keep Import
- [ ] Document picker to select Keep export ZIP or folder
- [ ] JSON parser and field mapper
- [ ] Batch insert with progress indicator
- [ ] Import summary screen

### Milestone 7 — Polish & Release
- [ ] Performance profiling on large dataset (1000+ items)
- [ ] Empty states, error states
- [ ] App icon and splash screen
- [ ] TestFlight / internal Android build

---

## 12. Open Questions

- Android share extension: confirm `expo-share-extension` or equivalent plugin covers Android intent filter in managed workflow
- iOS App Group setup: confirm `expo-share-extension` config plugin handles App Group entitlements without ejecting
- Reminder notifications: behaviour when app is deleted or reinstalled (notifications re-registered on launch)?
- Export format for future sync: plain SQL dump or JSON for Supabase compatibility?
