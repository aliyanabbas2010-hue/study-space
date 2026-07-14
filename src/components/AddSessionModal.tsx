import { useState, useEffect, FormEvent } from "react";
import { X, Calendar, Clock, BookOpen, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Subject, Session } from "../types";
import { formatDateString } from "../studyUtils";

interface AddSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSaveSession: (session: Omit<Session, "id"> & { id?: string }) => void;
  editingSession?: Session | null;
}

const DURATION_PRESETS = [30, 45, 60, 90, 120, 180];

export default function AddSessionModal({
  isOpen,
  onClose,
  subjects,
  onSaveSession,
  editingSession,
}: AddSessionModalProps) {
  const [subjectId, setSubjectId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  // Sync state with editingSession when opened/changed
  useEffect(() => {
    if (editingSession) {
      setSubjectId(editingSession.subjectId);
      setDurationMinutes(editingSession.durationMinutes);
      setDate(editingSession.date);
      setNote(editingSession.note);
    } else {
      // Set defaults for new session
      setSubjectId(subjects.length > 0 ? subjects[0].id : "");
      setDurationMinutes(60);
      setDate(formatDateString(new Date()));
      setNote("");
    }
    setError("");
  }, [editingSession, isOpen, subjects]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!subjectId) {
      setError("Please select a subject.");
      return;
    }
    if (durationMinutes <= 0 || isNaN(durationMinutes)) {
      setError("Please enter a valid study duration in minutes.");
      return;
    }
    if (!date) {
      setError("Please select a session date.");
      return;
    }

    onSaveSession({
      id: editingSession?.id,
      subjectId,
      durationMinutes: Number(durationMinutes),
      date,
      note,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" id="session-modal-overlay">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
          />

          {/* Dialog Frame */}
          <div className="flex min-h-screen items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-xl border border-slate-100"
              id="session-modal-content"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors cursor-pointer"
                id="btn-close-session-modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title Header */}
              <div className="flex items-center gap-2 mb-5">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-800 tracking-tight" id="session-modal-title">
                  {editingSession ? "Edit Study Session" : "Log Study Session"}
                </h3>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-2" id="session-modal-error">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form content */}
              <form onSubmit={handleSubmit} className="space-y-4" id="form-session-modal">
                {/* Subject Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Subject
                  </label>
                  <div className="relative">
                    <select
                       value={subjectId}
                       onChange={(e) => setSubjectId(e.target.value)}
                       className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden appearance-none cursor-pointer"
                       id="input-session-subject"
                    >
                      <option value="" disabled>Select a subject...</option>
                      {subjects.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <BookOpen className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Duration Picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Study Duration
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="Minutes"
                      value={durationMinutes || ""}
                      onChange={(e) => setDurationMinutes(Math.max(1, parseInt(e.target.value) || 0))}
                      className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden"
                      id="input-session-duration"
                    />
                    <div className="bg-slate-100/80 rounded-lg px-3 flex items-center justify-center text-xs text-slate-500 font-mono font-bold">
                      {Math.round((durationMinutes / 60) * 10) / 10}h
                    </div>
                  </div>

                  {/* Preset Quick-add Blocks */}
                  <div className="flex flex-wrap gap-1.5 mt-2" id="duration-presets-row">
                    {DURATION_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setDurationMinutes(p)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold font-mono transition-colors cursor-pointer ${
                          durationMinutes === p
                            ? "bg-slate-700 text-white"
                            : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                        }`}
                      >
                        {p >= 60 ? `${p / 60}h` : `${p}m`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Session Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Date of Study
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden"
                      id="input-session-date"
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Study Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Study Notes / Topics Covered
                  </label>
                  <textarea
                    rows={3}
                    placeholder="E.g., Coded recursion drills, completed research chapter, balanced organic molecules..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden resize-none placeholder-slate-400 leading-relaxed"
                    id="input-session-note"
                  />
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-2" id="session-form-actions">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-slate-700 hover:bg-slate-800 active:bg-slate-900 rounded-lg cursor-pointer shadow-xs transition-colors"
                    id="btn-save-session"
                  >
                    {editingSession ? "Save Changes" : "Log Session"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
