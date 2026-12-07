import type { Habit } from "../types";
import { Trash2 } from "lucide-react";

export interface HabitCardProps {
  habit: Habit;
  toggleCompleted: (id: number) => void;
  handleIncrement: (id: number) => void;
  handleDecrement: (id: number) => void;
  toggleTimer: (id: number) => void;
  handleDelete: (id: number) => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function HabitCard({
  habit,
  toggleCompleted,
  handleIncrement,
  handleDecrement,
  toggleTimer,
  handleDelete,
}: HabitCardProps) {
  let badgeStyle = "bg-slate-700 text-white";
  let barColor = "bg-blue-500";

  switch (habit.category) {
    case "Coding":
      badgeStyle = "bg-blue-600 text-white";
      barColor = "bg-blue-500";
      break;
    case "Mindfulness":
      badgeStyle = "bg-purple-600 text-white";
      barColor = "bg-purple-500";
      break;
    case "Health":
      badgeStyle = "bg-red-600 text-white";
      barColor = "bg-red-500";
      break;
    case "Fitness":
      badgeStyle = "bg-emerald-600 text-white";
      barColor = "bg-emerald-500";
      break;
  }

  let progressPercent = 0;
  if (habit.metric.kind === "numeric") {
    progressPercent = Math.min(
      (habit.metric.current / habit.metric.target) * 100,
      100
    );
  } else if (habit.metric.kind === "timer") {
    const targetSecs = habit.metric.targetMinutes * 60;
    progressPercent = Math.min(
      ((habit.metric.durationSeconds ?? 0) / targetSecs) * 100,
      100
    );
  }

  return (
    <div
      style={{
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border-card)",
        color: "var(--text-primary)",
      }}
      className="p-3.5 sm:p-4 lg:p-5 rounded-2xl border shadow-lg flex flex-col gap-3 transition-colors"
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <span
            className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${badgeStyle}`}
          >
            {habit.category}
          </span>
          <h3
            style={{ color: "var(--text-primary)" }}
            className="text-sm sm:text-base font-semibold mt-2 break-words"
          >
            {habit.title}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <span className="inline-flex w-[5.25rem] sm:w-[5.75rem] justify-center items-center gap-1 text-xs font-medium text-amber-500 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg tabular-nums whitespace-nowrap">
          <span>🔥</span>
          <span>
            {habit.streak} {habit.streak === 1 ? "Day" : "Days"}
          </span>
        </span>
        <button
          type="button"
          style={{ color: "var(--text-secondary)" }}
          className="p-1.5 sm:p-2 text-xs hover:text-rose-500 dark:hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-500/10 cursor-pointer"
          title="Delete Habit"
          aria-label="Delete Habit"
          onClick={() => handleDelete(habit.id)}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      </div>

      {/* Boolean Metric Controls */}
      {habit.metric.kind === "boolean" && (
        <div className="flex items-center justify-between gap-2 mt-1.5 sm:mt-2">
          {!habit.metric.completed ? (
            <span
              style={{ color: "var(--text-secondary)" }}
              className="text-xs sm:text-sm"
            >
              Status: Pending
            </span>
          ) : (
            <span className="text-xs sm:text-sm font-medium text-emerald-500 dark:text-emerald-400">
              Completed ✅
            </span>
          )}
          <button
            type="button"
            className="px-3 py-1.5 sm:py-2 text-xs font-medium rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors shrink-0 cursor-pointer"
            onClick={() => toggleCompleted(habit.id)}
          >
            {habit.metric.completed ? "Completed ✅" : "Mark Complete"}
          </button>
        </div>
      )}

      {/* Numeric Metric Controls */}
      {habit.metric.kind === "numeric" && (
        <div className="flex items-center justify-between gap-2 mt-1.5 sm:mt-2">
          {habit.metric.current < habit.metric.target ? (
            <span
              style={{ color: "var(--text-secondary)" }}
              className="text-xs sm:text-sm tabular-nums"
            >
              {habit.metric.unit}:{" "}
              <strong
                style={{ color: "var(--text-primary)" }}
                className="font-semibold"
              >
                {habit.metric.current}
              </strong>{" "}
              / {habit.metric.target}
            </span>
          ) : (
            <span className="text-xs sm:text-sm font-medium text-emerald-500 dark:text-emerald-400">
              Completed ✅
            </span>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-red-500/20 text-red-500 dark:text-red-400 hover:bg-red-500/30 text-sm font-bold border border-red-500/30 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              onClick={() => handleDecrement(habit.id)}
              disabled={habit.metric.current === 0}
            >
              -
            </button>
            <button
              type="button"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 hover:bg-emerald-500/30 text-sm font-bold border border-emerald-500/30 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              onClick={() => handleIncrement(habit.id)}
              disabled={habit.metric.current >= habit.metric.target}
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Timer Metric Controls */}
      {habit.metric.kind === "timer" && (
        <div className="flex items-center justify-between gap-2 mt-1.5 sm:mt-2">
          <span
            style={{ color: "var(--text-secondary)" }}
            className="text-xs sm:text-sm tabular-nums"
          >
            {habit.metric.durationSeconds < habit.metric.targetMinutes * 60 ? (
              <>
                Time:{" "}
                <strong
                  style={{ color: "var(--text-primary)" }}
                  className="font-semibold"
                >
                  {formatTime(habit.metric.durationSeconds)}
                </strong>{" "}
                / {formatTime(habit.metric.targetMinutes * 60)}
              </>
            ) : (
              <span className="text-xs sm:text-sm font-medium text-emerald-500 dark:text-emerald-400">
                Completed ✅
              </span>
            )}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleTimer(habit.id)}
              className={`px-3 py-1.5 sm:py-2 text-xs font-medium rounded-lg text-white transition-colors shrink-0 cursor-pointer ${
                habit.metric.isRunning
                  ? "bg-amber-500 hover:bg-amber-600"
                  : "bg-indigo-500 hover:bg-indigo-600"
              }`}
            >
              {habit.metric.isRunning ? "Pause" : "Start"}
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Progress Bar */}
      {habit.metric.kind !== "boolean" && (
        <div
          style={{ backgroundColor: "var(--bg-child)" }}
          className="w-full rounded-full h-2 sm:h-2.5 overflow-hidden mt-1"
        >
          <div
            className={`${barColor} h-full transition-all duration-300`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}