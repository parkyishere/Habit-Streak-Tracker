# Habit Streak Tracker

A full-stack, enterprise-grade polyglot habit formation and telemetry system. Built on a distraction-free "Paper Mache & Hand-Drawn Grid" aesthetic, the platform combines a high-concurrency Node.js REST API, an offline compiled Java Core object-oriented evaluation engine, and a normalized PostgreSQL relational database.

---

## Key Features

### 1. Flexible Habit Scheduling & Quantifiable Goals
- **Multiple Frequency Models**: Supports Daily, Specific Days of the week (Monday through Sunday), Interval Cycles (every N days), and Weekly Targets (e.g., 3 days per week).
- **Quantifiable Habits**: Steppers for multi-step goals with custom units (e.g., 8 glasses of water, 20 pages read).
- **To-Do Task Management**: Habitica-style one-off tasks with due dates and completion states integrated alongside persistent recurring habits.
- **Category Organization**: Categorize habits with color tags and filtered dashboard views.

### 2. Polyglot Java IPC Engine
- **Decoupled Architecture**: High-speed, offline computational sub-engine written in Java 17+ and executed via child process IPC streams (`stdin`/`stdout`).
- **Object-Oriented Domain Models**: `Trackable` interface, abstract `Habit` class, and concrete implementations (`BooleanHabit`, `QuantifiableHabit`).
- **Custom Exceptions**: Type-safe validation using `InvalidTargetException`, `NegativeStreakException`, and `HabitValidationException`.
- **Mathematical Strength Scoring**: Evaluates streak continuity and computes exponential strength decay using the formula:
  $$\text{Score}_{t} = (\text{Score}_{t-1} \times 0.92) + (\text{Completion} \times 0.08)$$

### 3. Per-Habit Reminder & Hybrid Notification System
- **Per-Habit Timers**: Individual `reminder_time` stored in PostgreSQL (`VARCHAR(5)`) and directly configurable from habit cards or creation modals.
- **15-Second Scheduler**: Client-side evaluation loop checking active uncompleted habits against the user's local clock.
- **In-App Alert Banner**: Warm-brown dismissible alert banner displaying overdue habit titles.
- **Native Desktop Notifications**: HTML5 desktop alerts deduplicated per habit and date in `sessionStorage` (resets upon reminder edits).
- **Auto-Clearing**: Alerts dismiss automatically as soon as all scheduled habits for the day are checked in.

### 4. Visual Consistency Heatmap & CSV Progress Export
- **30-Day Activity Heatmap**: Earth-toned ink intensity grid visualizing historical check-in density over the past 30 days.
- **CSV Progress Report**: One-click export button downloading `habit-streak-report.csv` containing habit titles, categories, frequencies, streaks, and total check-ins.

### 5. Superadmin Console & Governance Audit Logs
- **Interactive KPI Cards**: Real-time summary tiles (`Total Users`, `Suspended Users`, `Administrators`, `Total Habits`) that double as interactive filters for the management table.
- **Global Habit Telemetry**: Comprehensive table inspecting all habits across all registered users.
- **User Drill-Down Inspector**: Admin editing for usernames, emails, roles, account status (`active` / `suspended`), and password resets.
- **PostgreSQL Audit Log System**: Immutable `audit_logs` table (`log_id`, `admin_username`, `action`, `target_user_id`, `target_info`, `created_at`) capturing all administrative mutations with system-wide and user-specific inspection views.

### 6. Design System: Paper Mache & Hand-Drawn Grid
- **Tactile Paper Aesthetic**: Warm parchment backgrounds (`#f4f1ea`), lifted card surfaces (`#fcfbf8`), deep charcoal ink (`#2c2416`), and terracotta stamp accents (`#c86d51`).
- **Sketched Boundaries**: Organic 2px dashed borders (`border: 2px dashed #d3cbbd`) and 24px subtle coordinate gridlines.
- **Strict Zero-Emoji Policy**: Clean typography and crisp vector SVG icons only. Unicode emojis are strictly prohibited across all UI components and server logs.

---

## Architecture Overview

```
+-------------------------------------------------------------+
|                        Browser Client                       |
|   Vanilla ES6+ SPA | CSS Custom Properties | Service Worker |
+------------------------------+------------------------------+
                               | REST JSON APIs & Cookies
                               v
+-------------------------------------------------------------+
|                     Node.js / Express API                   |
|   Auth Middleware (JWT/bcrypt) | Security | Route Handlers  |
+---------------+-----------------------------+---------------+
                |                             |
                | child_process IPC (stdin/stdout JSON)
                v                             v
+-------------------------------+   +-------------------------+
|     PostgreSQL Datastore      |   |    Java Core Engine     |
|   users, categories, habits,  |   |  OOP Models, Validation |
|   check_ins, streaks, todos,  |   |  Scoring & Transitions  |
|   audit_logs                  |   |  (HabitEngine.java)     |
+-------------------------------+   +-------------------------+
```

---

## Database Schema (3NF)

- **users**: `id`, `username`, `email`, `password_hash`, `role`, `status`, `created_at`
- **categories**: `id`, `name`, `color_hex`, `icon_name`
- **habits**: `id`, `user_id`, `category_id`, `title`, `description`, `frequency`, `frequency_type`, `frequency_value`, `target_per_week`, `target_per_day`, `unit`, `score`, `reminder_time`, `is_archived`, `created_at`
- **check_ins**: `id`, `habit_id`, `check_in_date`, `count`, `status`, `notes`, `created_at` (Unique: `[habit_id, check_in_date]`)
- **streaks**: `id`, `user_id`, `habit_id`, `current_streak`, `longest_streak`, `total_completed`, `score`, `last_check_in_date` (Unique: `[habit_id]`)
- **todos**: `id`, `user_id`, `title`, `description`, `due_date`, `completed`, `created_at`
- **audit_logs**: `log_id`, `admin_username`, `action`, `target_user_id`, `target_info`, `created_at`

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- Java Development Kit (JDK 17 or higher)

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/parikshitp/habit-tracker.git
   cd habit-tracker
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://postgres:password@localhost:5432/habit_tracker
   JWT_SECRET=your_jwt_secret_key_here
   ADMIN_SECRET_KEY=your_secure_admin_registration_secret
   ```

4. **Initialize Database**:
   The application automatically runs schema migrations and table initialization on server startup.

5. **Start Application**:
   ```bash
   npm start
   ```
   Access the dashboard at `http://localhost:5000`.

---

## API Documentation Reference

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | User authentication & JWT cookie issuance | Public |
| `POST` | `/api/auth/logout` | Session revocation | Authenticated |
| `GET` | `/api/auth/me` | Current session user profile | Authenticated |
| `GET` | `/api/habits` | Retrieve user habits for target date | Authenticated |
| `POST` | `/api/habits` | Create habit with frequency & reminder time | Authenticated |
| `PUT` | `/api/habits/:id` | Update habit definitions | Owner |
| `PUT` | `/api/habits/:id/reminder` | Update or clear habit reminder time | Owner |
| `POST` | `/api/habits/:id/checkin` | Toggle check-in or increment progress | Owner |
| `GET` | `/api/analytics/stats` | 30-day heatmap & aggregate metrics | Authenticated |
| `POST` | `/api/admin/login` | Administrator authentication | Public |
| `POST` | `/api/admin/register` | Admin registration with `ADMIN_SECRET_KEY` | Public |
| `GET` | `/api/admin/users` | List registered accounts & status | Admin |
| `GET` | `/api/admin/audit-logs` | Retrieve governance audit logs | Admin |
| `PATCH`| `/api/admin/users/:id/status`| Suspend or activate user account | Admin |

---

## Academic Project Details

- **Academic Year**: 2026-2027
- **Division**: A
- **Project Guide**: Prof. Sheetal Patil
- **Team Members**:
  - Parikshit Patil (2672690)
  - Om Narvane (2672765)
  - Aditi Shinde (2672772)
  - Nikita Kadam (2672771)
