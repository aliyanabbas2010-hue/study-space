import { useState, useMemo } from "react";
import { Search, Filter, Calendar, Clock, Trash2, Edit2, AlertCircle, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Subject, Session } from "../types";
import { SubjectIcon, getColorClasses } from "./SubjectProgressList";
import { formatDateString, getRelativeDate } from "../studyUtils";

interface SessionListProps {
  subjects: Subject[];
  sessions: Session[];
  onDeleteSession: (id: string) => void;
  onEditSession: (session: Session) => void;
}

export default function SessionList({
  subjects,
  sessions,
  onDeleteSession,
  onEditSession,
}: SessionListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "duration-desc" | "duration-asc">("date-desc");

  // Format date to a human readable format
  const getFriendlyDate = (dateStr: string): string => {
    try {
      const today = formatDateString(new Date());
      const yesterday = formatDateString(getRelativeDate(1));

      if (dateStr === today) return "Today";
      if (dateStr === yesterday) return "Yesterday";

      const dateObj = new Date(dateStr + "T00:00:00");
      return dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Map subjects by ID for instant lookup
  const subjectMap = useMemo(() => {
    return new Map<string, Subject>(subjects.map((s) => [s.id, s]));
  }, [subjects]);

  // Filter and sort sessions
  const filteredAndSortedSessions = useMemo(() => {
    let result = [...sessions];

    // Filter by subject
    if (selectedSubjectId !== "all") {
      result = result.filter((s) => s.subjectId === selectedSubjectId);
    }

    // Filter by search term
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter((s) => {
        const subjectName = subjectMap.get(s.subjectId)?.name.toLowerCase() || "";
        const note = s.note.toLowerCase();
        return subjectName.includes(term) || note.includes(term) || s.date.includes(term);
      });
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "date-desc") {
        return new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id);
      }
      if (sortBy === "date-asc") {
        return new Date(a.date).getTime() - new Date(b.date).getTime() || a.id.localeCompare(b.id);
      }
      if (sortBy === "duration-desc") {
        return b.durationMinutes - a.durationMinutes;
      }
      if (sortBy === "duration-asc") {
        return a.durationMinutes - b.durationMinutes;
      }
      return 0;
    });

    return result;
  }, [sessions, selectedSubjectId, searchTerm, sortBy, subjectMap]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" id="sessions-container">
      <div className="p-6 border-b border-slate-200 bg-slate-50/70" id="sessions-header-group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" id="sessions-inner-header">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight" id="sessions-title">
              Recent Study Sessions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5" id="sessions-subtitle">
              Review and search logs of your completed sessions
            </p>
          </div>

          {/* Filters Panel */}
          <div className="flex flex-wrap items-center gap-2" id="sessions-controls">
            {/* Search bar */}
            <div className="relative flex-1 md:flex-initial min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 focus:border-slate-400 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-700 font-medium placeholder-slate-400"
                id="input-session-search"
              />
            </div>

            {/* Subject Filter Dropdown */}
            <div className="relative">
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 text-xs bg-white border border-slate-200 focus:border-slate-400 focus:bg-white rounded-lg focus:outline-hidden text-slate-700 font-semibold cursor-pointer transition-all"
                id="select-subject-filter"
              >
                <option value="all">All Subjects</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name.split(" (")[0]}
                  </option>
                ))}
              </select>
              <Filter className="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none pl-3 pr-8 py-1.5 text-xs bg-white border border-slate-200 focus:border-slate-400 focus:bg-white rounded-lg focus:outline-hidden text-slate-700 font-semibold cursor-pointer transition-all"
                id="select-session-sort"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="duration-desc">Longest Session</option>
                <option value="duration-asc">Shortest Session</option>
              </select>
              <Calendar className="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {filteredAndSortedSessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center border-t border-slate-200 px-4" id="empty-sessions-placeholder">
          <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-500">No sessions match your search</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            {sessions.length === 0
              ? "Start by adding a study session from the action button above!"
              : "Try adjusting your search criteria or clearing filters."}
          </p>
          {(searchTerm !== "" || selectedSubjectId !== "all") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedSubjectId("all");
              }}
              className="mt-3 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
              id="btn-clear-filters"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto" id="sessions-table-wrapper">
          <table className="w-full text-left border-collapse" id="sessions-table">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider" id="sessions-table-header">
                <th className="py-3 px-6">Subject</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4 w-2/5">Study Note</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="sessions-table-body">
              <AnimatePresence initial={false}>
                {filteredAndSortedSessions.map((session) => {
                  const subject = subjectMap.get(session.subjectId);
                  const subjectName = subject ? subject.name : "Deleted Subject";
                  const subjectColor = subject ? subject.color : "slate";
                  const subjectIcon = subject ? subject.icon : "BookOpen";
                  const classes = getColorClasses(subjectColor);

                  return (
                    <motion.tr
                      key={session.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="border-b border-slate-150 last:border-0 hover:bg-slate-50/50 group/row transition-colors"
                      id={`session-row-${session.id}`}
                    >
                      {/* Subject Name and Badge */}
                      <td className="py-4 px-6" id={`session-subject-${session.id}`}>
                        <div className="flex items-center gap-2.5">
                          <div className={`p-1.5 rounded-md ${classes.bgLight} ${classes.text}`}>
                            <SubjectIcon name={subjectIcon} className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-sm font-semibold text-slate-800 line-clamp-1 max-w-[220px]">
                            {subjectName.split(" (")[0]}
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-xs font-semibold text-slate-500 whitespace-nowrap" id={`session-date-${session.id}`}>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          <span>{getFriendlyDate(session.date)}</span>
                        </div>
                      </td>

                      {/* Duration */}
                      <td className="py-4 px-4" id={`session-duration-${session.id}`}>
                        <div className="flex items-center gap-1.5 text-xs text-slate-700 font-mono">
                          <Clock className="w-3.5 h-3.5 text-slate-300" />
                          <span className="font-bold">{session.durationMinutes}</span>
                          <span className="text-slate-400">min</span>
                        </div>
                      </td>

                      {/* Cover Note */}
                      <td className="py-4 px-4 text-xs font-medium text-slate-500 max-w-[320px]" id={`session-note-${session.id}`}>
                        <p className="line-clamp-2 leading-relaxed" title={session.note}>
                          {session.note || <span className="text-slate-300 italic">No notes written.</span>}
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right" id={`session-actions-${session.id}`}>
                        <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 group-hover/row:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEditSession(session)}
                            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                            title="Edit Session"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this study session?")) {
                                onDeleteSession(session.id);
                              }
                            }}
                            className="p-1 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete Session"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
