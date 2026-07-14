import { Flame, Clock, CheckCircle2, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { Subject, Session } from "../types";
import { isDateInCurrentWeek } from "../studyUtils";

interface DashboardStatsProps {
  subjects: Subject[];
  sessions: Session[];
  streakDays: number;
}

export default function DashboardStats({ subjects, sessions, streakDays }: DashboardStatsProps) {
  // Calculate total hours this week
  const currentWeekSessions = sessions.filter((s) => isDateInCurrentWeek(s.date));
  const totalMinutesThisWeek = currentWeekSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHoursThisWeek = Math.round((totalMinutesThisWeek / 60) * 10) / 10;

  // Calculate total weekly target hours
  const totalTargetHours = subjects.reduce((acc, s) => acc + s.targetHoursPerWeek, 0);

  // Calculate targets met
  let targetsMetCount = 0;
  subjects.forEach((subject) => {
    const subjectMinutes = currentWeekSessions
      .filter((s) => s.subjectId === subject.id)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    const subjectHours = subjectMinutes / 60;
    if (subjectHours >= subject.targetHoursPerWeek) {
      targetsMetCount++;
    }
  });

  // Calculate total study hours across all history
  const totalMinutesAllTime = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHoursAllTime = Math.round((totalMinutesAllTime / 60) * 10) / 10;

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.08,
        duration: 0.4,
        ease: "easeOut",
      },
    }),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-5" id="stats-grid">
      {/* Total Study Hours This Week */}
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start gap-4 hover:border-slate-300 transition-colors"
        id="stat-hours-week"
      >
        <div className="p-3 rounded-lg bg-slate-100 text-slate-700">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wider">
            Weekly Study
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {totalHoursThisWeek}
            </span>
            <span className="text-slate-500 font-medium text-xs">hrs</span>
          </div>
          <span className="text-xs text-slate-600 font-semibold block mt-1">
            Goal: <span className="underline decoration-slate-300">{totalTargetHours}h</span> target
          </span>
        </div>
      </motion.div>

      {/* Streak */}
      <motion.div
        custom={1}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start gap-4 hover:border-slate-300 transition-colors"
        id="stat-streak"
      >
        <div className="p-3 rounded-lg bg-amber-50 text-amber-500">
          <Flame className="w-5 h-5 fill-amber-50" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wider">
            Current Streak
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {streakDays}
            </span>
            <span className="text-slate-500 font-medium text-xs">days</span>
          </div>
          <span className="text-xs text-slate-500 block mt-1 font-medium">
            {streakDays > 0 ? "🔥 Keep it burning!" : "Log a session"}
          </span>
        </div>
      </motion.div>

      {/* Targets Met */}
      <motion.div
        custom={2}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start gap-4 hover:border-slate-300 transition-colors"
        id="stat-targets-met"
      >
        <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wider">
            Goals Met
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {targetsMetCount}
            </span>
            <span className="text-slate-500 font-medium text-xs">/ {subjects.length}</span>
          </div>
          <span className="text-xs text-emerald-600 font-semibold block mt-1">
            courses hit target
          </span>
        </div>
      </motion.div>

      {/* All Time Hours */}
      <motion.div
        custom={3}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start gap-4 hover:border-slate-300 transition-colors"
        id="stat-all-time"
      >
        <div className="p-3 rounded-lg bg-sky-50 text-sky-600">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-400 block mb-1 uppercase tracking-wider">
            Lifetime Study
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {totalHoursAllTime}
            </span>
            <span className="text-slate-500 font-medium text-xs">hrs</span>
          </div>
          <span className="text-xs text-slate-500 block mt-1 font-medium">
            total historical log
          </span>
        </div>
      </motion.div>
    </div>
  );
}
