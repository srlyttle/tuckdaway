# Product Requirements Document — Keeplike

**Version:** 0.2  
**Date:** 2026-04-06  
**Status:** Draft

---

## 1. Overview

Keeplike is a personal content-saving app for mobile. It replaces Google Keep as a fast, lightweight way to save links and notes from anywhere on your phone — primarily from social media — and retrieve them later by category or personal context.

---

## 2. Problem Statement

Google Keep has become too slow to use comfortably after years of accumulation. The experience of saving something is clunky: you share a link, then separately assign labels, then optionally add a title — all across multiple screens. There is no way to associate saved content with a personal activity like "golf practice" or "gym training", making retrieval a manual browse rather than a contextual one. The app simply was not built for this use case.

A secondary problem emerges over time: saved items go stale. Content saved months ago may no longer be relevant but still clutters the main feed, making retrieval harder.

---

## 3. Target User

A single primary user (personal tool). Power user of bookmark/note apps. Saves large volumes of content from social media and video platforms. Organises by topic. Wants to retrieve content at the right moment — in a specific place or context — not just search for it.

---

## 4. Goals

| Goal | Measure |
|------|---------|
| Save a link in under 5 seconds | Tap count from share sheet to saved ≤ 5 |
| Content is always retrievable | Search and filter cover all saved items |
| App stays fast at scale | No degradation with 1,000+ items |
| Existing Keep data is seeded into the app | One-time import script runs successfully |
| Old content does not clog the main feed | Archive flow keeps feed focused on relevant items |

---

## 5. Non-Goals

The following are explicitly out of scope for the initial version:

- AI-assisted categorisation or auto-tagging
- Cloud sync or multi-device access
- Web app
- Sharing content with other users
- Rich text, images, or file attachments
- Public or social features

---

## 6. User Flows

### 6.1 Saving from Another App (Primary Flow)

1. User sees a link in Instagram, YouTube, Safari, etc.
2. User taps **Share** and selects Keeplike from the share sheet
3. Keeplike opens a save sheet (modal, over the current app):
   - URL is pre-filled
   - User types a short title
   - User selects one or more labels (existing list or type a new one)
   - User optionally selects one context (e.g. "golf practice") — exclusive, one per item
   - User optionally sets a reminder (date and time)
4. User taps **Save**
5. Sheet closes, user is back in the original app

### 6.2 Saving from Within the App

Same as above but triggered from a **+** button on the home screen. URL is blank; user fills in manually or pastes.

### 6.3 Browsing Saved Items

1. User opens Keeplike
2. Home screen shows all active (non-archived) items, newest first
3. User filters by label or context using the filter bar
4. User searches by keyword using the search bar
5. User taps an item to view detail and open the URL

### 6.4 Context-Based Retrieval

1. User arrives at golf practice
2. User opens Keeplike and taps the "golf practice" context filter
3. All active items tagged with that context are shown
4. User finds what they were looking for and opens it

### 6.5 Reminder

1. User saved an item with a reminder set for a specific time
2. At that time, a push notification appears with the item title
3. Tapping the notification opens the item detail in Keeplike

### 6.6 First Launch — Onboarding

1. App explains what Keeplike is in one screen
2. User defines their personal contexts (e.g. "golf practice", "gym training", "work")
3. User is taken to the home screen

### 6.7 Still Relevant? — Swipe Review Flow

Over time, old saved items accumulate. The Still Relevant? feature surfaces content older than 30 days and asks the user to make a quick decision on each one.

**Auto-prompt:** Once per week, if there are unreviewed items older than 30 days, a badge appears on the home tab. The user is not interrupted — they choose when to act on it.

**Manual access:** The Still Relevant? mode is always accessible from the home screen regardless of the weekly prompt.

**Flow:**
1. User enters Still Relevant? mode (via badge prompt or manually)
2. Items are shown one at a time as cards, oldest first
3. For each card the user can:
   - **Swipe right / Keep** — still relevant; clock resets, item re-surfaces in another 30 days if not actioned
   - **Swipe left / Archive** — no longer relevant; moved to archive, removed from main feed
   - **Tap / Open** — open the URL before deciding
4. Session ends when the user exits or all surfaced items are reviewed
5. Badge clears once the weekly batch is fully reviewed

### 6.8 Archived Items

Archived items are stored separately and do not appear in the main feed or search results by default. The user can:

- Access archived items via Settings → Archive
- Restore an item from archive back to the active feed
- Delete archived items permanently (bulk or individual)

---

## 7. Features

### P0 — Must Have (MVP)

| ID | Feature | Description |
|----|---------|-------------|
| F1 | Share sheet extension | Keeplike appears in the iOS/Android share sheet for URLs and text |
| F2 | Save sheet | Modal with title, label picker, context picker, optional reminder |
| F3 | Label management | Create labels on the fly when saving; reuse existing ones |
| F4 | Context picker | Select one context per item from user-defined list (exclusive) |
| F5 | Home feed | Active (non-archived) items, newest first, with label and context filter bar |
| F6 | Search | Full-text search across title and content (active items only) |
| F7 | Item detail | View title, URL (tappable), labels, context, reminder, date |
| F8 | Reminders | Attach a date/time to an item; receive a local push notification |
| F9 | Onboarding | Define contexts and labels on first launch |
| F10 | Settings | Add, rename, delete labels and contexts |
| F11 | Still Relevant? | Swipe-based review flow to keep or archive old items |
| F12 | Archive | Archived items stored separately; restorable; deletable |

### P1 — Nice to Have (Post-MVP)

| ID | Feature | Description |
|----|---------|-------------|
| F13 | Cloud sync | Sync items across devices via Supabase |
| F14 | Web app | Access saved items in a browser |
| F15 | Bulk actions | Bulk re-label or delete items |
| F16 | Home screen widget | Show context-filtered items on the device home screen |
| F17 | Export | Export all data as JSON or CSV |
| F18 | In-app Keep import | Import Google Takeout Keep export from within the app (UI + parser) |

---

## 8. Data Seeding — Google Keep Import (Developer Script)

The user's existing Google Keep data will be seeded into the app via a one-time developer script, not an in-app feature. This is simpler and faster to build, and avoids shipping a complex import UI for a single use.

**Approach:**

- Node.js script run locally against the Google Takeout export folder
- Parses each JSON file and maps fields to the Keeplike schema:
  - `textContent` → `text_content`
  - `annotations[0].url` → `url`
  - `annotations[0].title` → `title`
  - `labels[].name` → create labels and link
  - `createdTimestampUsec / 1000` → `created_at` (microseconds → ms)
  - Items where `isTrashed: true` are skipped
- Outputs a SQLite file (or SQL dump) that can be bundled into the app or loaded on first launch
- Runs once; not maintained as a user-facing feature

**In-app import (F18)** is a P1 consideration if it turns out to be useful for ongoing use.

---

## 9. Design & UX Decisions

### Visual Style
- **Theme:** Dark, minimal
- **Background:** `#0F0F0F`
- **Surface:** `#1A1A1A`
- **Text:** `#F0F0F0`
- **Accent:** `#6C63FF` (purple)
- **Labels:** Subtle low-contrast chips
- **Font:** Inter / SF Pro

### Navigation
- Bottom tab bar with 3 tabs: **Home**, **Add (+)**, **Settings**

### Home Feed
- Compact list rows — dense, information-rich
- Each row: title, labels as chips, context, relative date (e.g. "3d", "1w")
- Default view: all items unfiltered, newest first. No context pre-selected on open.
- Swipe left on any row to archive (reveals Archive action)

### Save Sheet
- Half-screen bottom sheet (not full screen)
- Silent dismiss after saving — no toast, no confirmation
- Label picker: chip grid (5-10 labels fits without search)
- Items are fully editable after saving (inline edit in detail screen)

### Still Relevant? Cards
- Show: title, labels, age ("Saved 3 months ago")
- URL domain not shown on card (title is enough to decide)
- Swipe left = archive, swipe right = keep + reset 30-day clock

### Delete Flow
- No delete from active feed
- Archive first via swipe or Still Relevant?
- Permanent delete only from Settings → Archive

### UX Principles

- **Speed above all.** The save flow must feel instant. No loading spinners, no network calls, no confirmation dialogs.
- **Minimal chrome.** The interface should not get in the way. Fewer buttons, more content.
- **Capture first, organise second.** A user can save with no label and no context if they are in a hurry. Organisation is optional, not required.
- **Familiarity.** Users coming from Keep should immediately understand the mental model — items, labels, categories — even if the interaction is different.
- **Active feed stays clean.** The main feed shows only what is relevant. Archive is a first-class citizen, not an afterthought.

---

## 10. Roadmap

The project is split into three phases. Each phase delivers a usable, testable increment.

---

### Phase 1 — Core (MVP)
**Goal:** A working app on a real device. Save, find, and triage content. Seeded with real Keep data.

#### Milestone 1.1 — Foundation
- Expo managed project with NativeWind, Expo Router, Drizzle ORM, expo-sqlite
- Database schema with migrations (`is_archived` flag on items from the start)
- Tab navigation scaffold: Home, Add, Settings
- Dev seed data (mock items, labels, contexts)

#### Milestone 1.2 — Data Seeding Script
- Node.js script to parse Google Takeout Keep JSON export folder
- Maps fields to Keeplike schema (see Section 8)
- Outputs SQLite seed file loaded into app on first run
- All development from this point uses real Keep data

#### Milestone 1.3 — Core Save Flow
- Add screen: title input, label picker (multi-select, free text to create), context picker
- Reminder: date/time picker schedules a local push notification
- Item saved to SQLite on submit

#### Milestone 1.4 — Home & Retrieval
- Home feed: active (non-archived) items, newest first
- Filter bar: by label and by context
- Full-text search (FTS5) across title and content
- Item detail: title, tappable URL, labels, context, reminder, date

#### Milestone 1.5 — Still Relevant? & Archive
- Still Relevant? entry point on home screen (always accessible)
- Auto-prompted once per week: badge on home tab when unreviewed items older than 30 days exist
- Swipe card UI, oldest items first
- Swipe right = keep (reviewed, clock resets — re-surfaces after another 30 days if still unactioned)
- Swipe left = archive (removed from main feed, moved to archive)
- Archive section in Settings: view, restore, or permanently delete archived items

#### Milestone 1.6 — Onboarding & Settings
- Onboarding flow on first launch: define initial contexts and labels
- Settings: add, rename, delete labels and contexts
- Settings: Archive view

#### Milestone 1.7 — Phase 1 Polish & TestFlight
- Performance profiled at full Keep dataset size
- Empty states and basic error states
- App icon and splash screen
- TestFlight build (iOS) and internal track (Android)

---

### Phase 2 — Share & Retrieval
**Goal:** The primary save flow works from any app. Retrieval is fast and context-aware on a real device in daily use.

#### Milestone 2.1 — Share Extension
- iOS share extension registered for URLs and text (expo-share-extension config plugin)
- Android intent filter for share
- URL pre-filled in save sheet when opened via share
- Share extension reads/writes to shared SQLite store via App Group

#### Milestone 2.2 — Retrieval Improvements
- "Currently relevant" home screen mode: show items matching a selected context prominently
- Reminder notification deep-links directly to item detail
- Item swipe actions in the feed (quick archive, quick open URL) without entering detail screen

#### Milestone 2.3 — Phase 2 Polish
- Share extension UI matches main app design
- Notification permission handling and re-request flow
- Edge cases: duplicate URLs, very long titles, items with no URL

---

### Phase 3 — Sync & Scale
**Goal:** Data is safe, accessible on multiple devices, and the app has a web companion.

#### Milestone 3.1 — Supabase Backend
- Supabase project with Postgres schema mirroring SQLite data model
- Auth (magic link or Apple/Google sign-in)
- Row-level security so data is private per user

#### Milestone 3.2 — Sync Layer
- Background sync between local SQLite and Supabase
- Conflict resolution strategy (last-write-wins on `updated_at`)
- Sync status indicator in Settings

#### Milestone 3.3 — Web App
- React (Next.js) web app connected to Supabase
- Read-only initially: browse, filter, search, open URLs
- Full save/edit capability in follow-up

#### Milestone 3.4 — In-App Keep Import (Optional)
- UI for importing Google Takeout export from within the app
- Useful if onboarding new devices or sharing the app with others
- Reuses the same parser logic from the Phase 1 seed script

---

## 11. Success Criteria

**Phase 1 complete when:**
- App runs on a real device with full Keep dataset loaded
- Save, filter, search, and Still Relevant? all work end to end
- No noticeable slowdown with 1,000+ items

**Phase 2 complete when:**
- Share sheet works from Instagram, YouTube, and Safari on a real device
- Daily use replaces Google Keep entirely

**Phase 3 complete when:**
- Items saved on mobile appear on web within seconds
- No data loss across devices

---

## 12. Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Contexts per item | One (exclusive) | Simpler save flow; contexts are places/activities, not tags |
| Labels per item | Many (multi-select) | Labels are topics, naturally overlap |
| Reminders on reinstall | Lost (no re-scheduling) | Acceptable for personal tool; avoid complexity in MVP |
| Still Relevant? threshold | 30 days | Items older than 30 days surfaced for review |
| Still Relevant? prompt frequency | Weekly badge | Non-intrusive; user chooses when to act |
| Storage | Local SQLite (expo-sqlite) | No backend needed for MVP; fast at scale |
| Expo workflow | Managed | Config plugins handle share extension; no bare ejection needed |
| Keep data import | Dev script only (Phase 1) | One-time seed; not worth shipping as in-app UI for MVP |
| Title required | Optional (URL only is valid) | Speed of capture is priority; title can be added later |
| Navigation | Bottom tab bar (3 tabs) | Standard mobile pattern, always accessible |
| Feed card style | Compact list rows | Dense, more items visible; labels and context on each row |
| Visual theme | Dark minimal | `#0F0F0F` bg, `#6C63FF` accent, Inter/SF Pro |
| Home default state | All items, no filter | Clean slate; user applies context filter themselves |
| Save sheet | Half-screen bottom sheet | Fast to open and dismiss; all fields visible at once |
| Post-save confirmation | Silent dismiss | Speed priority; no toast or haptic |
| Label picker style | Chip grid | 5-10 labels fits without needing search |
| Edit after save | Fully editable inline | All fields editable from item detail screen |
| Feed swipe action | Swipe left = archive | Quick archive without entering item detail |
| Delete flow | Archive first, delete from archive only | Prevents accidental permanent loss |
| Still Relevant? card | Title + labels + age | Enough to decide; URL domain not needed |
| Target dataset size | Under 500 items | SQLite handles this trivially; pagination not needed in MVP |
| Platform priority | iOS first | Android in Phase 2 or later |
| Future audience | Potentially multi-user | Auth in Phase 3 must support independent user accounts |
