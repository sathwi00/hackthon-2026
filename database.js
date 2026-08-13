// ==========================================================================
// DATABASE.JS - SQLite Database Setup & Seeding
// ==========================================================================

const Database = require('better-sqlite3');
const path = require('path');

// Create/open the SQLite database file
const db = new Database(path.join(__dirname, 'notices.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// ==========================================================================
// CREATE TABLES
// ==========================================================================

db.exec(`
  CREATE TABLE IF NOT EXISTS notices (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    content     TEXT NOT NULL,
    category    TEXT NOT NULL DEFAULT 'Academic',
    department  TEXT NOT NULL DEFAULT 'All',
    targetYear  TEXT NOT NULL DEFAULT 'All',
    priority    TEXT NOT NULL DEFAULT 'Normal',
    pinned      INTEGER NOT NULL DEFAULT 0,
    views       INTEGER NOT NULL DEFAULT 0,
    author      TEXT NOT NULL DEFAULT 'College Administration',
    expiryDate  TEXT,
    attachmentName TEXT,
    attachmentUrl  TEXT,
    datePublished  TEXT NOT NULL
  );
`);

// ==========================================================================
// SEED DEFAULT NOTICES (only if table is empty)
// ==========================================================================

const count = db.prepare('SELECT COUNT(*) as cnt FROM notices').get();

if (count.cnt === 0) {
  const insert = db.prepare(`
    INSERT INTO notices
      (id, title, content, category, department, targetYear, priority, pinned, views, author, expiryDate, attachmentName, attachmentUrl, datePublished)
    VALUES
      (@id, @title, @content, @category, @department, @targetYear, @priority, @pinned, @views, @author, @expiryDate, @attachmentName, @attachmentUrl, @datePublished)
  `);

  const seedNotices = [
    {
      id: 'not-001',
      title: 'End Semester Examinations Schedule & Admit Card Release (Nov-Dec 2026)',
      content: 'All undergraduate and postgraduate students are hereby informed that the End Semester Examinations for Autumn 2026 will commence from November 20, 2026.\n\nKey Guidelines:\n1. Download your Admit Cards from the Student Portal starting November 15, 2026.\n2. Ensure all library dues and tuition fee balances are cleared to generate the Admit Card.\n3. Mandatory hall ticket with physical college ID card is required for entry into exam halls.\n4. Electronic gadgets and smartwatches are strictly prohibited inside examination halls.\n\nDetailed subject-wise timetable is attached below.',
      category: 'Exams',
      department: 'All',
      targetYear: 'All',
      priority: 'Urgent',
      pinned: 1,
      views: 412,
      author: 'Office of Controller of Examinations',
      expiryDate: '2026-12-05',
      attachmentName: 'End_Sem_Exam_Schedule_2026.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-12T10:00:00Z'
    },
    {
      id: 'not-002',
      title: 'Campus Recruitment Drive - Google & Microsoft (Batch 2027)',
      content: 'Training & Placement Cell (TPC) is excited to announce the upcoming Joint On-Campus Recruitment Drive for B.Tech / M.Tech / MCA (CSE, ECE, EEE, IT) passing out batch of 2027.\n\nPositions Offered:\n- Software Development Engineer (SDE-1)\n- Data Science & AI Intern\n\nEligibility Criteria:\n- Minimum CGPA: 7.5 & above (No active backlogs)\n- Mandatory registration on the TPC Portal before August 25, 2026, 5:00 PM.\n\nPre-placement talk (PPT) will be conducted in the Main Auditorium on August 28, 2026.',
      category: 'Placements',
      department: 'CSE',
      targetYear: '4th Year',
      priority: 'Important',
      pinned: 1,
      views: 890,
      author: 'Training & Placement Cell',
      expiryDate: '2026-08-28',
      attachmentName: 'Placement_Drive_Eligibility_Details.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-11T14:30:00Z'
    },
    {
      id: 'not-003',
      title: 'Internal Hackathon 2026 - Problem Statements & Submission Guidelines',
      content: 'The Annual College Innovation & Internal Hackathon 2026 is officially open for registration! Teams of up to 4 members can choose from four challenging problem statements:\n1. AI-Powered College Website Chatbot\n2. Digital Notice Board Platform\n3. Campus Works-Verified Student Project Showcase\n4. Open Innovation (Education, Health, Agriculture, Governance)\n\nImportant Dates:\n- Proposal Submission Deadline: August 20, 2026\n- Grand Finale & Prototype Demo: August 26, 2026\n\nCash prizes worth ₹1,50,000 to be won!',
      category: 'Events',
      department: 'All',
      targetYear: 'All',
      priority: 'Important',
      pinned: 0,
      views: 310,
      author: 'R&D Innovation Cell',
      expiryDate: '2026-08-26',
      attachmentName: 'Hackathon_Rulebook_2026.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-10T09:15:00Z'
    },
    {
      id: 'not-004',
      title: 'Merit-cum-Means Scholarship Scheme Application Deadline Extended',
      content: 'Students seeking financial assistance under the College Merit-cum-Means (MCM) Scholarship Scheme for the Academic Year 2026-27 are notified that the last date for submitting online applications along with verified income certificates has been extended to September 10, 2026.\n\nHard copies of supporting documents must be submitted to the Student Welfare Section (Room 104, Admin Block).',
      category: 'Academic',
      department: 'All',
      targetYear: 'All',
      priority: 'Normal',
      pinned: 0,
      views: 185,
      author: 'Dean of Student Affairs',
      expiryDate: '2026-09-10',
      attachmentName: 'Scholarship_Form_MCM_2026.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-08T11:45:00Z'
    },
    {
      id: 'not-005',
      title: 'Hostel Night Curfew & Biometric Attendance Regulations',
      content: 'Attention all resident hostellers (Boys & Girls Hostels):\n\nIn accordance with campus security protocols, the evening curfew timing is strictly set to 9:30 PM. All hostellers must log their biometric attendance between 9:00 PM and 10:00 PM daily at their respective block warden offices.\n\nRequests for late night pass / leave must be submitted via the Hostel Management Portal at least 24 hours in advance.',
      category: 'Hostel',
      department: 'All',
      targetYear: 'All',
      priority: 'Important',
      pinned: 0,
      views: 520,
      author: 'Chief Warden Office',
      expiryDate: '2026-12-31',
      attachmentName: 'Hostel_Rules_2026.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-05T16:00:00Z'
    },
    {
      id: 'not-006',
      title: "Inter-College Annual Sports Meet 'SPARDHA 2026' Selection Trials",
      content: "Selection trials for the College Teams in Athletics, Football, Basketball, Volleyball, Cricket, and Table Tennis for the upcoming state inter-college sports tournament 'SPARDHA 2026' will be conducted at the Main Sports Complex starting August 18, 2026.\n\nAll interested student athletes should report in proper sports attire to the Physical Education Director at 4:30 PM.",
      category: 'Sports',
      department: 'All',
      targetYear: 'All',
      priority: 'Normal',
      pinned: 0,
      views: 240,
      author: 'Department of Physical Education',
      expiryDate: '2026-08-18',
      attachmentName: 'Sports_Trials_Schedule.pdf',
      attachmentUrl: '#',
      datePublished: '2026-08-04T08:30:00Z'
    }
  ];

  const insertMany = db.transaction((notices) => {
    for (const notice of notices) {
      insert.run(notice);
    }
  });

  insertMany(seedNotices);
  console.log('✅ Database seeded with 6 default college notices.');
}

console.log('✅ SQLite database initialized: notices.db');

module.exports = db;
