```markdown
# Habitly

Habitly is a full-stack habit tracking, analytics, and community accountability web application. It enables users to build daily routines across multiple habit types, track streaks and historical performance, collaborate in category-based groups with shared challenges, and customize their workspace with themes and dark/light modes.

**Live Demo:** [https://habit-tracker-alpha-peach.vercel.app/](https://habit-tracker-alpha-peach.vercel.app/)

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (Neon)
- **Authentication:** JSON Web Tokens (JWT)
- **Deployment & Hosting:** Vercel (Frontend), Render (Backend API), Neon (Managed PostgreSQL)

---

## Core Features & How It Works

### 1. Authentication & User Accounts

- Users register and log in using JWT-based authentication.
- Authenticated requests pass a `Bearer <token>` header to protected API routes, while active session state is persisted client-side so users stay signed in across page reloads.

### 2. Daily Habits Dashboard (`/`)

- **Progress Header:** Displays real-time daily metrics calculated from the user's active habits:
  - **Daily Progress:** Percentage of daily habit targets completed today, visualized with an animated circular progress ring.
  - **Active Streak:** Current consecutive day streak fetched from the analytics engine.
  - **Goals Completed:** Ratio and progress bar of completed habits vs. total habits for the day.
- **Habit Management (`HabitList` & `useCardButtonHooks`):**
  - Supports **Boolean** (check-off), **Numeric** (increment/decrement counters), and **Timer** habits.
  - Users can create new habits, log daily progress, toggle timers, and delete habits.
  - Deleting a habit cleanly removes associated records across related tables (`habit_logs`, streaks, and challenge links) via transactional/application-layer cleanup to preserve relational integrity.

### 3. Analytics & Insights (`/analysis`)

- **Top Summary Cards:**
  - **Overall Completion:** Monthly completion rate percentage.
  - **Longest Current Streak:** Tracks both the active streak and all-time highest streak.
  - **Weekly Average Progress:** Average completions across the current week.
- **Monthly Habit Completion Chart:** Visualizes daily completion trends across the month broken down by habit category (`Health`, `Fitness`, `Coding`, `Mindfulness`).
- **Consistency Heatmap:** A 90-day activity grid showing daily completion density over time.
- **Habit Breakdown:** Displays individual streak counts and 30-day progress bars for each fixed habit category (`Coding`, `Mindfulness`, `Health`, `Fitness`).

### 4. Community, Leaderboards & Group Challenges (`/community`)

- **Community Groups:** Users can join or leave category-specific communities (*Health Group*, *Coding Group*, *Fitness Group*, *Mindfulness Group*) and view live member counts.
- **Milestone Feed:** Real-time social feed broadcasting member achievements (e.g., hitting streak milestones or joining groups). Users can clap/react to milestones with optimistic UI updates synced to the backend.
- **Leaderboard:** Ranks the top 10 community members by total daily habit streaks, highlighting the top 3 ranks with distinct badges and pinning the current user's standing at the bottom.
- **Group Challenges:** Collaborative goals tied to joined communities, supporting multiple evaluation rules (`active_days`, `streak`, and `group_total`) and synced via a shared `communityVersion` state whenever group memberships change.

### 5. Settings & Personalization (`/settings`)

- **Profile & Account Management:**
  - Update display name, username, and email (`PATCH /api/settings/profile`).
  - Change account password with previous-password verification (`PATCH /api/settings/password`).
  - Permanently delete the user profile and associated records (`DELETE /api/settings`).
- **Appearance & Theme System (`useTheme`):**
  - Toggle between **Dark Mode** and **Light Mode**.
  - Switch between three CSS-variable-driven color presets: **Default** (Blue), **Midnight Emerald** (Green), and **Cyberpunk** (Purple).

---

## Architecture Overview

```text
habit-tracker/
├── client/                  # Vite + React + TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Analysis/    # Charts, heatmap, streak & breakdown cards
│   │   │   ├── Community/   # Groups, milestones, leaderboard, challenges
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Analysis.tsx
│   │   │   ├── Community.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── ProgressHeader.tsx
│   │   │   └── HabitList.tsx
│   │   ├── hooks/           # useCardButtonHooks, useHabitStats, useTheme
│   │   └── types/           # Shared TypeScript interfaces
└── server/                  # Node.js + Express + PostgreSQL backend
    ├── src/
    │   ├── routes/          # Auth, habits, analytics, community, settings endpoints
    │   └── db/              # PostgreSQL connection & queries
    └── dist/                # Compiled production build output

```

---

## Deployment

* **Frontend:** Deployed on **Vercel** (`VITE_API_URL` pointing to the backend service).
* **Backend:** Hosted on **Render** with `npm install && npm run build` as the build command and `npm start` (`node dist/app.js`) as the start command.
* **Database:** Hosted on **Neon** (managed serverless PostgreSQL) via `DATABASE_URL`.

---

## Getting Started

### Prerequisites

* Node.js (v18+ recommended)
* PostgreSQL (or a Neon database connection string)

### 1. Clone the Repository

```bash
git clone [https://github.com/kraljic9/habit-tracker.git](https://github.com/kraljic9/habit-tracker.git)
cd habit-tracker

```

### 2. Backend Setup

```bash
cd server
npm install

```

Create a `.env` file in `server/` with your database and JWT credentials:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/habitly
JWT_SECRET=your_jwt_secret

```

Build and start the server:

```bash
npm run build
npm start

```

### 3. Frontend Setup

```bash
cd client
npm install

```

Create a `.env` file in `client/`:

```env
VITE_API_URL=http://localhost:5000

```

Run the development server (or build for production):

```bash
npm run dev
# or
npm run build

```

---

## API Endpoints Summary

| Domain | Method | Endpoint | Description |
| --- | --- | --- | --- |
| **Habits** | `GET / POST / PATCH / DELETE` | `/api/habits` | Create, read, update progress/timers, and delete habits |
| **Analytics** | `GET` | `/api/analytics` | Fetch streaks, completion rates, heatmap, and category stats |
| **Community** | `GET / POST / DELETE` | `/api/community/groups` | List groups and join/leave communities |
| **Milestones** | `GET / POST / DELETE` | `/api/community/milestones` | Fetch milestone feed and toggle reactions |
| **Leaderboard** | `GET` | `/api/community/leaderboard` | Fetch top 10 users and current user rank |
| **Challenges** | `GET / POST` | `/api/community/challenges` | View and participate in group challenges |
| **Settings** | `PATCH / DELETE` | `/api/settings/*` | Update profile, change password, or delete account |

```

```