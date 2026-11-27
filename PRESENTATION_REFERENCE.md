# Habit Streak Tracker - Comprehensive Presentation & Defense Reference

**Project Title**: Habit Streak Tracker: Enterprise Polyglot Habit Formation & Telemetry System  
**Academic Year**: 2026-2027 | **Division**: A  
**Project Guide**: Prof. Sheetal Patil  
**Project Team**:
- Parikshit Patil (Seat No: 2672690)
- Om Narvane (Seat No: 2672765)
- Aditi Shinde (Seat No: 2672772)
- Nikita Kadam (Seat No: 2672771)

---

## Slide 1: Project Overview & Executive Summary

### Technical Details & Implementation Facts
- **System Classification**: Full-stack polyglot productivity web platform combining Node.js/Express, a compiled Java Core OOP evaluation engine, and a PostgreSQL relational datastore.
- **Visual & Ergonomic Design**: Custom "Paper Mache & Hand-Drawn Grid" aesthetic with an uncompromising Zero-Emoji Policy, serif editorial typography, dashed graphite borders, and letterpress ink stamps.
- **Target Audience**: Students, knowledge workers, and teams requiring distraction-free daily momentum tracking with verifiable streak mathematics and system governance.
- **Core Repository Footprint**:
  - Backend: Node.js v18+, Express, `pg` (node-postgres), JWT, bcryptjs.
  - Core Engine: Java 17+ (flat-compiled `HabitEngine.java`, OOP domain models, custom exceptions).
  - Frontend: Vanilla ES6+ JavaScript, CSS3 custom variable design tokens, semantic HTML5.
  - Database: PostgreSQL (Third Normal Form normalized relational schema).

### Speaking Script / Presentation Narrative
Habit Streak Tracker is a full-stack polyglot platform designed to eliminate the distractions and gamified gimmicks typical of modern productivity apps. By pairing a high-concurrency Node.js API with a compiled Java object-oriented evaluation engine and an ACID-compliant PostgreSQL database, the platform delivers mathematically verifiable streak tracking and habit formation analytics. Its tactile Paper Mache user interface provides an academic, journal-inspired experience that prioritizes sustained long-term discipline over superficial engagement tricks.

---

## Slide 2: Problem Statement & Motivation

### Technical Details & Implementation Facts
- **Digital Distraction & Gamification Fatigue**: Mainstream habit trackers rely heavily on intrusive animations, cartoon badges, push-notification spam, and emojis that distract users rather than building discipline.
- **Flawed Streak Mathematics**: Common applications implement naive day-increment counters that fail to account for non-daily intervals, weekend rest schedules, or quantifiable progress thresholds.
- **Architectural Opacity & Vendor Lock-In**: Proprietary cloud trackers hide streak calculation algorithms inside closed black boxes with no auditable history or offline governance.
- **Data Governance Deficit**: Existing mobile and web trackers lack administrative inspection tools, audit trails, and data isolation capabilities needed for institutional, academic, or team environments.

### Speaking Script / Presentation Narrative
Most existing habit apps prioritize immediate dopamine triggers through noisy animations and emoji badges rather than cultivating genuine, long-term discipline. Furthermore, their underlying logic frequently breaks when users require flexible scheduling, such as weekday-only routines or quantifiable multi-step targets. Habit Streak Tracker solves this problem by delivering a robust, scientifically grounded habit engine backed by transparent mathematical scoring, customizable schedules, and strict administrative auditability.

---

## Slide 3: System Architecture & High-Level Design

### Technical Details & Implementation Facts
- **Architectural Style**: Layered Polyglot Micro-Monolith with decoupled computational sub-engines.
- **Client Tier**: Modular Vanilla JavaScript single-page application communicating via standard RESTful JSON APIs and cookie-backed credentials.
- **Application Tier (Node.js/Express)**:
  - Route handlers: `/api/auth`, `/api/habits`, `/api/todos`, `/api/analytics`, `/api/admin`.
  - Middleware: JWT authentication, role-based access control (`requireAdmin`), security headers, JSON body parsers.
  - Controller layer orchestrating transactions, authorization checks, and IPC calls.
- **Computation Tier (Java Core Engine)**:
  - Process-isolated CLI/IPC daemon launched via Node.js `child_process.spawn`.
  - Communicates over standard input/output with zero external network or cloud dependencies.
- **Persistence Tier (PostgreSQL)**:
  - Connection pooling via `pg.Pool` with SSL support for production environments.
  - Foreign key cascading, JSONB document fields for schedules, and parameterized queries across all endpoints.

### Speaking Script / Presentation Narrative
Our system utilizes a decoupled polyglot architecture where each tier handles what it does best. Node.js and Express handle web routing, session lifecycle, and asynchronous I/O, while an offline Java Core engine performs deterministic object validation and mathematical habit evaluation over isolated IPC streams. The entire system is anchored by a PostgreSQL relational database that ensures complete data integrity and transactional consistency across all user operations.

---

## Slide 4: Technology Stack & Design Decisions

### Technical Details & Implementation Facts
- **Backend Runtime**: Node.js v18+ chosen for non-blocking asynchronous event loops, light resource footprint, and native stream handling.
- **Relational Datastore**: PostgreSQL chosen over NoSQL/MongoDB due to strict relational integrity requirements (streaks and check-ins bound to habits, habits bound to users).
- **Core OOP Engine**: Java 17+ chosen to demonstrate strict object-oriented design patterns, contract-based interfaces, type-safe custom exception hierarchies, and compile-time correctness.
- **Frontend Architecture**: Pure Vanilla ES6+ without heavy frontend frameworks (React/Vue/Angular), eliminating build steps, bundle overhead, and package dependency risks.
- **UI Design System**: Codified CSS custom properties:
  - Canvas: `--paper-bg` (`#f4f1ea`), `--paper-card` (`#fcfbf8`), `--paper-surface` (`#efece4`).
  - Ink Typography: `--ink-main` (`#2c2416`), `--ink-muted` (`#6e6456`), `--ink-faint` (`#a89f91`).
  - Ink Stamps: `--stamp-accent` (`#c86d51`), `--moss-accent` (`#5b7055`), `--border-grid` (`#d3cbbd`).
  - Strict Zero-Emoji Rule: Hand-drawn vector SVG icons and formal text tags only (e.g., `[FOCUS]`, `[ADMIN]`, `[PASS]`).

### Speaking Script / Presentation Narrative
We intentionally selected our tech stack to balance high-concurrency web performance with rigorous academic engineering. We chose PostgreSQL for its relational guarantees and ACID transactions, paired with a compiled Java engine that handles complex domain modeling and streak evaluation. On the frontend, we chose zero-dependency Vanilla JavaScript and custom CSS variables to deliver an instantaneous, lightweight paper-journal aesthetic without the weight of modern framework bloat.

---

## Slide 5: Database Schema & Third Normal Form (3NF) Design

### Technical Details & Implementation Facts
- **Normalization Level**: Third Normal Form (3NF) certified; all non-key attributes are fully functionally dependent solely on the primary key with zero transitive dependencies.
- **Core Tables & Columns**:
  - `users`: `id SERIAL PRIMARY KEY`, `username VARCHAR(100) UNIQUE`, `email VARCHAR(255) UNIQUE`, `password_hash TEXT`, `role VARCHAR(20)`, `status VARCHAR(20)`, `created_at TIMESTAMPTZ`.
  - `categories`: `id SERIAL PRIMARY KEY`, `name VARCHAR(255) UNIQUE`, `color_hex VARCHAR(7)`, `icon_name VARCHAR(50)`.
  - `habits`: `id SERIAL PRIMARY KEY`, `user_id INT REFERENCES users(id) ON DELETE CASCADE`, `category_id INT REFERENCES categories(id) ON DELETE SET NULL`, `title VARCHAR(255)`, `description TEXT`, `frequency VARCHAR(50)`, `frequency_type VARCHAR(50)`, `frequency_value JSONB`, `target_per_week INT`, `target_per_day INT`, `unit VARCHAR(50)`, `score NUMERIC(5,2)`, `reminder_time VARCHAR(5)`, `is_archived BOOLEAN`, `created_at TIMESTAMPTZ`.
  - `check_ins`: `id SERIAL PRIMARY KEY`, `habit_id INT REFERENCES habits(id) ON DELETE CASCADE`, `check_in_date DATE NOT NULL`, `count INT DEFAULT 1`, `status BOOLEAN DEFAULT TRUE`, `notes TEXT`, `created_at TIMESTAMPTZ`, `UNIQUE(habit_id, check_in_date)`.
  - `streaks`: `id SERIAL PRIMARY KEY`, `user_id INT REFERENCES users(id) ON DELETE CASCADE`, `habit_id INT UNIQUE REFERENCES habits(id) ON DELETE CASCADE`, `current_streak INT`, `longest_streak INT`, `total_completed INT`, `score NUMERIC(5,2)`, `last_check_in_date DATE`.
  - `todos`: `id SERIAL PRIMARY KEY`, `user_id INT REFERENCES users(id) ON DELETE CASCADE`, `title VARCHAR(255)`, `description TEXT`, `due_date DATE`, `completed BOOLEAN`, `created_at TIMESTAMPTZ`.
  - `audit_logs`: `log_id SERIAL PRIMARY KEY`, `admin_username VARCHAR(50)`, `action VARCHAR(100)`, `target_info TEXT`, `created_at TIMESTAMP DEFAULT NOW()`.

### Speaking Script / Presentation Narrative
Our database is strictly normalized to Third Normal Form to ensure complete data integrity and prevent update anomalies. Streak metrics, check-in logs, and habit configurations exist in decoupled tables bound by cascading foreign keys and unique composite constraints, such as one check-in per habit per calendar day. This relational foundation allows our system to support millions of historical log records while maintaining instantaneous query execution times.

---

## Slide 6: Polyglot Java IPC Engine & OOP Architecture

### Technical Details & Implementation Facts
- **Execution Mechanism (`utils/javaBridge.js`)**: Executes Java Core via `child_process.spawn('java', ['-cp', JAVA_CORE_DIR, 'HabitEngine', action])` using non-blocking UTF-8 stdin/stdout pipes.
- **Security & Sandboxing**: Command arguments are passed as fixed arrays without shell interpretation (`shell: false`), completely eliminating shell-injection vulnerabilities.
- **OOP Inheritance Hierarchy**:
  - Interface `Trackable`: Declares `getName()`, `getProgress()`, `isCompleted()`, `calculateProgressPercentage()`.
  - Abstract Class `Habit`: Implements `Trackable`, encapsulates `id`, `name`, `currentStreak`, `longestStreak`, and validates shared constraints.
  - Concrete Class `BooleanHabit`: Models binary yes/no daily completions (`progress: 1.0` or `0.0`).
  - Concrete Class `QuantifiableHabit`: Models numeric targets (e.g., 8 glasses of water, 20 pages read) with partial progress metrics and unit formatting.
- **Custom Exception Architecture**:
  - `InvalidTargetException`: Triggered when `target_per_day <= 0`.
  - `NegativeStreakException`: Triggered when `current_streak < 0`.
  - `HabitValidationException`: Triggered when habit title is null, empty, or exceeds character limits.
- **Mathematical Decay Formula**: Implemented in Java Core:
  $$\text{New Score} = (\text{Old Score} \times 0.92) + (\text{Completion Value} \times 0.08)$$

### Speaking Script / Presentation Narrative
The Java Core engine exemplifies robust object-oriented software engineering through polymorphism, interfaces, and custom exception handling. It operates as an isolated sub-process communicating with our Node.js server via JSON over standard input and output streams without external network exposure. This design allows us to run strict compile-time validations and compute mathematical streak strength scores using deterministic algorithms that are fully decoupled from web presentation logic.

---

## Slide 7: Authentication, RBAC & Session Security

### Technical Details & Implementation Facts
- **Authentication Endpoints**:
  - `POST /api/auth/register`: Validates user inputs, hashes password via `bcrypt.hash(password, 10)`, and creates a standard account.
  - `POST /api/auth/login`: Verifies user identity, generates a signed JWT token, and issues a secure `HttpOnly` cookie.
  - `POST /api/auth/logout`: Clears session authentication cookies and revokes local state.
  - `GET /api/auth/me`: Returns sanitized session user profile and assigned role.
- **Role-Based Access Control (RBAC)**:
  - Roles: `standard_user` and `admin`.
  - Middleware `requireAdmin`: Inspects decoded JWT claims; rejects unauthorized callers with `403 Forbidden` and audits illegal access attempts.
- **Admin Registration Security**:
  - `POST /api/admin/register`: Requires knowledge of `process.env.ADMIN_SECRET_KEY` on the server before granting administrator privileges.
  - Completely isolates administrative sign-up from public user registration.
- **Security Hardening**:
  - Stored passwords utilize salt-hashed bcrypt encryption.
  - SQL injection is eliminated across 100% of queries through parameterized queries (`$1, $2, ...`).
  - XSS mitigation via output escaping and `HttpOnly`, `SameSite=Lax` cookie flags.

### Speaking Script / Presentation Narrative
Security in Habit Streak Tracker is implemented through a defense-in-depth model combining cryptographically signed JWT cookies with strict Role-Based Access Control. Standard users are restricted entirely to their own records through IDOR-proof parameterized queries, while admin endpoints demand verified claims before granting access. Furthermore, administrative onboarding requires a server-side secret key, ensuring privileged capabilities cannot be breached through standard web vectors.

---

## Slide 8: User Dashboard & Habit Management

### Technical Details & Implementation Facts
- **Unified Navigation Header (`public/js/layout.js`)**: Dynamically injects context-aware navigation across all pages (`Sign In`/`Register` on public pages; `Dashboard`, dynamic `[ADMIN PANEL]` for administrators, and `Logout` for authenticated users).
- **View Switcher Tabs**: Supports instant toggling between:
  1. `Recurring Habits`: Core persistent streaks and daily schedules.
  2. `To-Do List`: Habitica-style one-off tasks with due dates and completion checkboxes (`todos` table).
  3. `All-in-One`: Combined view presenting daily recurring habits alongside pending tasks.
- **Flexible Habit Scheduling Models**:
  - Daily: Scheduled every calendar day.
  - Specific Days: Dynamic weekday selector chips (Monday through Sunday).
  - Interval Cycle: Every $N$ days (e.g., every 2 days, every 3 days).
  - Weekly Target: Flexible frequency (e.g., 3 days per week) with weekly completion progress bars.
- **Quantifiable Steppers**: Integrated increment/decrement steppers (`+ Log Progress`, `-`, `Reset`) allowing users to log incremental quantities toward custom units (e.g., pages, glasses, minutes).

### Speaking Script / Presentation Narrative
The user dashboard serves as the central command center for personal accountability, allowing users to track recurring habits, one-off to-dos, or both simultaneously. Users can configure habits with complex real-world schedules, such as specific days of the week, multi-day interval cycles, or quantifiable targets like drinking eight glasses of water. Every interaction is rendered using our tactile Paper Mache card aesthetic, giving users an immediate visual summary of their daily commitments.

---

## Slide 9: Daily Check-In, Streak Computation & Scoring Engine

### Technical Details & Implementation Facts
- **API Endpoints**:
  - `POST /api/habits/:habitId/checkin`: Toggles check-in state or logs quantifiable step increments for the specified date.
  - `GET /api/habits/:habitId/history`: Returns full check-in dates, historical completion logs, and active streak metrics.
- **Database Transaction Flow**:
  - Inserting/updating `check_ins` table with unique constraint on `(habit_id, check_in_date)`.
  - Recalculates `current_streak` and `longest_streak` based on active scheduling rules.
  - Updates `streaks` table via `ON CONFLICT (habit_id) DO UPDATE`.
  - Updates `score` column on `habits` table.
- **Streak Evaluation Logic (`utils/dateHelpers.js`)**:
  - Daily Habits: Checks consecutive calendar days ending either today or yesterday (rest grace period).
  - Specific Days: Evaluates continuity only across active scheduled days, ignoring non-scheduled rest days.
  - Weekly Targets: Evaluates target compliance on a week-by-week window.
- **Strength Tier Classification**:
  - 0.0% – 20.0%: Seedling (`badge-seedling`).
  - 20.1% – 50.0%: Developing (`badge-developing`).
  - 50.1% – 80.0%: Established (`badge-established`).
  - 80.1% – 100.0%: Mastered (`badge-mastered`).

### Speaking Script / Presentation Narrative
Streak computation in our application goes far beyond a simple increment counter by dynamically accounting for user-defined schedules and rest days. When a check-in is logged, the system evaluates the entire historical sequence against the habit's frequency model, updating both the active streak and all-time record. Simultaneously, our scoring algorithm recalculates the habit's mathematical strength, providing users with a nuanced percentage that reflects sustained consistency over time.

---

## Slide 10: Per-Habit Reminder & Hybrid Notification System

### Technical Details & Implementation Facts
- **Database Column**: Nullable `reminder_time VARCHAR(5)` in `habits` table (stores 24-hour time e.g., `"21:00"`).
- **Backend Endpoints**:
  - `PUT /api/habits/:id/reminder`: Updates or clears `reminder_time` directly from habit cards.
  - Handled in `createHabit` (`POST /api/habits`) and `updateHabit` (`PUT /api/habits/:id`).
- **Client Notification Engine (`public/js/notifications.js`)**:
  - 15-second background scheduler loop (`checkPerHabitReminders`).
  - Filters active, uncompleted habits where `currentLocalTime (HH:MM) >= habit.reminder_time`.
  - **In-App Alert Banner**: Renders a warm-brown dismissible banner in `.container` listing overdue habits by name.
  - **Native Desktop Notifications**: Dispatches HTML5 notifications (`new Notification("Habit Reminder: " + title, ...)`).
  - **Deduplication Engine**: Uses `sessionStorage.setItem('habit_notified_' + habitId + '_' + todayStr, 'true')` to ensure exactly one notification per habit per day.
  - **Dynamic Cache Invalidation**: Editing or resetting a habit's reminder time clears its `sessionStorage` key, enabling immediate re-evaluation.
  - **Automatic Dismissal**: Banner automatically clears as soon as all due habits are checked in.

### Speaking Script / Presentation Narrative
Our reminder system operates on an individual, per-habit basis rather than relying on a single arbitrary global alert time. A lightweight client-side scheduler evaluates loaded habit reminder times every 15 seconds against the user's local clock. When a reminder becomes due, the app triggers both an in-app banner and a native browser desktop notification, using session storage deduplication to prevent notification spam while automatically clearing the alert once the habit is checked in.

---

## Slide 11: 30-Day Consistency Heatmap & CSV Progress Export

### Technical Details & Implementation Facts
- **Heatmap API Endpoint**: `GET /api/analytics/stats`.
  - Executes aggregated PostgreSQL query over a 30-day window:
    ```sql
    SELECT ci.check_in_date, COUNT(ci.id) as count
    FROM check_ins ci
    JOIN habits h ON ci.habit_id = h.id
    WHERE h.user_id = $1 AND ci.check_in_date >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY ci.check_in_date
    ORDER BY ci.check_in_date ASC;
    ```
- **Heatmap Visualization (`public/js/dashboard.js`)**:
  - Renders 30 tactile day tiles with earth-toned ink density levels:
    - Zero completions: Empty parchment tile (`--paper-surface`).
    - 1 completion: Soft sage ink (`level-1`).
    - 2 completions: Medium moss ink (`level-2`).
    - 3+ completions: Deep botanical forest ink (`level-3`).
  - Interactive hover tooltips displaying exact date and check-in count.
- **CSV Progress Export Engine (`exportProgressCsv()`)**:
  - Button located in dashboard header toolbar: `[Export Progress (CSV)]`.
  - Reads client-side `cachedHabits` memory cache.
  - Generates RFC 4180-compliant CSV format with columns:
    `Title,Category,Frequency,Current Streak,Longest Streak,Total Check-Ins`.
  - Handles string escaping for commas, quotes, and newlines; downloads `habit-streak-report.csv` directly via browser Blob API.

### Speaking Script / Presentation Narrative
The dashboard provides visual and portable proof of habit consistency through our 30-day activity heatmap and client-side CSV progress export. The heatmap translates check-in intensity into organic, earth-toned ink density squares that mirror physical journal tracking. Users can also click the CSV Export button at any time to generate and download a clean, structured report of their habit metrics, supporting offline analysis and data portability.

---

## Slide 12: Superadmin Panel & Interactive KPI Filtering

### Technical Details & Implementation Facts
- **Access Route**: `/admin` (redirects to `/admin/login` if unauthenticated; protected by `requireAdmin`).
- **Navigation Integration**: Header displays an active `[ADMIN PANEL]` badge on `dashboard.html` exclusively when `user.role === 'admin'`.
- **Top Metric Cards Grid (`public/admin.html`)**:
  1. `Total Users`: Count of all registered accounts.
  2. `Suspended Users`: Count of accounts with `status = 'suspended'`.
  3. `Administrators`: Count of accounts with `role = 'admin'`.
  4. `Total Habits`: System-wide count of all active habit items across all users.
- **Interactive Tab Filtering (`public/js/admin.js`)**:
  - Clicking `Total Users`: Displays all accounts in the primary table.
  - Clicking `Suspended Users`: Filters table to display only suspended accounts.
  - Clicking `Administrators`: Filters table to display only privileged administrator accounts.
  - Clicking `Total Habits`: Smoothly switches table view to the Global Habit Telemetry Table, showing all user habits across the entire system.
- **System Telemetry**:
  - Live JVM status indicator pill: `[JVM: ONLINE]` or `[JVM: DEGRADED]`.
  - Real-time memory metrics, database connection health, and log streams.

### Speaking Script / Presentation Narrative
The Superadmin Panel gives system administrators complete operational oversight through an interactive KPI dashboard. Administrators can click on any of the top metric cards to instantly filter the user registry or switch to a global view of all user habits across the platform. The panel also monitors Java runtime health and database connectivity, ensuring administrators have complete situational awareness of platform performance.

---

## Slide 13: User/Habit Drill-Down Editor & Governance Audit Logs

### Technical Details & Implementation Facts
- **User Drill-Down Inspector (`#habit-inspector-section`)**:
  - Allows an administrator to select any account to inspect and edit username, email, assigned role, or account status (`active` vs `suspended`).
  - Integrated password reset modal (`POST /api/admin/users/:id/reset-password`).
  - Habit definition editor (`PUT /api/admin/habits/:habitId`) allowing admins to fix titles, frequencies, or archive broken records.
- **Governance Audit Log System (`audit_logs` table)**:
  - Automatically records administrative actions via `recordAuditLog(adminUsername, action, targetInfo)`:
    - User role modifications (`USER_ROLE_CHANGE`).
    - Account suspensions and activations (`USER_SUSPEND` / `USER_ACTIVATE`).
    - Account deletions (`USER_DELETE`).
    - Habit modifications and deletions (`HABIT_UPDATE` / `HABIT_DELETE`).
- **Audit Governance UI (`#audit-section`)**:
  - **System-Wide Audit**: View of the latest 25 administrative operations with timestamp, action pill, and target details.
  - **Specific User Audit Drill-Down**: User dropdown selector (`#audit-user-select`) and search input (`#audit-user-search`). Selecting a user displays their complete properties card alongside an isolated audit trail of all changes made to that specific account.
  - 1-Click "Audit" action button on every user row in the administrative table.

### Speaking Script / Presentation Narrative
Governance and accountability are built directly into the administrative console through our drill-down inspector and immutable audit logging system. Whenever an administrator modifies an account, changes user access levels, or deletes a habit, the action is automatically recorded in the PostgreSQL audit log with user details and timestamps. Administrators can review system-wide logs or drill down into a specific user's complete operational history with a single click.

---

## Slide 14: Future Enhancements & Scalability Roadmap

### Technical Details & Implementation Facts
- **Progressive Web App (PWA) & Offline Service Workers**:
  - Service Worker caching of static assets and client-side database caching via IndexedDB.
  - Background synchronization of check-ins when offline connectivity is restored.
- **Real-Time Multiplayer Habit Leagues**:
  - WebSocket/SSE connectivity for shared accountability groups, team challenges, and peer streak leaderboards.
- **Native Mobile Integration**:
  - Capacitor / Android WebView packaging leveraging our responsive Paper Mache layout and mobile device notifications.
- **AI-Powered Discipline & Momentum Insights**:
  - Local LLM heuristics analyzing drop-off patterns, warning users of high-risk lapse periods based on historical check-in times.
- **Cryptographic Export Verification**:
  - Cryptographically signed streak certificates allowing users to prove verifiable consistency for academic or employer programs.

### Speaking Script / Presentation Narrative
Looking forward, our architecture is well-positioned to expand into offline-first Progressive Web App synchronization and collaborative team habit leagues. Because our business logic is cleanly separated between the Node.js API and the Java evaluation engine, adding real-time WebSocket communication or native mobile wrappers via Capacitor requires zero architectural refactoring. Future releases will also explore client-side machine learning to detect habit fatigue patterns before a user breaks their streak.

---

## Slide 15: Conclusion & Technical Defense Summary

### Technical Details & Implementation Facts
- **Curriculum Alignment**: Successfully demonstrates mastery of:
  - Advanced Relational Database Design (3NF, foreign key cascading, composite unique constraints, indexes).
  - Polyglot System Integration (Node.js child process IPC communication with compiled Java binaries).
  - Object-Oriented Domain Modeling (Interfaces, abstract classes, polymorphism, custom exception hierarchies).
  - Enterprise Security Best Practices (JWT authentication, bcrypt hashing, RBAC, input sanitization, zero shell injection).
  - Modern Frontend Engineering (Modular Vanilla JS, responsive CSS custom variable design system, zero emojis, accessibility).
- **Core Value Proposition**: A robust, zero-distraction habit formation platform built on clean engineering principles, permanent records, and transparent mathematical scoring.

### Speaking Script / Presentation Narrative
In conclusion, Habit Streak Tracker represents a complete, production-ready software engineering project that unites robust backend engineering with an intentional, distraction-free user experience. By integrating PostgreSQL relational modeling, compiled Java object-oriented logic, secure role-based governance, and a tactile Paper Mache design system, we have proven that polyglot architectures can solve everyday productivity challenges cleanly and effectively. Thank you, and we look forward to answering your questions during our project defense.
