import { useState } from "react";
import { BarChart, Clock, Calendar, Sparkles, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { Subject, Session } from "../types";
import { getRelativeDate, formatDateString } from "../studyUtils";
import { getColorClasses } from "./SubjectProgressList";

interface StudyChartProps {
  subjects: Subject[];
  sessions: Session[];
}

export default function StudyChart({ subjects, sessions }: StudyChartProps) {
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  // Generate last 7 days ending today
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    return getRelativeDate(6 - i); // From 6 days ago (index 0) to today (index 6)
  });

  // Compile data for each of the last 7 days
  const chartData = last7Days.map((date, index) => {
    const dateStr = formatDateString(date);
    const daySessions = sessions.filter((s) => s.date === dateStr);
    const totalMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    // Breakdown per subject for this day
    const subjectMinutesMap: { [subId: string]: number } = {};
    daySessions.forEach((s) => {
      subjectMinutesMap[s.subjectId] = (subjectMinutesMap[s.subjectId] || 0) + s.durationMinutes;
    });

    const breakdown = Object.entries(subjectMinutesMap).map(([subId, minutes]) => {
      const subject = subjects.find((sub) => sub.id === subId);
      return {
        subjectName: subject ? subject.name.split(" (")[0] : "Other/Deleted",
        color: subject ? subject.color : "slate",
        hours: Math.round((minutes / 60) * 10) / 10,
      };
    });

    return {
      index,
      date,
      dateStr,
      dayLabel: date.toLocaleDateString("en-US", { weekday: "short" }), // "Mon", "Tue"
      dateLabel: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), // "Jul 14"
      hours: totalHours,
      breakdown,
    };
  });

  // Calculate stats for last 7 days
  const totalHoursLast7Days = Math.round(chartData.reduce((acc, d) => acc + d.hours, 0) * 10) / 10;
  const averageHoursPerDay = Math.round((totalHoursLast7Days / 7) * 10) / 10;
  const peakDay = [...chartData].sort((a, b) => b.hours - a.hours)[0];

  // SVG dimensions
  const width = 500;
  const height = 240;
  const paddingX = 40;
  const paddingY = 30;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Scaling helpers
  const rawMaxHours = Math.max(...chartData.map((d) => d.hours), 4);
  // Round up maxHours to nearest clean interval (e.g. 4, 6, 8, 12, etc)
  let maxScaleHours = 4;
  if (rawMaxHours > 12) maxScaleHours = Math.ceil(rawMaxHours);
  else if (rawMaxHours > 8) maxScaleHours = 12;
  else if (rawMaxHours > 6) maxScaleHours = 8;
  else if (rawMaxHours > 4) maxScaleHours = 6;

  const getX = (index: number) => paddingX + (index * chartWidth) / 6;
  const getY = (hours: number) => height - paddingY - (hours * chartHeight) / maxScaleHours;

  const yTicks = [0, maxScaleHours / 4, maxScaleHours / 2, (maxScaleHours * 3) / 4, maxScaleHours];

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm" id="analytics-container">
      <div className="flex items-center justify-between mb-6" id="analytics-header">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight" id="analytics-title">
            Weekly Study Activity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5" id="analytics-subtitle">
            Study hours distribution over the last 7 days
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold" id="analytics-badge">
          <Clock className="w-3.5 h-3.5" />
          <span>7-Day Log</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="analytics-grid">
        {/* SVG Chart Panel */}
        <div className="lg:col-span-2 relative flex flex-col justify-end" id="svg-chart-panel">
          {/* SVG canvas */}
          <div className="w-full h-[240px]">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-full overflow-visible"
              id="study-activity-svg"
            >
              {/* Horizontal Grid lines and Y axis ticks */}
              {yTicks.map((tick, i) => {
                const y = getY(tick);
                return (
                  <g key={i}>
                    <line
                      x1={paddingX}
                      y1={y}
                      x2={width - paddingX}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingX - 10}
                      y={y + 4}
                      fill="#94a3b8"
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                      textAnchor="end"
                    >
                      {tick}h
                    </text>
                  </g>
                );
              })}

              {/* Bars and interactive hover areas */}
              {chartData.map((d) => {
                const x = getX(d.index);
                const barWidth = 32;
                const barHeight = d.hours > 0 ? (d.hours * chartHeight) / maxScaleHours : 4; // at least 4px tiny placeholder bar
                const barY = height - paddingY - barHeight;

                const isHovered = hoveredDayIndex === d.index;

                return (
                  <g
                    key={d.index}
                    onMouseEnter={() => setHoveredDayIndex(d.index)}
                    onMouseLeave={() => setHoveredDayIndex(null)}
                    className="cursor-pointer"
                  >
                    {/* Shadow / Glow on hover */}
                    {isHovered && d.hours > 0 && (
                      <rect
                        x={x - barWidth / 2 - 2}
                        y={barY - 2}
                        width={barWidth + 4}
                        height={barHeight + 2}
                        rx="5"
                        fill="#475569"
                        fillOpacity="0.15"
                      />
                    )}

                    {/* Main Bar */}
                    <rect
                      x={x - barWidth / 2}
                      y={barY}
                      width={barWidth}
                      height={barHeight}
                      rx="4"
                      fill={isHovered ? "#334155" : "#475569"}
                      fillOpacity={d.hours > 0 ? (isHovered ? 1 : 0.85) : 0.15}
                      className="transition-all duration-150"
                    />

                    {/* X-Axis labels (weekday and dates) */}
                    <text
                      x={x}
                      y={height - paddingY + 16}
                      fill={isHovered ? "#1e293b" : "#475569"}
                      fontSize="11"
                      fontWeight={isHovered ? "bold" : "semibold"}
                      textAnchor="middle"
                    >
                      {d.dayLabel}
                    </text>
                  </g>
                );
              })}

              {/* Baseline */}
              <line
                x1={paddingX}
                y1={height - paddingY}
                x2={width - paddingX}
                y2={height - paddingY}
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Interactive Tooltip Overlay */}
          <div className="h-16 mt-2 relative" id="chart-tooltip-wrapper">
            <div className="absolute inset-x-0 bottom-0 bg-slate-50/50 rounded-lg p-3 border border-slate-200 flex items-center justify-between text-xs text-slate-500">
              {hoveredDayIndex === null ? (
                <span className="text-slate-500 font-medium italic flex items-center gap-1.5 py-1">
                  <Sparkles className="w-3.5 h-3.5 text-slate-500" /> Hover over any bar to inspect daily subject breakdown
                </span>
              ) : (
                <div className="flex items-center justify-between w-full" id="active-tooltip-contents">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800">
                      {chartData[hoveredDayIndex].dayLabel} ({chartData[hoveredDayIndex].dateLabel})
                    </span>
                    <span className="text-slate-700 font-semibold font-mono text-[11px] mt-0.5">
                      Total Study: {chartData[hoveredDayIndex].hours} hours
                    </span>
                  </div>

                  {/* Subject Breakdown Chips inside Tooltip */}
                  <div className="flex flex-wrap gap-1.5 justify-end max-w-[60%]" id="tooltip-subject-breakdown">
                    {chartData[hoveredDayIndex].breakdown.length === 0 ? (
                      <span className="text-slate-400 italic">No study logged</span>
                    ) : (
                      chartData[hoveredDayIndex].breakdown.map((item, idx) => {
                        const classes = getColorClasses(item.color);
                        return (
                          <span
                            key={idx}
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${classes.bgLight} ${classes.text}`}
                          >
                            {item.subjectName}: {item.hours}h
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Highlights and Quick-Stats Panel */}
        <div className="bg-slate-50/60 rounded-xl p-5 border border-slate-200/80 flex flex-col justify-between" id="chart-sidebar">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              7-Day Highlights
            </h3>

            <div className="space-y-4" id="highlights-items">
              {/* Total hours */}
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-200/80 text-slate-700">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                    Total Hours
                  </span>
                  <span className="text-sm font-bold text-slate-800 font-mono">
                    {totalHoursLast7Days} hrs
                  </span>
                </div>
              </div>

              {/* Daily Average */}
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-100/80 text-emerald-600">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                    Daily Average
                  </span>
                  <span className="text-sm font-bold text-slate-800 font-mono">
                    {averageHoursPerDay} hrs/day
                  </span>
                </div>
              </div>

              {/* Peak study day */}
              {peakDay && peakDay.hours > 0 && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100/80 text-amber-600">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                      Peak Study Day
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {peakDay.dayLabel} ({peakDay.hours}h)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 mt-4" id="highlights-summary-box">
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              You are study-tracking in organic blocks. Keeping targets balanced avoids mental fatigue. Focus on consistency over duration!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
