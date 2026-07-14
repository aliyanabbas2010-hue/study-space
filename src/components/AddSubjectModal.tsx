import { useState, useEffect, FormEvent } from "react";
import { X, BookOpen, AlertCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Subject } from "../types";
import { SubjectIcon, getColorClasses } from "./SubjectProgressList";

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSubject: (subject: Omit<Subject, "id"> & { id?: string }) => void;
  editingSubject?: Subject | null;
}

const COLOR_OPTIONS = ["indigo", "emerald", "amber", "rose", "sky"];

const ICON_OPTIONS = [
  "BookOpen",
  "Calculator",
  "Code",
  "Atom",
  "FlaskConical",
  "Compass",
  "Brain",
  "GraduationCap",
  "Globe",
  "LineChart",
];

export default function AddSubjectModal({
  isOpen,
  onClose,
  onSaveSubject,
  editingSubject,
}: AddSubjectModalProps) {
  const [name, setName] = useState("");
  const [targetHours, setTargetHours] = useState<number>(5);
  const [color, setColor] = useState("indigo");
  const [icon, setIcon] = useState("BookOpen");
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingSubject) {
      setName(editingSubject.name);
      setTargetHours(editingSubject.targetHoursPerWeek);
      setColor(editingSubject.color);
      setIcon(editingSubject.icon || "BookOpen");
    } else {
      setName("");
      setTargetHours(5);
      setColor("indigo");
      setIcon("BookOpen");
    }
    setError("");
  }, [editingSubject, isOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a subject name.");
      return;
    }

    if (targetHours <= 0 || isNaN(targetHours)) {
      setError("Please enter a target of at least 1 hour per week.");
      return;
    }

    onSaveSubject({
      id: editingSubject?.id,
      name: name.trim(),
      targetHoursPerWeek: Number(targetHours),
      color,
      icon,
    });
    onClose();
  };

  const activeClasses = getColorClasses(color);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" id="subject-modal-overlay">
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
              id="subject-modal-content"
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors cursor-pointer"
                id="btn-close-subject-modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title Header */}
              <div className="flex items-center gap-2 mb-5">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-800 tracking-tight" id="subject-modal-title">
                  {editingSubject ? "Edit Subject Details" : "Create New Subject"}
                </h3>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-2" id="subject-modal-error">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="space-y-4" id="form-subject-modal">
                {/* Subject Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Organic Chemistry, Linear Algebra..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden"
                    id="input-subject-name"
                  />
                </div>

                {/* Target Hours */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Weekly Study Target (Hours)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="168"
                    required
                    value={targetHours || ""}
                    onChange={(e) => setTargetHours(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:border-slate-400 focus:bg-white focus:outline-hidden"
                    id="input-subject-target"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    How many hours per week do you intend to invest in this course?
                  </p>
                </div>

                {/* Color Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Theme Color
                  </label>
                  <div className="flex gap-3 items-center py-1" id="subject-color-row">
                    {COLOR_OPTIONS.map((col) => {
                      const optClasses = getColorClasses(col);
                      const isSelected = color === col;
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setColor(col)}
                          className={`w-7 h-7 rounded-full ${optClasses.bg} flex items-center justify-center cursor-pointer relative transition-transform duration-100 ${
                            isSelected ? "ring-2 ring-offset-2 ring-slate-400 scale-110" : "opacity-80 hover:opacity-100"
                          }`}
                          title={col}
                        >
                          {isSelected && (
                            <div className="w-1.5 h-1.5 bg-white rounded-full shadow-xs" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Icon Grid */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                    Visual Icon
                  </label>
                  <div className="grid grid-cols-5 gap-2" id="subject-icon-grid">
                    {ICON_OPTIONS.map((iconName) => {
                      const isSelected = icon === iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => setIcon(iconName)}
                          className={`p-2.5 rounded-lg border text-center flex items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? `${activeClasses.bgLight} ${activeClasses.text} ${activeClasses.border} border-2 scale-105`
                              : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                          }`}
                        >
                          <SubjectIcon name={iconName} className="w-4 h-4" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2" id="subject-form-actions">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 px-4 py-2.5 text-xs font-semibold text-white ${activeClasses.bg} hover:brightness-95 active:brightness-90 rounded-lg cursor-pointer shadow-xs transition-all`}
                    id="btn-save-subject"
                  >
                    {editingSubject ? "Save Changes" : "Create Subject"}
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
