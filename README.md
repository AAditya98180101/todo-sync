# To-Do Sync — Tasks, Fitness & Patro

**To-Do Sync** is an offline-first productivity and fitness Progressive Web App (PWA) built with React 19, Vite, Tailwind CSS v4, and Firebase. It brings together real-time task management, 100+ animated calisthenics and bodyweight workouts, an English/Nepali (AD/BS) Patro calendar, focus tools, habit tracking, and social accountability in a single installable app.

---

## Features

- **Tasks & Shared Lists** — Real-time cloud sync via Firebase Firestore, due dates, alarms, repeating schedules, voice input, smart filtering (`My Day`, `Important`, `All`, `Active`, `Completed`), and shareable custom lists.
- **100+ Animated Workouts & Calisthenics Guide** — Custom biomechanical SVG animation engine (`ExerciseAnimation` + `poseRigs.js`) with explicit 1-to-1 pose and prop mapping (`poseMatcher.js`), muscle highlight glow, difficulty tiers (`Easy`, `Medium`, `Hard`), and a 60-step calisthenics skill progression roadmap.
- **English & Nepali (AD/BS) Patro Calendar** — Dual calendar support with month navigation, custom events, task integration, and themeable calendar headers.
- **Pomodoro Focus Timer** — Configurable focus/break timer with audio cues and session tracking.
- **Habits & Water Tracking** — Daily habit check-ins, streaks, and hydration goals.
- **Quick Notes** — Fast scratchpad notes persisted locally and synced to the user's account.
- **XP, Leveling & Friends Sync** — Gamified progression across tasks and workouts with optional friend leaderboard privacy controls.
- **Health & Wellness Utilities** — Smart BMI/TDEE calculator modal, guided breathwork timer, and custom sound settings.
- **Offline-First PWA** — Service worker (`public/sw.js`) with network-first HTML navigation, content-type validation against stale SPA chunk rewrites, Firestore multi-tab offline persistence, install prompt support, and JSON/TXT/CSV export/import backups.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **UI Framework** | React 19 |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS v4 + custom CSS keyframes |
| **Backend & Sync** | Firebase Auth + Cloud Firestore (persistent offline cache) |
| **Icons** | Lucide React |
| **Linting** | Oxlint |
| **Testing** | Vitest |
| **CI/CD** | GitHub Actions (`.github/workflows/ci.yml`) |

---

## Local Setup

### Prerequisites

- **Node.js** 20+ (CI uses Node 22)
- **npm** 10+

### Commands

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure environment variables
cp .env.example .env.local

# 3. Start the dev server
npm run dev

# 4. Run linter
npm run lint

# 5. Run automated tests
npm test

# 6. Build for production
npm run build
```

You can preview the production bundle locally with:

```bash
npm run preview
```

---

## Environment Variables

Copy `.env.example` to `.env.local` to point the app at your own Firebase project (e.g., staging vs. production):

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

> **Note:** Firebase Web API keys are public client identifiers—always enforce access control with Firestore Security Rules and Firebase Auth authorized domains. Safe fallbacks remain in `src/firebase.js` so existing deployments continue working seamlessly when env vars are omitted.

---

## Project Structure

```text
├── .github/workflows/ci.yml      # GitHub Actions CI (lint, test, build)
├── .env.example                  # Firebase env variable template
├── .gitattributes                # Enforces LF line endings across OSes
├── firestore.rules               # Cloud Firestore Security Rules
├── public/
│   ├── manifest.json             # PWA manifest
│   ├── sw.js                     # Offline service worker & chunk recovery
│   └── .well-known/assetlinks.json
└── src/
    ├── App.jsx                   # Desktop workspace & state orchestration
    ├── MobileApp.jsx             # Mobile-first shell & sheets
    ├── ExerciseMode.jsx          # Workouts, timer & custom studio
    ├── CalendarMode.jsx          # English/Nepali (AD/BS) Patro calendar
    ├── ProductivityHub.jsx       # Focus timer, habits & quick notes
    ├── exerciseLibrary.js        # 100+ tiered workout programs
    ├── firebase.js               # Auth & Firestore initialization
    ├── components/
    │   ├── AppModals.jsx         # Shared desktop/mobile modals & dialogs
    │   ├── GlassDatePicker.jsx   # Dark-glass date/time popover picker
    │   ├── exercise/
    │   │   ├── ExerciseAnimation.jsx
    │   │   ├── poseRigs.js       # Barrel re-export for pose rigs
    │   │   └── rigs/             # Modular articulated SVG rigs (dips, floor, hanging, mobility, standing, wall)
    │   └── ...
    ├── data/
    │   ├── calisthenicsGuide.js  # 60-step skill roadmap
    │   ├── fitnessDisciplines.js # Specialty training tracks
    │   └── themes.js             # Theme definitions
    └── utils/
        ├── poseMatcher.js        # Single source of truth for pose mapping
        ├── poseMatcher.test.js   # Vitest rig & posture integrity suite
        └── ...
```

> **Firestore Rules:** Whenever `firestore.rules` is updated, run `firebase deploy --only firestore:rules` to push rule changes to the live Firebase project.

---

## Testing & CI/CD

Automated tests live alongside source files using **Vitest**:

- `src/utils/poseMatcher.test.js` verifies that every exercise across `PROGRAMS`, `EXERCISE_LIBRARY`, and `CALI_SKILLS` resolves to a valid rig in `src/components/exercise/poseRigs.js`, and asserts key biomechanical posture rules (e.g., standing movements never map to floor push-ups/planks, front lever maps to a bar rig, wall plank maps to a wall rig, prone cobra maps to a prone rig).

Every push and pull request to `main` runs GitHub Actions CI (`.github/workflows/ci.yml`):
1. `npm ci`
2. `npm run lint`
3. `npm test`
4. `npm run build`

---

## Deployment Guide

### Web (Vercel)

1. Import this repository into [Vercel](https://vercel.com/).
2. Configure the build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. *(Optional)* Add the `VITE_FIREBASE_*` variables from `.env.example` under **Project Settings → Environment Variables**.
4. Ensure your Vercel domain is listed under **Firebase Console → Authentication → Settings → Authorized domains**.
5. Deploy—every push to `main` triggers a fresh production build.

### Upcoming Native Builds (Planned)

- **Android APK (Capacitor):**
  1. Install `@capacitor/core`, `@capacitor/cli`, and `@capacitor/android`.
  2. Initialize Capacitor with `webDir: "dist"` and run `npx cap add android`.
  3. After `npm run build`, sync assets with `npx cap sync android` and build/sign the APK from Android Studio (`npx cap open android`).
- **Windows EXE (Tauri):**
  1. Install `@tauri-apps/cli` and Rust toolchain prerequisites.
  2. Run `npx tauri init` pointing `frontendDist` to `../dist` and `beforeBuildCommand` to `npm run build`.
  3. Package the installer with `npx tauri build`.
