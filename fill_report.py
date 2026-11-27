import fitz  # PyMuPDF
import os

print('Starting report generation script...')
doc = fitz.open('report_template.pdf')

# Fonts & Colors
FONT = 'helv'
FONT_BOLD = 'hebo'
COLOR_TEXT = (44/255, 30/255, 22/255)       # Deep espresso #2c1e16
COLOR_MUTED = (110/255, 88/255, 73/255)    # Cocoa brown #6e5849
COLOR_PRIMARY = (111/255, 78/255, 55/255)  # Coffee brown #6f4e37
COLOR_RED = (169/255, 50/255, 38/255)      # Muted red
COLOR_GREEN = (74/255, 107/255, 71/255)    # Moss green

def white_out(page, x0, y0, x1, y1):
    rect = fitz.Rect(x0, y0, x1, y1)
    page.draw_rect(rect, color=(1, 1, 1), fill=(1, 1, 1))

# =========================================================================
# PAGE 1: COVER PAGE
# =========================================================================
p1 = doc[0]
# Cover fields:
# Name line: y0=538.6, y1=554.1, x0=114.6, x1=478.4
white_out(p1, 112, 536, 485, 553)
p1.insert_text((115, 550), 'Parikshit Patil (Lead), Om Narvane, Aditi Shinde, Nikita Kadam', fontname=FONT_BOLD, fontsize=10, color=COLOR_TEXT)

# Roll No line: y0=570.8, y1=586.3, x0=170.6, x1=268.6
white_out(p1, 168, 568, 300, 585)
p1.insert_text((172, 582), '2672690, 2672765, 2672772, 2672771', fontname=FONT_BOLD, fontsize=9.5, color=COLOR_TEXT)

# Division: y0=602.9, y1=618.4, x0=170.6, x1=268.6
white_out(p1, 168, 600, 300, 617)
p1.insert_text((172, 614), 'A', fontname=FONT_BOLD, fontsize=10.5, color=COLOR_TEXT)

# Academic Year: y0=635.1, y1=650.6, x0=170.2, x1=268.1
white_out(p1, 168, 632, 300, 649)
p1.insert_text((172, 646), '2026-2027', fontname=FONT_BOLD, fontsize=10.5, color=COLOR_TEXT)

# =========================================================================
# PAGE 2: TITLE & TEAM MEMBERS
# =========================================================================
p2 = doc[1]
# Title underline: y0=114.8, y1=134.7, x0=68.0, x1=536.0
white_out(p2, 65, 112, 540, 133)
p2.insert_text((68, 128), 'Habit Streak Tracker (Web-Based Daily Habit & Streak Platform)', fontname=FONT_BOLD, fontsize=11, color=COLOR_PRIMARY)

team_members = [
    ('Parikshit Patil', '2672690', 'A', 'CS-2672690', 205.3, 251.1),
    ('Om Narvane',      '2672765', 'A', 'CS-2672765', 296.9, 342.6),
    ('Aditi Shinde',    '2672772', 'A', 'CS-2672772', 388.4, 434.2),
    ('Nikita Kadam',    '2672771', 'A', 'CS-2672771', 480.0, 525.8),
]

for name, roll, div, mid, y_name, y_roll in team_members:
    # Name underline: x0=150 to 380
    white_out(p2, 148, y_name - 2, 382, y_name + 12)
    p2.insert_text((152, y_name + 10), name, fontname=FONT_BOLD, fontsize=10, color=COLOR_TEXT)
    
    # Div underline: x0=410 to 445
    white_out(p2, 408, y_name - 2, 445, y_name + 12)
    p2.insert_text((415, y_name + 10), div, fontname=FONT_BOLD, fontsize=10, color=COLOR_TEXT)
    
    # Roll No underline: x0=145 to 232
    white_out(p2, 143, y_roll - 2, 235, y_roll + 12)
    p2.insert_text((148, y_roll + 10), roll, fontname=FONT_BOLD, fontsize=9.5, color=COLOR_TEXT)
    
    # Member ID underline: x0=340 to 446
    white_out(p2, 338, y_roll - 2, 448, y_roll + 12)
    p2.insert_text((345, y_roll + 10), mid, fontname=FONT, fontsize=9.5, color=COLOR_TEXT)

# Member 5 empty clear
white_out(p2, 65, 565, 455, 635)
p2.insert_text((104, 582), '[Solo / 4-Member Group Project]', fontname=FONT, fontsize=8.5, color=COLOR_MUTED)

# Project Guide Name: y0=683.1, y1=700.9, x0=68.0, x1=491.9
white_out(p2, 65, 680, 500, 700)
p2.insert_text((68, 696), 'Prof. Sheetal Patil', fontname=FONT_BOLD, fontsize=11, color=COLOR_TEXT)

# =========================================================================
# PAGE 3: CERTIFICATE
# =========================================================================
p3 = doc[2]
# "Mr. / Miss. ________" line: y0=371.2
white_out(p3, 240, 368, 545, 385)
p3.insert_text((245, 382), 'Parikshit Patil, Om Narvane, Aditi Shinde, Nikita Kadam', fontname=FONT_BOLD, fontsize=9.5, color=COLOR_TEXT)

# Roll No. line: y0=387.3
white_out(p3, 105, 385, 260, 402)
p3.insert_text((110, 399), '2672690, 2672765, 2672772, 2672771', fontname=FONT_BOLD, fontsize=9, color=COLOR_TEXT)

# Date line: y0=483.8
p3.insert_text((115, 497), '26 / 11 / 2026', fontname=FONT_BOLD, fontsize=10, color=COLOR_TEXT)

# Project Guide on certificate:
p3.insert_text((68, 595), 'Prof. Sheetal Patil', fontname=FONT_BOLD, fontsize=10.5, color=COLOR_PRIMARY)

# =========================================================================
# PAGE 4: INDEX / TABLE OF CONTENTS
# =========================================================================
p4 = doc[3]
# Fill page numbers into the table on page 4
# Table rects: col_sr: 74-117, col_name: 117-365, col_page: 365-464, col_sign: 464-567
index_pages = [
    (145.5, 171.5, '5'),        # 1. Introduction
    (171.5, 211.5, '6'),        # 2. Problem Definition
    (211.5, 260.5, '6'),        # 3. Scope & Objectives
    (260.5, 299.5, '7'),        # 4. Platform (H/W, S/W)
    (299.5, 397.5, '7 - 10'),   # 5. Need, ER, DB, Data Dict
    (397.5, 502.5, '11 - 15'),  # 6. UML Diagrams
    (502.5, 552.5, '16 - 20'),  # 7. Sample Screens
    (552.5, 601.5, '21'),       # 8. Limitations
    (601.5, 651.5, '21'),       # 9. Conclusion & Future
    (651.5, 700.5, '22'),       # 10. References
]

for y_top, y_bot, pstr in index_pages:
    y_mid = (y_top + y_bot) / 2 + 3
    p4.insert_text((400, y_mid), pstr, fontname=FONT_BOLD, fontsize=9, color=COLOR_TEXT)
    p4.insert_text((495, y_mid), 'Complete', fontname=FONT, fontsize=8.5, color=COLOR_MUTED)

# =========================================================================
# PAGE 5: 1. INTRODUCTION OF PROJECT
# =========================================================================
p5 = doc[4]
intro_text = (
    "In modern academic and professional settings, personal productivity and daily consistency are "
    "paramount. Traditional paper journals lack real-time synchronization, backup redundancy, and "
    "automated quantitative streak analysis. Conversely, modern productivity tools are often saturated "
    "with excessive notifications, complex hierarchies, and subscription paywalls that distract users "
    "from their primary objective: sustained habit execution.\n\n"
    "The Habit Streak Tracker project is an engineering solution developed for the NEP 2024 curriculum "
    "at Modern College (Autonomous), Pune. It delivers a high-performance, distraction-free habit "
    "monitoring and streak computation environment. The system merges an intuitive 'Warm Brown / Espresso' "
    "tactile aesthetic with robust enterprise-grade technologies: Node.js, Express, PostgreSQL with ACID "
    "compliance, WebSockets for bidirectional event streaming, and an external Java Virtual Machine (JVM) "
    "bridge for intensive streak algorithms and telemetry."
)

p5.insert_textbox(fitz.Rect(75, 145, 540, 310), intro_text, fontname=FONT, fontsize=9.5, color=COLOR_TEXT, lineheight=1.4)

intro_bullets = [
    "Key Architectural Pillars:",
    "• Single-Page Reactive Matrix: Live weekly tracking grid with instant check-in toggles and dynamic counter updates.",
    "• Relational 3NF Integrity: Complete foreign key constraints with ON DELETE CASCADE in PostgreSQL.",
    "• Real-Time WebSockets: Instant multi-client broadcast of check-in completions and streak milestones via Socket.io.",
    "• Dual-Role RBAC & Security: Separate Standard User and Administrator tiers with IDOR checks, bcrypt hashing, and CSRF protection.",
    "• JVM Mathematical Bridge: High-precision streak and momentum scoring powered by Java ProcessBuilder subprocesses."
]

by = 325
for b in intro_bullets:
    is_head = b.startswith("Key")
    p5.insert_text((75, by), b, fontname=FONT_BOLD if is_head else FONT, fontsize=9.2, color=COLOR_PRIMARY if is_head else COLOR_TEXT)
    by += 18

p5.insert_textbox(fitz.Rect(75, 465, 540, 680), 
    "Organization of the Field Project:\n"
    "This report documents the software engineering lifecycle of Habit Streak Tracker, including requirement "
    "elicitation, Entity-Relationship modeling, relational 3NF normalization, comprehensive data dictionary, "
    "UML structural and behavioral models (Sequence, Use Case, Architecture, Class, and State Machine diagrams), "
    "high-fidelity screen captures, limitations, and future scalability roadmap.",
    fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.4)

# =========================================================================
# PAGE 6: 2. PROBLEM DEFINITION & 3. SCOPE AND OBJECTIVES
# =========================================================================
p6 = doc[5]
prob_text = (
    "2. Problem Definition:\n"
    "Individuals attempting to cultivate sustained personal habits (such as coding, academic study, reading, "
    "and fitness) face frequent habit decay due to the lack of visible accountability and quantitative progress metrics. "
    "Existing mobile applications introduce severe friction: forced cloud signups, intrusive advertisements, complex UI "
    "navigation, and inability to handle integrated ad-hoc to-do checklists alongside recurring habits.\n\n"
    "Furthermore, multi-user platforms often lack administrative governance, leaving no mechanism to audit system integrity, "
    "inspect broken streaks, or monitor JVM background computation engines. The Habit Streak Tracker is specifically engineered "
    "to solve these issues by providing a deterministic, offline-capable, highly responsive client-server tracker."
)
p6.insert_textbox(fitz.Rect(75, 125, 540, 365), prob_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.35)

scope_text = (
    "3. Scope and Objectives of Proposed System:\n"
    "• Scope: The system encompasses a full-stack multi-user application featuring guest landing, dual-sided coin login, "
    "interactive daily habit matrix, to-do checklists with target deadlines, streak calculation engines, and administrative "
    "telemetry controls.\n\n"
    "• Objectives:\n"
    "  1. Automated Streak Computation: Accurately calculate current and longest consecutive daily streaks with zero manual calculations.\n"
    "  2. Dual-Sided Secure Authentication: Provide a coin-flip interface for standard users and administrators with secure token cookies.\n"
    "  3. Relational Data Integrity: Guarantee referential consistency in PostgreSQL, ensuring user deletions cascade cleanly.\n"
    "  4. Live Event Synchronization: Propagate daily progress across all open sessions via WebSockets without manual page refresh.\n"
    "  5. Administrative Governance: Enable administrators to manage accounts, reset passwords, inspect habits, and view JVM telemetry logs."
)
p6.insert_textbox(fitz.Rect(75, 435, 540, 730), scope_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.35)

# =========================================================================
# PAGE 7: 4. PLATFORM (H/W, S/W) & 5. END USERS
# =========================================================================
p7 = doc[6]
# White out the 7 blank lines for Platform
white_out(p7, 65, 70, 520, 265)

hw_sw_items = [
    ("Hardware Requirements:", True),
    ("  • Processor: Intel Core i3 / AMD Ryzen 3 or higher (Dual-Core 2.0 GHz+)", False),
    ("  • Primary Memory (RAM): Minimum 4 GB RAM (8 GB recommended for concurrent PostgreSQL & JVM)", False),
    ("  • Storage: 200 MB free hard disk space for application files, dependencies, and database storage", False),
    ("Software Requirements & Technology Stack:", True),
    ("  • Operating System: Windows 10/11, Ubuntu 22.04 LTS, or macOS 12+ (Cross-platform)", False),
    ("  • Runtime Environments: Node.js (v18.x / v20.x LTS) & Java OpenJDK (JRE 17+ / 21+)", False),
    ("  • Database Engine: PostgreSQL 14+ / 16+ Relational Database Management System", False),
    ("  • Frontend Tech: Vanilla HTML5, Modern CSS3 (Warm Brown Palette), Vanilla JavaScript ES6+", False),
    ("  • Backend Frameworks: Express.js, Socket.io, pg pool, bcryptjs, jsonwebtoken, cookie-parser", False),
    ("  • Version Control & Tools: Git, GitHub, VS Code, Google Antigravity Agentic IDE", False)
]

py_hw = 72
for text, is_bold in hw_sw_items:
    p7.insert_text((75, py_hw), text, fontname=FONT_BOLD if is_bold else FONT, fontsize=8.2, color=COLOR_PRIMARY if is_bold else COLOR_TEXT)
    py_hw += 14.5

# End users section (below line 354.2)
white_out(p7, 65, 370, 540, 740)
end_user_text = (
    "Identification of End Users of the System:\n\n"
    "1. Students & Academic Learners:\n"
    "   Requires reliable tracking of daily revision schedules, coding problem practice, coursework deadlines, "
    "   and project milestones without distraction or clutter.\n\n"
    "2. Software Developers & Engineering Professionals:\n"
    "   Utilizes streak tracking to enforce deep work sessions, GitHub commit rhythms, documentation reading, "
    "   and algorithm benchmarking.\n\n"
    "3. Fitness & Wellness Enthusiasts:\n"
    "   Monitors recurring daily wellness habits (meditation, hydration, workouts) using visual weekly matrix "
    "   confirmations and milestone celebratory indicators.\n\n"
    "4. System Administrators & Academic Evaluators:\n"
    "   Leverages the Admin Console to audit user populations, inspect database health, monitor JVM bridge "
    "   daemon outputs, and verify snapshot backup restorations."
)
p7.insert_textbox(fitz.Rect(75, 375, 540, 730), end_user_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.4)

# =========================================================================
# PAGE 8: ENTITY RELATIONSHIP (ER) DIAGRAM
# =========================================================================
p8 = doc[7]
# Overlay ER diagram image
p8.insert_image(fitz.Rect(65, 80, 545, 735), filename='temp_diagrams/er_diagram.png')

# =========================================================================
# PAGE 9: NORMALIZED DATABASE DESIGN
# =========================================================================
p9 = doc[8]
norm_text = (
    "Relational Database Normalization Analysis (1NF to 3NF):\n\n"
    "The Habit Streak Tracker schema is normalized up to Third Normal Form (3NF) in PostgreSQL to eliminate "
    "data redundancy, insertion anomalies, update discrepancies, and deletion hazards:\n\n"
    "• First Normal Form (1NF):\n"
    "  Every table has an explicit Primary Key (`id SERIAL PRIMARY KEY`). All columns store atomic, indivisible values "
    "  (e.g., date, timestamps, text strings). Repeating groups are completely avoided.\n\n"
    "• Second Normal Form (2NF):\n"
    "  All tables are in 1NF, and all non-key attributes are fully functionally dependent on the entire primary key. "
    "  There are no composite primary keys with partial functional dependencies.\n\n"
    "• Third Normal Form (3NF):\n"
    "  The schema is in 2NF, and no non-prime attribute is transitively dependent on the primary key. All foreign keys "
    "  reference parent primary keys with `ON DELETE CASCADE` integrity constraints.\n\n"
    "Relational Schemas in 3NF Specification:\n"
    "1. USERS (id [PK], username [UNIQUE], email [UNIQUE], password_hash, role, status, created_at)\n"
    "2. HABITS (id [PK], user_id [FK -> USERS.id], name, category, frequency, target_count, archived, created_at)\n"
    "3. CHECK_INS (id [PK], habit_id [FK -> HABITS.id], check_in_date, completed_at, status, notes)\n"
    "4. STREAKS (id [PK], habit_id [FK -> HABITS.id, UNIQUE], current_streak, longest_streak, last_check_in, updated_at)\n"
    "5. TODOS (id [PK], user_id [FK -> USERS.id], title, due_date, is_completed, created_at)"
)
p9.insert_textbox(fitz.Rect(75, 80, 540, 730), norm_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.4)

# =========================================================================
# PAGE 10: DATA DICTIONARY
# =========================================================================
p10 = doc[9]

dd_text = (
    "Comprehensive Data Dictionary Specification:\n\n"
    "Table 1: USERS\n"
    "  • id: SERIAL (Integer, PK) — Unique auto-incrementing user identification number.\n"
    "  • username: VARCHAR(100) (NOT NULL, UNIQUE) — Account login identifier.\n"
    "  • email: VARCHAR(255) (NOT NULL, UNIQUE) — Account verification and communication email.\n"
    "  • password_hash: TEXT (NOT NULL) — Salted bcrypt password hash.\n"
    "  • role: VARCHAR(20) (DEFAULT 'standard_user') — Access tier: 'standard_user' or 'admin'.\n"
    "  • status: VARCHAR(20) (DEFAULT 'active') — Account state: 'active' or 'suspended'.\n"
    "  • created_at: TIMESTAMPTZ (DEFAULT NOW()) — Account registration timestamp.\n\n"
    "Table 2: HABITS\n"
    "  • id: SERIAL (Integer, PK) — Unique habit record identification number.\n"
    "  • user_id: INT (NOT NULL, FK -> users.id ON DELETE CASCADE) — Owner reference.\n"
    "  • name: VARCHAR(255) (NOT NULL) — Habit title / descriptive name.\n"
    "  • category: VARCHAR(100) — Classification tag (Fitness, Study, Development, Wellness).\n"
    "  • frequency: VARCHAR(50) (DEFAULT 'daily') — Repetition schedule.\n"
    "  • target_count: INT (DEFAULT 1) — Quantifiable daily target repetitions.\n"
    "  • archived: BOOLEAN (DEFAULT FALSE) — Soft-archive status flag.\n\n"
    "Table 3: CHECK_INS\n"
    "  • id: SERIAL (Integer, PK) — Check-in event identifier.\n"
    "  • habit_id: INT (NOT NULL, FK -> habits.id ON DELETE CASCADE) — Target habit.\n"
    "  • check_in_date: DATE (NOT NULL) — Calendar date of completion.\n"
    "  • completed_at: TIMESTAMPTZ (DEFAULT NOW()) — Exact recorded completion timestamp.\n"
    "  • status: VARCHAR(20) (DEFAULT 'completed') — Execution state.\n\n"
    "Table 4: STREAKS\n"
    "  • id: SERIAL (Integer, PK) — Streak calculation metrics record.\n"
    "  • habit_id: INT (NOT NULL, UNIQUE, FK -> habits.id ON DELETE CASCADE) — Associated habit.\n"
    "  • current_streak: INT (DEFAULT 0) — Active consecutive days without interruption.\n"
    "  • longest_streak: INT (DEFAULT 0) — Historical maximum consecutive streak record.\n\n"
    "Table 5: TODOS\n"
    "  • id: SERIAL (Integer, PK) — Ad-hoc task identifier.\n"
    "  • user_id: INT (NOT NULL, FK -> users.id ON DELETE CASCADE) — Task owner.\n"
    "  • title: VARCHAR(255) (NOT NULL) — Task description.\n"
    "  • due_date: DATE (OPTIONAL) — Target completion deadline.\n"
    "  • is_completed: BOOLEAN (DEFAULT FALSE) — Completion toggle status."
)
p10.insert_textbox(fitz.Rect(75, 55, 540, 735), dd_text, fontname=FONT, fontsize=8.2, color=COLOR_TEXT, lineheight=1.28)

# =========================================================================
# PAGE 11: UML SEQUENCE DIAGRAM
# =========================================================================
p11 = doc[10]
p11.insert_image(fitz.Rect(65, 120, 545, 735), filename='temp_diagrams/sequence_diagram.png')

# =========================================================================
# PAGE 12: UML USE CASE DIAGRAM
# =========================================================================
p12 = doc[11]
p12.insert_image(fitz.Rect(65, 80, 545, 735), filename='temp_diagrams/use_case_diagram.png')

# =========================================================================
# PAGE 13: SYSTEM ARCHITECTURE DIAGRAM
# =========================================================================
p13 = doc[12]
p13.insert_image(fitz.Rect(65, 80, 545, 735), filename='temp_diagrams/architecture_diagram.png')

# =========================================================================
# PAGE 14: CLASS DIAGRAM
# =========================================================================
p14 = doc[13]
p14.insert_image(fitz.Rect(65, 80, 545, 735), filename='temp_diagrams/class_diagram.png')

# =========================================================================
# PAGE 15: STATE MACHINE DIAGRAM
# =========================================================================
p15 = doc[14]
p15.insert_image(fitz.Rect(65, 80, 545, 735), filename='temp_diagrams/state_diagram.png')

# =========================================================================
# PAGE 16: SCREEN 1 - LANDING & PUBLIC HERO UI
# =========================================================================
p16 = doc[15]
p16.insert_text((75, 115), 'Figure 7.1: Public Landing Page & Interactive 3x7 Weekly Demo Grid', fontname=FONT_BOLD, fontsize=10, color=COLOR_PRIMARY)
p16.insert_image(fitz.Rect(65, 130, 545, 735), filename='temp_diagrams/screen_landing.png')

# =========================================================================
# PAGE 17: SCREEN 2 - "TWO SIDES OF A COIN" LOGIN UI
# =========================================================================
p17 = doc[16]
p17.insert_text((75, 80), '7. Sample Input / Output Screens (Continued)', fontname=FONT_BOLD, fontsize=11, color=COLOR_TEXT)
p17.insert_text((75, 105), 'Figure 7.2: Unified Two-Sided Coin Login & Administrative Secret Key Registration', fontname=FONT_BOLD, fontsize=10, color=COLOR_PRIMARY)
p17.insert_image(fitz.Rect(65, 120, 545, 735), filename='temp_diagrams/screen_login.png')

# =========================================================================
# PAGE 18: SCREEN 3 - USER DASHBOARD & HABITS MATRIX
# =========================================================================
p18 = doc[17]
p18.insert_text((75, 80), '7. Sample Input / Output Screens (Continued)', fontname=FONT_BOLD, fontsize=11, color=COLOR_TEXT)
p18.insert_text((75, 105), 'Figure 7.3: Authenticated User Dashboard with KPI Cards and Weekly Streak Ledger', fontname=FONT_BOLD, fontsize=10, color=COLOR_PRIMARY)
p18.insert_image(fitz.Rect(65, 120, 545, 735), filename='temp_diagrams/screen_dashboard.png')

# =========================================================================
# PAGE 19: SCREEN 4 - TO-DO CHECKLIST & CREATION MODALS
# =========================================================================
p19 = doc[18]
p19.insert_text((75, 80), '7. Sample Input / Output Screens (Continued)', fontname=FONT_BOLD, fontsize=11, color=COLOR_TEXT)
p19.insert_text((75, 105), 'Figure 7.4: Integrated To-Do Task Checklist & Habit Configuration Modal', fontname=FONT_BOLD, fontsize=10, color=COLOR_PRIMARY)
p19.insert_image(fitz.Rect(65, 120, 545, 735), filename='temp_diagrams/screen_todos.png')

# =========================================================================
# PAGE 20: SCREEN 5 - ADMIN CONSOLE & JVM LOGS
# =========================================================================
p20 = doc[19]
p20.insert_text((75, 80), '7. Sample Input / Output Screens (Continued)', fontname=FONT_BOLD, fontsize=11, color=COLOR_TEXT)
p20.insert_text((75, 105), 'Figure 7.5: Administrative Management Console with User Controls and JVM Telemetry', fontname=FONT_BOLD, fontsize=10, color=COLOR_PRIMARY)
p20.insert_image(fitz.Rect(65, 120, 545, 735), filename='temp_diagrams/screen_admin.png')

# =========================================================================
# PAGE 21: 8. LIMITATIONS & 9. CONCLUSION & FUTURE ENHANCEMENTS
# =========================================================================
p21 = doc[20]
# White out lines for Section 8 & Section 9
white_out(p21, 65, 75, 530, 325)
white_out(p21, 65, 355, 530, 635)

limitations_text = (
    "1. Network Dependency for Live Synchronization: Real-time multi-tab synchronization relies on an active WebSocket connection.\n"
    "2. Time Zone Edge Cases: Check-ins made around midnight (11:59 PM to 12:01 AM) depend on client-side UTC offset conversion.\n"
    "3. Single-Server JVM Bridge: The Java subprocess engine is invoked locally via ProcessBuilder rather than a distributed gRPC service.\n"
    "4. Mobile Native Integration: Currently optimized as a responsive Progressive Web App (PWA) rather than a native iOS/Android APK."
)
p21.insert_textbox(fitz.Rect(80, 78, 540, 320), limitations_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.4)

conclusion_text = (
    "Conclusion:\n"
    "The Habit Streak Tracker successfully demonstrates a production-grade, full-stack software application "
    "developed under the NEP 2024 academic framework. By uniting a clean utilitarian Warm Brown design language with "
    "a resilient PostgreSQL relational back-end, WebSocket streaming, and a high-precision Java computation bridge, "
    "the platform delivers superior accountability, zero clutter, and deterministic streak computation.\n\n"
    "Future Enhancements:\n"
    "1. Native Mobile Applications: Compiling Flutter / React Native clients sharing the existing Express REST APIs.\n"
    "2. Machine Learning Habit Analytics: Predictive decay modeling using Python/Scikit-learn to forecast streak drop-offs.\n"
    "3. Social Accountability Groups: Encrypted peer-to-peer accountability circles with shared streak leaderboards.\n"
    "4. Distributed Microservices: Containerizing the Java Streak Engine with Docker and Kubernetes for high horizontal scale."
)
p21.insert_textbox(fitz.Rect(80, 360, 540, 630), conclusion_text, fontname=FONT, fontsize=9.2, color=COLOR_TEXT, lineheight=1.35)

# =========================================================================
# PAGE 22: 10. REFERENCES AND BIBLIOGRAPHY
# =========================================================================
p22 = doc[21]
white_out(p22, 65, 72, 530, 635)

references_items = [
    "Books & Standard Literature:",
    "1. Pressman, R. S., & Maxim, B. R. (2020). Software Engineering: A Practitioner's Approach (9th ed.). McGraw-Hill Education.",
    "2. Silberschatz, A., Korth, H. F., & Sudarshan, S. (2019). Database System Concepts (7th ed.). McGraw-Hill Education.",
    "3. Clear, James. (2018). Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones. Penguin Random House.",
    "4. Flanagan, David. (2020). JavaScript: The Definitive Guide (7th ed.). O'Reilly Media.",
    "5. Bloch, Joshua. (2018). Effective Java (3rd ed.). Addison-Wesley Professional.",
    "",
    "Documentation, Specifications & Official Manuals:",
    "6. PostgreSQL Global Development Group. (2024). PostgreSQL 16.3 Documentation. https://www.postgresql.org/docs/",
    "7. Node.js Foundation. (2024). Node.js v20 LTS Runtime Documentation. https://nodejs.org/api/",
    "8. Express.js Project. (2024). Fast, unopinionated, minimalist web framework for Node.js. https://expressjs.com/",
    "9. Socket.io Contributors. (2024). Socket.io Bidirectional Event-Based Protocol Specification. https://socket.io/docs/v4/",
    "10. Mozilla Developer Network (MDN). (2024). Web APIs, DOM Manipulation, and CSS Custom Properties. https://developer.mozilla.org/",
    "11. Savitribai Phule Pune University & Modern College (Autonomous). (2024). T.Y. B.Sc. Computer Science NEP 2024 Guidelines.",
    "12. OWASP Foundation. (2023). OWASP Top 10 Web Application Security Risks: Broken Access Control & IDOR Prevention."
]

py_ref = 75
for r in references_items:
    if not r:
        py_ref += 8
        continue
    is_hdr = r.startswith("Books") or r.startswith("Docu")
    p22.insert_text((75, py_ref), r, fontname=FONT_BOLD if is_hdr else FONT, fontsize=8.2, color=COLOR_PRIMARY if is_hdr else COLOR_TEXT)
    py_ref += 18.5

# Save final populated PDF
output_path = 'filled_report.pdf'
doc.save(output_path, garbage=4, deflate=True)
doc.close()
print(f'Successfully generated {output_path} (File size: {os.path.getsize(output_path) / 1024:.1f} KB)')
