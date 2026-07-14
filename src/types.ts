export interface Subject {
  id: string;
  name: string;
  targetHoursPerWeek: number;
  color: string; // e.g., 'indigo', 'emerald', 'amber', 'rose', 'sky'
  icon: string;  // name of lucide-react icon
}

export interface Session {
  id: string;
  subjectId: string;
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  note: string;
}

export interface StudyStats {
  totalHoursThisWeek: number;
  streakDays: number;
  completedPercent: number; // total logged / total target
}
