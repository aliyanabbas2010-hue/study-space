import { useState, useEffect } from "react";
import { GraduationCap, Plus, Sparkles, BookOpenCheck, Award, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

import { Subject, Session } from "./types";
import {
  loadSubjects,
  saveSubjects,
  loadSessions,
  saveSessions,
  calculateStudyStreak,
} from "./studyUtils";

// Import components
import DashboardStats from "./components/DashboardStats";
import SubjectProgressList from "./components/SubjectProgressList";
import SessionList from "./components/SessionList";
import AddSessionModal from "./components/AddSessionModal";
import AddSubjectModal from "./components/AddSubjectModal";
import StudyChart from "./components/StudyChart";

// Realistic university study tips / motivational quotes
const STUDY_TIPS = [
  "The Feynman Technique: Teach what you learn to someone else in simple terms to spot gaps in your own understanding.",
  "Try the Pomodoro Technique: Study with intense focus for 25 minutes, then take a refreshing 5-minute break.",
  "Active Recall beats passive review: Close your notes and test yourself on key concepts instead of just re-reading.",
  "Spaced Repetition: Review tough topics 1 day, 3 days, and then 7 days after first learning them to seal them in long-term memory.",
  "Designate a dedicated study zone. Your brain will associate this space with focus and enter the flow state faster.",
  "Sleep is part of study! Memory consolidation happens during REM sleep. Don't skip rest before critical exams.",
  "Interleaving: Mix up different subjects or topics in a single study session. It trains your brain to switch gears and choose correct methods.",
];

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);

  // Modal open states
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  // Editing states
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Tip of the day state
  const [tipIndex, setTipIndex] = useState(0);

  // Load state from localStorage on mount
  useEffect(() => {
    setSubjects(loadSubjects());
    setSessions(loadSessions());
    // Select random study tip
    setTipIndex(Math.floor(Math.random() * STUDY_TIPS.length));
  }, []);

  const handleRefreshTip = () => {
    setTipIndex((prev) => (prev + 1) % STUDY_TIPS.length);
  };

  // Streak calculation
  const streakDays = calculateStudyStreak(sessions);

  // ----------------------------------------------------
  // Subject handlers
  // ----------------------------------------------------
  const handleOpenAddSubject = () => {
    setEditingSubject(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = (subjectData: Omit<Subject, "id"> & { id?: string }) => {
    let updatedSubjects: Subject[];

    if (subjectData.id) {
      // Editing existing
      updatedSubjects = subjects.map((s) =>
        s.id === subjectData.id ? (subjectData as Subject) : s
      );
    } else {
      // Adding new
      const newId = `sub-${Date.now()}`;
      const newSubject: Subject = {
        ...subjectData,
        id: newId,
      };
      updatedSubjects = [...subjects, newSubject];
    }

    setSubjects(updatedSubjects);
    saveSubjects(updatedSubjects);
  };

  const handleDeleteSubject = (id: string) => {
    const updatedSubjects = subjects.filter((s) => s.id !== id);
    setSubjects(updatedSubjects);
    saveSubjects(updatedSubjects);

    // Note: We keep the sessions linked to this subject, but since the subject is deleted,
    // the SessionList will render them with "Deleted Subject" gracefully to preserve study hour history.
  };

  // ----------------------------------------------------
  // Session handlers
  // ----------------------------------------------------
  const handleOpenAddSession = () => {
    setEditingSession(null);
    setIsSessionModalOpen(true);
  };

  const handleOpenEditSession = (session: Session) => {
    setEditingSession(session);
    setIsSessionModalOpen(true);
  };

  const handleSaveSession = (sessionData: Omit<Session, "id"> & { id?: string }) => {
    let updatedSessions: Session[];

    if (sessionData.id) {
      // Editing existing
      updatedSessions = sessions.map((s) =>
        s.id === sessionData.id ? (sessionData as Session) : s
      );
    } else {
      // Adding new
      const newId = `sess-${Date.now()}`;
      const newSession: Session = {
        ...sessionData,
        id: newId,
      };
      updatedSessions = [newSession, ...sessions];
    }

    setSessions(updatedSessions);
    saveSessions(updatedSessions);
  };

  const handleDeleteSession = (id: string) => {
    const updatedSessions = sessions.filter((s) => s.id !== id);
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
  };

  // ----------------------------------------------------
  // Reset demo data handler
  // ----------------------------------------------------
  const handleResetDemoData = () => {
    if (
      confirm(
        "Would you like to reset all data to the realistic sample data? Any subjects or sessions you created will be overwritten."
      )
    ) {
      localStorage.removeItem("study_tracker_subjects");
      localStorage.removeItem("study_tracker_sessions");
      setSubjects(loadSubjects());
      setSessions(loadSessions());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased selection:bg-slate-200 selection:text-slate-900 font-sans pb-16 flex flex-col justify-between" id="app-root">
      <div>
        {/* Premium Header Bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm px-4 md:px-8 py-3.5" id="main-header">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm shadow-slate-100">
                S
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900" id="header-title">
                  StudyPortal
                </h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Personal Study Hub
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3 border-r border-slate-200 pr-4">
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-800">Alex Chen</p>
                  <p className="text-[10px] text-slate-500 font-medium">University Student • Year 3</p>
                </div>
                <div className="w-8 h-8 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs italic font-serif">
                  AC
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetDemoData}
                  className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer font-medium"
                  title="Reset tracker to initial realistic sample data"
                  id="btn-reset-demo"
                >
                  Reset Demo
                </button>
                <button
                  onClick={handleOpenAddSession}
                  disabled={subjects.length === 0}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                    subjects.length === 0
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-700 text-white hover:bg-slate-800 active:bg-slate-900 shadow-sm shadow-slate-200/50"
                  }`}
                  id="header-btn-log-session"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Session</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Container */}
        <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 space-y-8" id="main-content">
          {/* Academic Motivation / Tip of the day */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white text-slate-800 rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            id="motivation-banner"
          >
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg mt-1 shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Study Method Highlight
                </span>
                <p className="text-xs md:text-sm text-slate-700 font-medium leading-relaxed mt-1" id="study-tip-text">
                  {STUDY_TIPS[tipIndex]}
                </p>
              </div>
            </div>
            <button
              onClick={handleRefreshTip}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-xs font-bold text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors cursor-pointer self-end md:self-auto"
              id="btn-refresh-tip"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Next Tip</span>
            </button>
          </motion.div>

          {/* Top Metric Cards Dashboard */}
          <section id="dashboard-stats-section">
            <DashboardStats
              subjects={subjects}
              sessions={sessions}
              streakDays={streakDays}
            />
          </section>

          {/* Mid-Row: Subject Progress & 7-Day Activity Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8" id="mid-content-grid">
            {/* Progress list (span 2 cols) */}
            <section className="lg:col-span-2" id="subjects-section">
              <SubjectProgressList
                subjects={subjects}
                sessions={sessions}
                onDeleteSubject={handleDeleteSubject}
                onEditSubject={handleOpenEditSubject}
                onOpenAddSubject={handleOpenAddSubject}
              />
            </section>

            {/* Activity charts (span 3 cols) */}
            <section className="lg:col-span-3" id="charts-section">
              <StudyChart subjects={subjects} sessions={sessions} />
            </section>
          </div>

          {/* Bottom Section: Searchable Session Log */}
          <section id="sessions-section">
            <SessionList
              subjects={subjects}
              sessions={sessions}
              onDeleteSession={handleDeleteSession}
              onEditSession={handleOpenEditSession}
            />
          </section>
        </main>
      </div>

      {/* Elegant synced footer */}
      <footer className="max-w-7xl mx-auto w-full px-4 md:px-8 mt-12 pt-6 pb-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500" id="app-footer">
        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Last synced: Just now</p>
        <div className="flex gap-4">
          <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Cloud Sync Active
          </span>
        </div>
      </footer>

      {/* Add / Edit Session Dialog */}
      <AddSessionModal
        isOpen={isSessionModalOpen}
        onClose={() => {
          setIsSessionModalOpen(false);
          setEditingSession(null);
        }}
        subjects={subjects}
        onSaveSession={handleSaveSession}
        editingSession={editingSession}
      />

      {/* Add / Edit Subject Dialog */}
      <AddSubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => {
          setIsSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSaveSubject={handleSaveSubject}
        editingSubject={editingSubject}
      />
    </div>
  );
}
