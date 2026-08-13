# Digital Notice Board — Hackathon Solution (Problem Statement #2)

A dynamic, web-based digital notice board application designed for colleges and educational institutions. It replaces slow physical notice boards with an instant, accessible, role-based platform for campus announcements.

---

## Key Features & Highlights

### 1. Dual-Role Architecture
- **Student View**:
  - Live announcement feed organized by Pinned notices, Priority, and Date.
  - Multi-tag Category Filter (*Exams, Placements, Academic, Events, Hostel, Sports*).
  - Target Department & Batch/Year dropdown filters (*CSE, ECE, ME, Civil, EEE, 1st–4th Year*).
  - Real-Time Search Bar across notice titles, full body content, and publishing departments.
  - Saved/Bookmarked notices for quick offline access.
  - Urgent Notice Top Broadcast Ticker for high-priority announcements.
  - Printable Notice view and share link options.
- **Authorized Admin / Faculty Portal**:
  - Secure Passkey Authentication (Default: `admin123`).
  - Create, Edit, Delete, Pin/Unpin, and set Expiration Dates for announcements.
  - Admin Analytics Dashboard displaying active notices, urgent count, pinned count, and cumulative student view statistics.

### 2. Design System & Aesthetics
- **Theme**: Light & Dark mode switcher with modern Indigo & Slate color scheme.
- **Aesthetics**: Clean typography using Google Inter font, glassmorphism cards, priority badges, responsive flex/grid layouts.
- **Zero Cliché Distractions**: No purple-on-dark, no glowing border accents, no bloated frameworks. Fast loading and responsive on all mobile, tablet, and desktop screens.

### 3. Data Persistence & Performance
- Built with HTML5, CSS3, and ES6+ JavaScript.
- Uses `localStorage` to retain created, updated, pinned, or bookmarked notices across browser sessions.
- Pre-populated with realistic college notices (End-Sem Exam Schedules, Top Placement Drives, Hackathon Rulebook, Hostel Regulations, MCM Scholarship Deadlines).

---

## Alignment with Hackathon Evaluation Criteria (PS #2)

| Evaluation Criteria | Weightage | Implementation Details |
| :--- | :---: | :--- |
| **Problem Understanding & Relevance** | **15%** | Directly addresses physical notice board limitations (outdated notices, low visibility, restricted access) by providing digital, instant, 24/7 campus-wide broadcasting. |
| **Functionality & Completeness** | **20%** | Complete CRUD operations for Admin, full Student discovery suite (search, category tabs, department filters, bookmarks, printable reader, view tracking). |
| **Technical Implementation** | **20%** | Vanilla JS state management class, event delegation, `localStorage` synchronization, robust HTML modal management, clean separation of concerns (`index.html`, `styles.css`, `app.js`). |
| **User Experience & Interface** | **15%** | Fluid responsive UX, priority badge color coding, instant search, dark mode toggle, modal dialogs, and urgent announcement ticker banner. |
| **Reliability, Security & Data Handling** | **15%** | Admin authentication passkey check, input HTML escaping against XSS, persistent local storage, error handling for empty states. |
| **Innovation & Scalability** | **15%** | Analytics dashboard for admin view tracking, bookmarking system, urgent ticker, department/year targeted broadcasting. |

---

## How to Run locally

1. Simply open `index.html` in any web browser (Chrome, Edge, Firefox, Safari).
2. To test **Admin Mode**:
   - Click **Admin Portal** on the top navigation bar.
   - Enter the passkey: `admin123`
   - Create, edit, or pin announcements!
3. To test **Student Mode**:
   - Switch to **Student Portal** to experience instant filtering, searching, bookmarking, and viewing notices.
