import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

os.makedirs('temp_diagrams', exist_ok=True)

def save_fig(fig, filename):
    filepath = os.path.join('temp_diagrams', filename)
    fig.savefig(filepath, dpi=300, bbox_inches='tight', pad_inches=0.1)
    plt.close(fig)
    print(f'Generated {filepath}')

# -------------------------------------------------------------
# 1. ER DIAGRAM (Page 8)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Color palette: Clean academic tech style
box_bg = '#fdfbf7'
border_color = '#2c1e16'
header_bg = '#6f4e37'
header_text = '#ffffff'
line_color = '#4a3b32'

def draw_entity(x, y, w, h, title, attributes, pk_count=1):
    # Header
    ax.add_patch(patches.Rectangle((x, y + h - 4.5), w, 4.5, facecolor=header_bg, edgecolor=border_color, linewidth=1.5))
    ax.text(x + w/2, y + h - 2.5, title, color=header_text, weight='bold', fontsize=10, ha='center', va='center', fontfamily='sans-serif')
    # Body
    ax.add_patch(patches.Rectangle((x, y), w, h - 4.5, facecolor=box_bg, edgecolor=border_color, linewidth=1.5))
    line_y = y + h - 7.5
    for i, attr in enumerate(attributes):
        is_pk = i < pk_count
        prefix = 'PK ' if is_pk else ('FK ' if 'FK' in attr else '   ')
        weight = 'bold' if is_pk else 'normal'
        ax.text(x + 2, line_y, attr, color='#2c1e16', fontsize=8.5, weight=weight, va='center', fontfamily='monospace')
        line_y -= 3.2

def draw_diamond(cx, cy, w, h, label):
    pts = [[cx, cy + h/2], [cx + w/2, cy], [cx, cy - h/2], [cx - w/2, cy]]
    ax.add_patch(patches.Polygon(pts, facecolor='#ebe1d3', edgecolor=border_color, linewidth=1.2))
    ax.text(cx, cy, label, color='#2c1e16', fontsize=8, weight='bold', ha='center', va='center')

# Entities
draw_entity(8, 68, 38, 26, 'USERS', ['id : SERIAL (PK)', 'username : VARCHAR(100)', 'email : VARCHAR(255)', 'password_hash : TEXT', 'role : VARCHAR(20)', 'status : VARCHAR(20)', 'created_at : TIMESTAMPTZ'], pk_count=1)
draw_entity(56, 68, 38, 26, 'HABITS', ['id : SERIAL (PK)', 'user_id : INT (FK)', 'name : VARCHAR(255)', 'category : VARCHAR(100)', 'frequency : VARCHAR(50)', 'target_count : INT', 'archived : BOOLEAN'], pk_count=1)
draw_entity(56, 24, 38, 24, 'CHECK_INS', ['id : SERIAL (PK)', 'habit_id : INT (FK)', 'check_in_date : DATE', 'completed_at : TIMESTAMPTZ', 'status : VARCHAR(20)', 'notes : TEXT'], pk_count=1)
draw_entity(8, 24, 38, 24, 'TODOS', ['id : SERIAL (PK)', 'user_id : INT (FK)', 'title : VARCHAR(255)', 'due_date : DATE', 'is_completed : BOOLEAN', 'created_at : TIMESTAMPTZ'], pk_count=1)
draw_entity(32, 2, 38, 17, 'STREAKS', ['id : SERIAL (PK)', 'habit_id : INT (FK)', 'current_streak : INT', 'longest_streak : INT', 'last_check_in : DATE'], pk_count=1)

# Relationships
# USERS - HAS - HABITS
ax.plot([46, 56], [81, 81], color=line_color, lw=1.5)
draw_diamond(51, 81, 7, 5, 'HAS')
ax.text(47, 82.5, '1', fontsize=9, weight='bold', color=line_color)
ax.text(54.5, 82.5, 'N', fontsize=9, weight='bold', color=line_color)

# HABITS - LOGS - CHECK_INS
ax.plot([75, 75], [68, 48], color=line_color, lw=1.5)
draw_diamond(75, 58, 8, 5, 'LOGS')
ax.text(76.5, 66, '1', fontsize=9, weight='bold', color=line_color)
ax.text(76.5, 49.5, 'N', fontsize=9, weight='bold', color=line_color)

# USERS - OWNS - TODOS
ax.plot([27, 27], [68, 48], color=line_color, lw=1.5)
draw_diamond(27, 58, 8, 5, 'OWNS')
ax.text(28.5, 66, '1', fontsize=9, weight='bold', color=line_color)
ax.text(28.5, 49.5, 'N', fontsize=9, weight='bold', color=line_color)

# HABITS - COMPUTES - STREAKS
ax.plot([75, 75, 70], [24, 10, 10], color=line_color, lw=1.5)
draw_diamond(75, 17, 8, 5, 'MAPS')
ax.text(76.5, 22.5, '1', fontsize=9, weight='bold', color=line_color)
ax.text(71.5, 11.5, '1', fontsize=9, weight='bold', color=line_color)

ax.text(50, 96, 'Entity Relationship Model (PostgreSQL Relational Schema)', fontsize=12, weight='bold', ha='center', color=border_color)
save_fig(fig, 'er_diagram.png')

# -------------------------------------------------------------
# 2. SEQUENCE DIAGRAM (Page 11)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Lifelines
actors = [
    (15, 'Client Browser\n(Vanilla JS UI)'),
    (38, 'Express API Gateway\n(Auth & Middleware)'),
    (62, 'PostgreSQL DB\n(Pool Transaction)'),
    (85, 'Java Bridge JVM\n(Streak Engine)')
]

for x, name in actors:
    ax.add_patch(patches.Rectangle((x - 10, 90), 20, 6, facecolor=header_bg, edgecolor=border_color, lw=1.2))
    ax.text(x, 93, name, color=header_text, weight='bold', fontsize=7.5, ha='center', va='center')
    ax.plot([x, x], [12, 90], color='#b0a295', linestyle='--', lw=1.2)

# Activation bars
ax.add_patch(patches.Rectangle((14, 20), 2, 65, facecolor='#ebe1d3', edgecolor=border_color, lw=1))
ax.add_patch(patches.Rectangle((37, 25), 2, 57, facecolor='#ebe1d3', edgecolor=border_color, lw=1))
ax.add_patch(patches.Rectangle((61, 38), 2, 38, facecolor='#ebe1d3', edgecolor=border_color, lw=1))
ax.add_patch(patches.Rectangle((84, 45), 2, 22, facecolor='#ebe1d3', edgecolor=border_color, lw=1))

def draw_msg(y, x1, x2, text, is_dashed=False):
    style = '->' if not is_dashed else '-->'
    ls = '--' if is_dashed else '-'
    ax.annotate('', xy=(x2, y), xytext=(x1, y),
                arrowprops=dict(arrowstyle='->', linestyle=ls, color='#2c1e16', lw=1.2))
    ax.text((x1 + x2)/2, y + 1.2, text, fontsize=7.5, ha='center', va='bottom', color='#2c1e16', weight='bold' if not is_dashed else 'normal')

draw_msg(82, 16, 37, '1. POST /api/habits/:id/check-in {date, status}')
draw_msg(76, 37, 37, '2. Verify JWT & IDOR check', is_dashed=True)
draw_msg(70, 39, 61, '3. INSERT INTO check_ins (habit_id, date)')
draw_msg(64, 61, 39, '4. Check-in record created (201 OK)', is_dashed=True)
draw_msg(58, 39, 84, '5. ProcessBuilder: invokeStreakEngine(history)')
draw_msg(52, 84, 84, '6. Calculate exponential momentum', is_dashed=True)
draw_msg(46, 84, 39, '7. Return streak: {current: 12, best: 15}', is_dashed=True)
draw_msg(40, 39, 61, '8. UPDATE streaks SET current = 12')
draw_msg(34, 61, 39, '9. Transaction committed', is_dashed=True)
draw_msg(28, 37, 16, '10. JSON response & Socket.io broadcast', is_dashed=True)
draw_msg(22, 16, 16, '11. Re-render Grid & trigger Toast alert', is_dashed=True)

ax.text(50, 98, 'Sequence Diagram: Habit Daily Check-in & Real-Time Calculation Flow', fontsize=11, weight='bold', ha='center', color=border_color)
save_fig(fig, 'sequence_diagram.png')

# -------------------------------------------------------------
# 3. USE CASE DIAGRAM (Page 12)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# System boundary
ax.add_patch(patches.Rectangle((28, 6), 56, 86, facecolor='#fffdfa', edgecolor=border_color, lw=1.5, linestyle='-'))
ax.text(56, 89, 'Habit Streak Tracker System Boundary', fontsize=10, weight='bold', ha='center', color=border_color)

# Use cases
use_cases = [
    (56, 81, 'Register / Authenticate Account'),
    (56, 71, 'Create / Categorize Daily Habits'),
    (56, 61, 'Log Daily Habit Check-ins (Matrix)'),
    (56, 51, 'Manage To-Do List & Deadlines'),
    (56, 41, 'View Streaks & Analytics KPIs'),
    (56, 31, 'Toggle Live WebSocket Updates'),
    (56, 21, 'Admin: Manage Users & Roles'),
    (56, 11, 'Admin: JVM Bridge Telemetry & Logs')
]

for cx, cy, label in use_cases:
    ax.add_patch(patches.Ellipse((cx, cy), 46, 6.8, facecolor='#ebe1d3', edgecolor=border_color, lw=1.2))
    ax.text(cx, cy, label, fontsize=8, ha='center', va='center', weight='bold', color='#2c1e16')

# Actors
def draw_actor(x, y, name):
    # Head
    ax.add_patch(patches.Circle((x, y + 4), 2.2, facecolor='#fff', edgecolor=border_color, lw=1.3))
    # Body
    ax.plot([x, x], [y - 3, y + 1.8], color=border_color, lw=1.4)
    # Arms
    ax.plot([x - 3.5, x + 3.5], [y - 0.5, y - 0.5], color=border_color, lw=1.4)
    # Legs
    ax.plot([x, x - 3], [y - 3, y - 7.5], color=border_color, lw=1.4)
    ax.plot([x, x + 3], [y - 3, y - 7.5], color=border_color, lw=1.4)
    ax.text(x, y - 10, name, fontsize=8, weight='bold', ha='center', color=border_color)

draw_actor(14, 60, 'Registered\nUser')
draw_actor(14, 25, 'Visitor\n(Guest)')
draw_actor(93, 40, 'System\nAdministrator')

# Connections User
for cy in [81, 71, 61, 51, 41, 31]:
    ax.plot([17, 33], [60, cy], color=line_color, lw=1)

# Connections Visitor
ax.plot([17, 33], [25, 81], color=line_color, lw=1, linestyle='--')

# Connections Admin
for cy in [81, 21, 11]:
    ax.plot([90, 79], [40, cy], color='#8c3b2b', lw=1.2)

ax.text(50, 96, 'Use Case Diagram: Primary Actors and Functional Capabilities', fontsize=11, weight='bold', ha='center', color=border_color)
save_fig(fig, 'use_case_diagram.png')

# -------------------------------------------------------------
# 4. SYSTEM ARCHITECTURE DIAGRAM (Page 13)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Tier 1: Client Tier
ax.add_patch(patches.Rectangle((8, 68), 84, 24, facecolor='#fbf8f3', edgecolor=border_color, lw=1.5))
ax.text(10, 89, 'TIER 1: PRESENTATION LAYER (BROWSER CLIENT)', fontsize=9, weight='bold', color=header_bg)
draw_entity(12, 71, 24, 15, 'Interactive UI', ['- Vanilla HTML5 / CSS3', '- Warm Brown Palette', '- Zero-Emoji Component'], pk_count=0)
draw_entity(39, 71, 24, 15, 'State & View Engine', ['- layout.js (Shared)', '- login.js (2-Side Coin)', '- dashboard.js (Matrix)'], pk_count=0)
draw_entity(66, 71, 24, 15, 'Transport Layer', ['- Fetch API (REST/JSON)', '- Socket.io Client', '- LocalStorage Tokens'], pk_count=0)

# Communication bus
ax.annotate('', xy=(50, 62), xytext=(50, 68), arrowprops=dict(arrowstyle='<->', lw=2, color=header_bg))
ax.text(52, 65, 'HTTP / HTTPS (REST) + WebSockets (Duplex Events)', fontsize=8, color=header_bg, weight='bold')

# Tier 2: Application Server Tier
ax.add_patch(patches.Rectangle((8, 34), 84, 27, facecolor='#fbf8f3', edgecolor=border_color, lw=1.5))
ax.text(10, 58, 'TIER 2: APPLICATION & SECURITY LOGIC (NODE.JS + EXPRESS)', fontsize=9, weight='bold', color=header_bg)
draw_entity(12, 37, 24, 18, 'Security & Gateway', ['- gatekeeper.js', '- express-rate-limit', '- CSRF / CORS Security', '- cookie-parser JWT'], pk_count=0)
draw_entity(39, 37, 24, 18, 'Controllers & APIs', ['- authController.js', '- habitController.js', '- todoController.js', '- adminController.js'], pk_count=0)
draw_entity(66, 37, 24, 18, 'Subsystem Bridges', ['- Socket.io Server', '- javaBridge.js (Subproc)', '- backupManager.js', '- pool (pg Connection)'], pk_count=0)

# Communication bus
ax.annotate('', xy=(30, 28), xytext=(30, 34), arrowprops=dict(arrowstyle='<->', lw=2, color='#4a6b47'))
ax.text(32, 30.5, 'PostgreSQL pg Pool (TCP 5432)', fontsize=8, color='#4a6b47', weight='bold')

ax.annotate('', xy=(75, 28), xytext=(75, 34), arrowprops=dict(arrowstyle='<->', lw=2, color='#8c3b2b'))
ax.text(77, 30.5, 'ProcessBuilder Stdin/Stdout', fontsize=8, color='#8c3b2b', weight='bold')

# Tier 3: Persistence & Compute Tier
ax.add_patch(patches.Rectangle((8, 4), 84, 23, facecolor='#fbf8f3', edgecolor=border_color, lw=1.5))
ax.text(10, 24, 'TIER 3: PERSISTENCE & ANALYTIC SERVICES', fontsize=9, weight='bold', color=header_bg)
draw_entity(12, 7, 38, 15, 'PostgreSQL Database Engine', ['- users, habits, check_ins tables', '- streaks, todos relational schemas', '- Cascade constraints & ACID safety'], pk_count=0)
draw_entity(52, 7, 38, 15, 'Java Bridge Analytics Daemon', ['- Java Subprocess (StreakEngine.java)', '- Exponential momentum computation', '- Telemetry logging & validation'], pk_count=0)

ax.text(50, 96, 'High-Level 3-Tier Layered Architecture Diagram', fontsize=12, weight='bold', ha='center', color=border_color)
save_fig(fig, 'architecture_diagram.png')

# -------------------------------------------------------------
# 5. CLASS DIAGRAM (Page 14)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

draw_entity(8, 62, 38, 30, 'User', [
    '- id : int',
    '- username : string',
    '- email : string',
    '- role : string',
    '- status : string',
    '+ register() : User',
    '+ login() : string',
    '+ changePassword() : void'
], pk_count=0)

draw_entity(56, 62, 38, 30, 'Habit', [
    '- id : int',
    '- userId : int',
    '- name : string',
    '- category : string',
    '- targetCount : int',
    '+ create() : Habit',
    '+ checkIn(date) : CheckIn',
    '+ getStreak() : Streak',
    '+ archive() : void'
], pk_count=0)

draw_entity(8, 16, 38, 32, 'TodoTask', [
    '- id : int',
    '- userId : int',
    '- title : string',
    '- dueDate : Date',
    '- isCompleted : boolean',
    '+ create() : TodoTask',
    '+ markComplete() : void',
    '+ updateDue() : void',
    '+ delete() : void'
], pk_count=0)

draw_entity(56, 16, 38, 32, 'StreakMetrics', [
    '- id : int',
    '- habitId : int',
    '- currentStreak : int',
    '- longestStreak : int',
    '- lastCompleted : Date',
    '+ recalculate() : void',
    '+ getScore() : float',
    '+ evaluateFreeze() : boolean',
    '+ exportSummary() : JSON'
], pk_count=0)

# Associations
ax.plot([46, 56], [77, 77], color=line_color, lw=1.5)
ax.text(48, 78.5, '1', fontsize=9, weight='bold')
ax.text(54, 78.5, '0..*', fontsize=9, weight='bold')

ax.plot([27, 27], [62, 48], color=line_color, lw=1.5)
ax.text(28.5, 60, '1', fontsize=9, weight='bold')
ax.text(28.5, 50, '0..*', fontsize=9, weight='bold')

ax.plot([75, 75], [62, 48], color=line_color, lw=1.5)
ax.text(76.5, 60, '1', fontsize=9, weight='bold')
ax.text(76.5, 50, '1', fontsize=9, weight='bold')

ax.text(50, 96, 'Object-Oriented Domain Class Model', fontsize=12, weight='bold', ha='center', color=border_color)
save_fig(fig, 'class_diagram.png')

# -------------------------------------------------------------
# 6. STATE MACHINE DIAGRAM (Page 15)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.5, 9.5))
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Start State
ax.add_patch(patches.Circle((12, 50), 2.5, facecolor='#2c1e16', edgecolor='#2c1e16'))
ax.text(12, 44, 'Initial State', fontsize=8, ha='center', weight='bold')

# States
def draw_state(x, y, w, h, title, sub):
    ax.add_patch(patches.FancyBboxPatch((x, y), w, h, boxstyle='round,pad=1', facecolor='#fffaf3', edgecolor=border_color, lw=1.5))
    ax.text(x + w/2, y + h*0.65, title, fontsize=9, weight='bold', ha='center', color=border_color)
    ax.text(x + w/2, y + h*0.25, sub, fontsize=7.5, ha='center', color='#6e5849')

draw_state(25, 42, 20, 16, 'ACTIVE', 'Streak = 0\nPending today')
draw_state(58, 42, 20, 16, 'COMPLETED', 'Daily target hit\nStreak incremented')
draw_state(58, 12, 20, 16, 'BROKEN', 'Missed check-in\nStreak reset to 0')
draw_state(25, 12, 20, 16, 'ARCHIVED', 'Hidden from UI\nHistory retained')

# Transitions
def draw_trans(x1, y1, x2, y2, label, label_y_offset=1.5):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1), arrowprops=dict(arrowstyle='->', lw=1.3, color=line_color))
    ax.text((x1+x2)/2, (y1+y2)/2 + label_y_offset, label, fontsize=7.5, ha='center', color=border_color, weight='bold')

draw_trans(14.5, 50, 24, 50, 'Create Habit')
draw_trans(45, 52, 58, 52, 'Log Check-in [target met]')
draw_trans(58, 48, 45, 48, 'Midnight reset (new day)', label_y_offset=-3.5)
draw_trans(68, 42, 68, 28, 'Day ends without check-in')
draw_trans(58, 20, 45, 45, 'Check-in resumes')
draw_trans(35, 42, 35, 28, 'User archives habit')

ax.text(50, 96, 'State Machine Diagram: Habit Streak Lifecycle & Transitions', fontsize=12, weight='bold', ha='center', color=border_color)
save_fig(fig, 'state_diagram.png')

# -------------------------------------------------------------
# 7-11. UI SCREEN MOCKUPS (Pages 16 to 20)
# -------------------------------------------------------------
def draw_ui_frame(title_sub, screen_renderer, filename):
    fig, ax = plt.subplots(figsize=(8.5, 9.5))
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    
    # Outer Browser Mockup
    ax.add_patch(patches.Rectangle((5, 8), 90, 84, facecolor='#f5efe6', edgecolor='#d4c4b0', lw=1.5))
    # Browser Top Bar
    ax.add_patch(patches.Rectangle((5, 86), 90, 6, facecolor='#ebe1d3', edgecolor='#d4c4b0', lw=1.5))
    # Dots
    ax.add_patch(patches.Circle((8, 89), 1, facecolor='#a93226'))
    ax.add_patch(patches.Circle((11, 89), 1, facecolor='#c48b5a'))
    ax.add_patch(patches.Circle((14, 89), 1, facecolor='#4a6b47'))
    ax.text(50, 89, 'https://habit-tracker.local' + title_sub, fontsize=8, ha='center', va='center', color='#6e5849', fontfamily='monospace')
    
    screen_renderer(ax)
    
    save_fig(fig, filename)

# Screen 16: Landing Page
def render_landing(ax):
    # Navbar
    ax.add_patch(patches.Rectangle((8, 77), 84, 7, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1))
    ax.text(12, 80.5, 'Habit Streak Tracker', weight='bold', fontsize=9, color='#2c1e16')
    ax.text(78, 80.5, 'Home   About Us   Sign In   [Register]', fontsize=8, color='#6f4e37')
    
    # Hero copy
    ax.text(12, 65, 'Track your daily habits and maintain\nyour streaks in one place.', fontsize=13, weight='bold', color='#2c1e16')
    ax.text(12, 54, 'A focused daily tracker designed to help you build consistency\nand reach your goals day after day with zero distractions.', fontsize=8.5, color='#6e5849')
    
    ax.add_patch(patches.Rectangle((12, 42), 24, 7, facecolor='#6f4e37', edgecolor='#543a28', lw=1))
    ax.text(24, 45.5, 'Get Started', color='#ffffff', weight='bold', fontsize=8.5, ha='center')
    
    # Live preview card
    ax.add_patch(patches.Rectangle((54, 30), 38, 42, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1.2))
    ax.text(57, 67, 'WEEKLY PREVIEW', fontsize=8, weight='bold', color='#6e5849')
    ax.text(88, 67, '11 / 21', fontsize=8, weight='bold', color='#4a6b47', ha='right')
    
    # Grid mock
    habits = ['Read 20 Pages', 'Code 1 Hour', '5K Running']
    for i, h in enumerate(habits):
        hy = 58 - i * 9
        ax.text(57, hy, h, fontsize=7.5, color='#2c1e16')
        for d in range(7):
            active = (i + d) % 2 == 0
            bg = '#4a6b47' if active else '#ebe1d3'
            fg = '#ffffff' if active else '#6e5849'
            ax.add_patch(patches.Rectangle((71 + d * 2.8, hy - 1), 2.2, 3.5, facecolor=bg, edgecolor='#d4c4b0', lw=0.5))
            if active:
                ax.text(71 + d * 2.8 + 1.1, hy + 0.8, 'X', fontsize=6, color=fg, ha='center', weight='bold')

draw_ui_frame('/', render_landing, 'screen_landing.png')

# Screen 17: Coin Login Page
def render_login(ax):
    # Card
    ax.add_patch(patches.Rectangle((28, 20), 44, 58, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1.5))
    # Switch button
    ax.add_patch(patches.Rectangle((46, 70), 23, 5, facecolor='#ebe1d3', edgecolor='#d4c4b0', lw=1))
    ax.text(57.5, 72.5, 'Switch to Admin Login', fontsize=7, color='#2c1e16', weight='bold', ha='center', va='center')
    
    ax.text(50, 62, 'Sign In', fontsize=12, weight='bold', color='#2c1e16', ha='center')
    ax.text(50, 57, 'Sign in with your email or username', fontsize=7.5, color='#6e5849', ha='center')
    
    ax.text(33, 50, 'Email or Username', fontsize=7.5, weight='bold', color='#2c1e16')
    ax.add_patch(patches.Rectangle((33, 44), 34, 4.5, facecolor='#ffffff', edgecolor='#d4c4b0', lw=1))
    ax.text(35, 46.2, 'parikshit@example.com', fontsize=7.5, color='#2c1e16')
    
    ax.text(33, 40, 'Password', fontsize=7.5, weight='bold', color='#2c1e16')
    ax.add_patch(patches.Rectangle((33, 34), 34, 4.5, facecolor='#ffffff', edgecolor='#d4c4b0', lw=1))
    ax.text(35, 36.2, '••••••••••••', fontsize=7.5, color='#2c1e16')
    
    ax.add_patch(patches.Rectangle((33, 26), 34, 5.5, facecolor='#6f4e37', edgecolor='#543a28', lw=1))
    ax.text(50, 28.7, 'Sign In', color='#ffffff', weight='bold', fontsize=8.5, ha='center', va='center')

draw_ui_frame('/login.html', render_login, 'screen_login.png')

# Screen 18: Main Dashboard
def render_dashboard(ax):
    # Top stats
    stats = [("Today's Progress", '83%', '5 of 6 completed'), ('Active Streaks', '6 habits', 'Best streak: 28d'), ('Weekly Accuracy', '92%', '+4% vs last week')]
    for i, (st, val, sub) in enumerate(stats):
        ax.add_patch(patches.Rectangle((8 + i * 29, 67), 26, 15, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1))
        ax.text(11 + i * 29, 78, st, fontsize=8, color='#6e5849')
        ax.text(11 + i * 29, 72, val, fontsize=13, weight='bold', color='#2c1e16')
        ax.text(11 + i * 29, 69, sub, fontsize=7, color='#4a6b47')
        
    # Main matrix card
    ax.add_patch(patches.Rectangle((8, 16), 84, 47, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1))
    ax.text(12, 58, 'Daily Habits Ledger Matrix', fontsize=10, weight='bold', color='#2c1e16')
    ax.text(88, 58, '[+ New Habit]', fontsize=8, weight='bold', color='#6f4e37', ha='right')
    
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for d, day in enumerate(days):
        ax.text(55 + d * 4.2, 53, day, fontsize=7.5, weight='bold', color='#6e5849', ha='center')
        
    habits = [('Morning Meditation', 'Wellness', 14), ('Algorithm Practice', 'Development', 28), ('Gym & Core Workout', 'Fitness', 7), ('Read Research Paper', 'Study', 12)]
    for idx, (hname, cat, st) in enumerate(habits):
        hy = 46 - idx * 7.5
        ax.text(12, hy, hname, fontsize=8, weight='bold', color='#2c1e16')
        ax.text(36, hy, cat, fontsize=7.5, color='#6e5849')
        ax.text(46, hy, f'{st}d streak', fontsize=7.5, color='#4a6b47', weight='bold')
        for d in range(7):
            done = not (idx == 2 and d == 5)
            bg = '#4a6b47' if done else '#ebe1d3'
            ax.add_patch(patches.Rectangle((53.5 + d * 4.2, hy - 1.5), 3, 4, facecolor=bg, edgecolor='#d4c4b0', lw=0.5))
            if done:
                ax.text(55 + d * 4.2, hy + 0.5, 'X', fontsize=6.5, color='#ffffff', weight='bold', ha='center')

draw_ui_frame('/dashboard.html', render_dashboard, 'screen_dashboard.png')

# Screen 19: To-Dos & Creation Modals
def render_todos(ax):
    # Todo list container
    ax.add_patch(patches.Rectangle((8, 18), 44, 64, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1))
    ax.text(12, 77, 'Task & To-Do Checklist', fontsize=9.5, weight='bold', color='#2c1e16')
    
    tasks = [('Draft Project Report PDF', 'Tomorrow', True), ('Deploy PostgreSQL RDS Pool', 'Nov 28', True), ('Conduct Field Study Interview', 'Dec 02', False), ('Finalize Examiners Presentation', 'Dec 05', False)]
    for i, (tname, due, done) in enumerate(tasks):
        ty = 68 - i * 11
        ax.add_patch(patches.Rectangle((12, ty), 36, 8, facecolor='#ffffff' if not done else '#f5efe6', edgecolor='#d4c4b0', lw=0.8))
        box_col = '#4a6b47' if done else '#ffffff'
        ax.add_patch(patches.Rectangle((14, ty + 2.5), 3, 3, facecolor=box_col, edgecolor='#2c1e16', lw=0.8))
        if done:
            ax.text(15.5, ty + 3.8, '✓', fontsize=7, color='#ffffff', ha='center', weight='bold')
        ax.text(19, ty + 4.5, tname, fontsize=7.5, color='#2c1e16' if not done else '#6e5849')
        ax.text(45, ty + 2, due, fontsize=6.5, color='#8c3b2b', ha='right')

    # Modal Popup Mock
    ax.add_patch(patches.Rectangle((56, 22), 36, 56, facecolor='#fffaf3', edgecolor='#6f4e37', lw=1.5))
    ax.text(74, 72, 'Create New Habit', fontsize=9.5, weight='bold', color='#2c1e16', ha='center')
    
    fields = [('Habit Name', 'e.g. Deep Work 90 Mins'), ('Category', 'Work / Study'), ('Frequency', 'Daily (7 days / week)'), ('Target Count', '1 session per day')]
    for j, (lbl, val) in enumerate(fields):
        fy = 62 - j * 9
        ax.text(60, fy, lbl, fontsize=7.5, weight='bold', color='#2c1e16')
        ax.add_patch(patches.Rectangle((60, fy - 4.5), 28, 4, facecolor='#ffffff', edgecolor='#d4c4b0', lw=0.8))
        ax.text(62, fy - 2.5, val, fontsize=7, color='#6e5849')
        
    ax.add_patch(patches.Rectangle((60, 25), 28, 4.5, facecolor='#4a6b47', edgecolor='#3d583a', lw=1))
    ax.text(74, 27.2, 'Save Habit', color='#ffffff', weight='bold', fontsize=7.5, ha='center', va='center')

draw_ui_frame('/dashboard.html#todos', render_todos, 'screen_todos.png')

# Screen 20: Admin Management Console
def render_admin(ax):
    # Sidebar
    ax.add_patch(patches.Rectangle((8, 16), 22, 66, facecolor='#2c1e16', edgecolor='#2c1e16', lw=1))
    ax.text(12, 76, 'HabitTracker [ADMIN]', fontsize=7.5, color='#ffffff', weight='bold')
    
    nav_items = ['Overview', 'User Lifecycle', 'Habit Inspector', 'Java Bridge Logs', 'Snapshot Backups']
    for k, item in enumerate(nav_items):
        ax.text(12, 68 - k * 8, item, fontsize=7, color='#fffaf3' if k==0 else '#d4c4b0')
        
    # Main panel
    ax.add_patch(patches.Rectangle((32, 16), 60, 66, facecolor='#fffaf3', edgecolor='#d4c4b0', lw=1))
    ax.text(36, 76, 'System Administration & Telemetry', fontsize=9.5, weight='bold', color='#2c1e16')
    ax.text(88, 76, '[JVM: ONLINE]', fontsize=7.5, color='#4a6b47', weight='bold', ha='right')
    
    # Table mock
    headers = ['ID', 'Username', 'Role', 'Status', 'Actions']
    ax.add_patch(patches.Rectangle((36, 64), 52, 5, facecolor='#ebe1d3', edgecolor='#d4c4b0', lw=0.8))
    for c, h in enumerate(headers):
        ax.text(38 + c * 10.5, 66.5, h, fontsize=7, weight='bold', color='#2c1e16')
        
    users = [('101', 'parikshit', 'admin', 'active'), ('102', 'om_narvane', 'user', 'active'), ('103', 'aditi_s', 'user', 'active'), ('104', 'nikita_k', 'user', 'active')]
    for u_idx, (uid, uname, urole, ustat) in enumerate(users):
        uy = 58 - u_idx * 6
        ax.text(38, uy, uid, fontsize=7, color='#2c1e16')
        ax.text(48.5, uy, uname, fontsize=7, color='#2c1e16')
        ax.text(59, uy, urole, fontsize=7, color='#6f4e37', weight='bold')
        ax.text(69.5, uy, ustat, fontsize=7, color='#4a6b47')
        ax.text(80, uy, '[Reset] [Toggle]', fontsize=6.5, color='#8c3b2b')
        
    # Console stream
    ax.add_patch(patches.Rectangle((36, 20), 52, 12, facecolor='#1e1611', edgecolor='#2c1e16', lw=1))
    ax.text(38, 28, 'JVM Bridge Subprocess Output Stream:', fontsize=6.5, color='#d4c4b0', fontfamily='monospace')
    ax.text(38, 24, '[INFO] JavaBridge daemon initialized (PID: 14892)', fontsize=6, color='#4a6b47', fontfamily='monospace')
    ax.text(38, 21.5, '[INFO] Batch streak calculation completed in 12ms', fontsize=6, color='#ffffff', fontfamily='monospace')

draw_ui_frame('/admin', render_admin, 'screen_admin.png')

print('All 10 diagram and screen image assets generated successfully.')
