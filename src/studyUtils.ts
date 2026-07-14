import { Subject, Session } from "./types";

// Helper to get YYYY-MM-DD string for a Date object in local time
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper to get relative date from today
export function getRelativeDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: "sub-math",
    name: "Mathematics (Linear Algebra & Calculus)",
    targetHoursPerWeek: 8,
    color: "indigo", // Tailwind indigo-500/indigo-600
    icon: "Calculator",
  },
  {
    id: "sub-cs",
    name: "Computer Science (Data Structures & Algorithms)",
    targetHoursPerWeek: 12,
    color: "emerald", // Tailwind emerald-500/emerald-600
    icon: "Code",
  },
  {
    id: "sub-physics",
    name: "Physics (Electromagnetism & Thermodynamics)",
    targetHoursPerWeek: 6,
    color: "amber", // Tailwind amber-500/amber-600
    icon: "Atom",
  },
  {
    id: "sub-writing",
    name: "Academic Writing & Research",
    targetHoursPerWeek: 4,
    color: "rose", // Tailwind rose-500/rose-600
    icon: "BookOpen",
  },
  {
    id: "sub-chem",
    name: "Chemistry (Organic & Physical Chemistry)",
    targetHoursPerWeek: 5,
    color: "sky", // Tailwind sky-500/sky-600
    icon: "FlaskConical",
  },
];

export function getSampleSessions(): Session[] {
  // Generates 11 sample sessions in the past 7 days relative to today
  return [
    {
      id: "sess-1",
      subjectId: "sub-math",
      durationMinutes: 60,
      date: formatDateString(getRelativeDate(0)), // Today
      note: "Reviewed mid-term practice exam and checked answers.",
    },
    {
      id: "sess-2",
      subjectId: "sub-cs",
      durationMinutes: 90,
      date: formatDateString(getRelativeDate(1)), // Yesterday
      note: "Debugged the authentication middleware and refactored state management.",
    },
    {
      id: "sess-3",
      subjectId: "sub-chem",
      durationMinutes: 60,
      date: formatDateString(getRelativeDate(1)), // Yesterday
      note: "Reviewed acid-base equilibrium reactions and pH calculations.",
    },
    {
      id: "sess-4",
      subjectId: "sub-physics",
      durationMinutes: 120,
      date: formatDateString(getRelativeDate(2)), // 2 days ago
      note: "Solved exercise questions on thermodynamics and heat transfer.",
    },
    {
      id: "sess-5",
      subjectId: "sub-cs",
      durationMinutes: 180,
      date: formatDateString(getRelativeDate(3)), // 3 days ago
      note: "Designed the database schema for the study group project and set up Express API.",
    },
    {
      id: "sess-6",
      subjectId: "sub-math",
      durationMinutes: 120,
      date: formatDateString(getRelativeDate(3)), // 3 days ago
      note: "Practiced integration by parts and trigonometric substitution.",
    },
    {
      id: "sess-7",
      subjectId: "sub-chem",
      durationMinutes: 120,
      date: formatDateString(getRelativeDate(4)), // 4 days ago
      note: "Lab report preparation: balanced equations and calculated stoichiometry.",
    },
    {
      id: "sess-8",
      subjectId: "sub-writing",
      durationMinutes: 90,
      date: formatDateString(getRelativeDate(4)), // 4 days ago
      note: "Drafted introduction and literature review sections of the term paper.",
    },
    {
      id: "sess-9",
      subjectId: "sub-physics",
      durationMinutes: 90,
      date: formatDateString(getRelativeDate(5)), // 5 days ago
      note: "Read Chapter 5 on Electromagnetism and summarized notes.",
    },
    {
      id: "sess-10",
      subjectId: "sub-cs",
      durationMinutes: 120,
      date: formatDateString(getRelativeDate(6)), // 6 days ago
      note: "Coded the binary search tree implementation and solved 3 recursion challenges.",
    },
    {
      id: "sess-11",
      subjectId: "sub-math",
      durationMinutes: 90,
      date: formatDateString(getRelativeDate(6)), // 6 days ago
      note: "Completed calculus problem set 4 and reviewed derivatives.",
    },
  ];
}

// Get start of the current week (Monday)
export function getStartOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  // Adjust so Monday is 1, Sunday is 7
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Check if a date string falls in the current week (Monday to Sunday)
export function isDateInCurrentWeek(dateStr: string, referenceDate: Date = new Date()): boolean {
  const sessionDate = new Date(dateStr + "T00:00:00");
  const startOfWeek = getStartOfWeek(referenceDate);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7); // Exclusive end (next Monday)
  
  return sessionDate >= startOfWeek && sessionDate < endOfWeek;
}

// Calculate the current consecutive study streak in days ending today or yesterday
export function calculateStudyStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;

  // Extract all unique dates with study sessions, sorted descending
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date))).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  const todayStr = formatDateString(new Date());
  const yesterdayStr = formatDateString(getRelativeDate(1));

  // If they didn't study today AND didn't study yesterday, the streak is 0
  if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
    return 0;
  }

  let streak = 0;
  let currentDate = uniqueDates.includes(todayStr) ? new Date() : getRelativeDate(1);

  while (true) {
    const currentDateStr = formatDateString(currentDate);
    if (uniqueDates.includes(currentDateStr)) {
      streak++;
      // Move to previous day
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// LocalStorage helpers
const STORAGE_KEY_SUBJECTS = "study_tracker_subjects";
const STORAGE_KEY_SESSIONS = "study_tracker_sessions";

export function loadSubjects(): Subject[] {
  const stored = localStorage.getItem(STORAGE_KEY_SUBJECTS);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse subjects", e);
    }
  }
  // Save initial if not present
  localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
  return INITIAL_SUBJECTS;
}

export function saveSubjects(subjects: Subject[]): void {
  localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(subjects));
}

export function loadSessions(): Session[] {
  const stored = localStorage.getItem(STORAGE_KEY_SESSIONS);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse sessions", e);
    }
  }
  // Seed with sample data
  const sample = getSampleSessions();
  localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sample));
  return sample;
}

export function saveSessions(sessions: Session[]): void {
  localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
}
