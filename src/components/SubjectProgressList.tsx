import * as Icons from "lucide-react";
import { Trash2, Edit2, Plus, Sparkles, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { Subject, Session } from "../types";
import { isDateInCurrentWeek } from "../studyUtils";

interface SubjectProgressListProps {
  subjects: Subject[];
  sessions: Session[];
  onDeleteSubject: (id: string) => void;
  onEditSubject: (subject: Subject) => void;
  onOpenAddSubject: () => void;
}

export function SubjectIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = (Icons as any)[name] || BookOpen;
  return <IconComponent className={className} />;
}

// Map color name to Tailwind CSS classes
export function getColorClasses(color: string) {
  switch (color) {
    case "indigo":
      return {
        bg: "bg-slate-600",
        bgLight: "bg-slate-100",
        border: "border-slate-200",
        text: "text-slate-700",
        textHover: "hover:text-slate-800",
        textLight: "text-slate-400",
        ring: "focus:ring-slate-500",
      };
    case "emerald":
      return {
        bg: "bg-emerald-600",
        bgLight: "bg-emerald-50/60",
        border: "border-emerald-100",
        text: "text-emerald-600",
        textHover: "hover:text-emerald-700",
        textLight: "text-emerald-400",
        ring: "focus:ring-emerald-500",
      };
    case "amber":
      return {
        bg: "bg-amber-500",
        bgLight: "bg-amber-50/60",
        border: "border-amber-100",
        text: "text-amber-600",
        textHover: "hover:text-amber-700",
        textLight: "text-amber-400",
        ring: "focus:ring-amber-500",
      };
    case "rose":
      return {
        bg: "bg-rose-500",
        bgLight: "bg-rose-50/60",
        border: "border-rose-100",
        text: "text-rose-600",
        textHover: "hover:text-rose-700",
        textLight: "text-rose-400",
        ring: "focus:ring-rose-500",
      };
    case "sky":
      return {
        bg: "bg-sky-500",
        bgLight: "bg-sky-50/60",
        border: "border-sky-100",
        text: "text-sky-600",
        textHover: "hover:text-sky-700",
        textLight: "text-sky-400",
        ring: "focus:ring-sky-500",
      };
    default:
      return {
        bg: "bg-slate-600",
        bgLight: "bg-slate-50/60",
        border: "border-slate-100",
        text: "text-slate-600",
        textHover: "hover:text-slate-700",
        textLight: "text-slate-400",
        ring: "focus:ring-slate-500",
      };
  }
}

export default function SubjectProgressList({
  subjects,
  sessions,
  onDeleteSubject,
  onEditSubject,
  onOpenAddSubject,
}: SubjectProgressListProps) {
  // Filter sessions in current week
  const currentWeekSessions = sessions.filter((s) => isDateInCurrentWeek(s.date));

  // Container motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -15 },
    show: { opacity: 1, x: 0, transition: { duration: 0.35, ease: "easeOut" } },
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm" id="subjects-container">
      <div className="flex items-center justify-between mb-6" id="subjects-header-row">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight" id="subjects-title">
            Weekly Targets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5" id="subjects-subtitle">
            Study hours vs weekly target goals
          </p>
        </div>
        <button
          onClick={onOpenAddSubject}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          id="btn-add-subject"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Subject</span>
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-slate-200 rounded-lg px-4" id="empty-subjects">
          <BookOpen className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-600">No subjects tracked yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Add your courses and weekly target hours to start tracking your progress.
          </p>
          <button
            onClick={onOpenAddSubject}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-700 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            id="empty-btn-add-subject"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Your First Subject</span>
          </button>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-5"
          id="subject-cards-list"
        >
          {subjects.map((subject) => {
            const classes = getColorClasses(subject.color);

            // Sum of duration this week for this subject
            const subjectMinutes = currentWeekSessions
              .filter((s) => s.subjectId === subject.id)
              .reduce((acc, s) => acc + s.durationMinutes, 0);
            const subjectHours = Math.round((subjectMinutes / 60) * 10) / 10;
            const target = subject.targetHoursPerWeek;
            const percent = target > 0 ? Math.round((subjectHours / target) * 100) : 0;
            const progressPercent = Math.min(percent, 100);

            const isGoalMet = subjectHours >= target;

            return (
              <motion.div
                key={subject.id}
                variants={itemVariants}
                className="group relative bg-white rounded-lg transition-all duration-200"
                id={`subject-card-${subject.id}`}
              >
                {/* Subject Header Info */}
                <div className="flex items-start justify-between gap-3 mb-1.5" id={`subject-header-${subject.id}`}>
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-md ${classes.bgLight} ${classes.text}`}>
                      <SubjectIcon name={subject.icon} className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 line-clamp-1">
                        {subject.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-slate-500">
                          {subjectHours}h studied <span className="text-slate-300">•</span> {target}h target
                        </span>
                        {isGoalMet && (
                          <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-emerald-600 uppercase tracking-wide">
                            Goal Met
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons (only show on hover/focus to keep UI calm) */}
                  <div className="flex items-center gap-0.5 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity" id={`subject-actions-${subject.id}`}>
                    <button
                      onClick={() => onEditSubject(subject)}
                      className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      title="Edit Goal"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${subject.name}? All logged study sessions for this subject will lose their association.`)) {
                          onDeleteSubject(subject.id);
                        }
                      }}
                      className="p-1 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Delete Subject"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Percent Indicator */}
                <div className="mt-2" id={`subject-progress-${subject.id}`}>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden" id={`progress-bar-bg-${subject.id}`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`h-full rounded-full ${classes.bg}`}
                      id={`progress-bar-fill-${subject.id}`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
