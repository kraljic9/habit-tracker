import React, { useState } from "react";
import type {
  Category,
  Metric,
  NumericMetric,
  TimerMetric,
  Habit,
  User,
} from "../types";

interface FormProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onAddHabit: (habit: Habit) => void;
}

export default function Form({ isOpen, user, onClose, onAddHabit }: FormProps) {
  type MetricKind = Metric["kind"];
  type NumericTarget = NumericMetric["target"];
  type NumericUnit = NumericMetric["unit"];
  type TimerMinutes = TimerMetric["targetMinutes"];

  const [category, setCategory] = useState<Category>("Health");
  const [metricKind, setMetricKind] = useState<MetricKind>("boolean");

  const [title, setTitle] = useState<string>("");
  const [targetGoal, setTargetGoal] = useState<NumericTarget>(1);
  const [unit, setUnit] = useState<NumericUnit>("");
  const [duration, setDuration] = useState<TimerMinutes>(15);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert("Please log in to add a habit!");
      return;
    }

    let metric: Metric;

    if (metricKind === "boolean") {
      metric = {
        kind: "boolean",
        completed: false,
      };
    } else if (metricKind === "numeric") {
      metric = {
        kind: "numeric",
        current: 0,
        target: targetGoal,
        unit: unit,
      };
    } else {
      metric = {
        kind: "timer",
        durationSeconds: 0,
        targetMinutes: duration,
      };
    }

    const newHabit: Habit = {
      id: Date.now(),
      userId: user.id,
      title,
      category,
      metric,
      streak: 0,
      isComplete: false,
    };

    onAddHabit(newHabit);
    onClose();
  };

  if (!isOpen) return null;

  const inputStyle = {
    backgroundColor: "var(--bg-child)",
    borderColor: "var(--border-child)",
    color: "var(--text-primary)",
  };

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 lg:p-6 z-50 transition-all"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-card)",
          color: "var(--text-primary)",
        }}
        className="border rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl transition-all flex flex-col gap-4 sm:gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{ borderColor: "var(--border-child)" }}
          className="flex justify-between items-center border-b pb-3 sm:pb-4"
        >
          <h3
            style={{ color: "var(--text-primary)" }}
            className="text-lg sm:text-xl font-bold tracking-tight"
          >
            Add New Habit
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ color: "var(--text-secondary)" }}
            className="hover:opacity-80 text-base sm:text-lg font-bold w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Habit Name Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="habit-name"
            style={{ color: "var(--text-secondary)" }}
            className="text-xs font-semibold uppercase tracking-wider"
          >
            Habit Name
          </label>
          <input
            id="habit-name"
            type="text"
            name="HabitName"
            value={title}
            placeholder="e.g., Read 20 pages"
            style={inputStyle}
            className="w-full border focus:outline-none rounded-xl px-3.5 sm:px-4 py-2.5 text-sm transition-all"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Category Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="habit-category"
            style={{ color: "var(--text-secondary)" }}
            className="text-xs font-semibold uppercase tracking-wider"
          >
            Category
          </label>
          <select
            id="habit-category"
            name="categories"
            value={category}
            style={inputStyle}
            className="w-full border focus:outline-none rounded-xl px-3.5 sm:px-4 py-2.5 text-sm transition-all cursor-pointer"
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            <option value="Health">Health</option>
            <option value="Coding">Coding</option>
            <option value="Fitness">Fitness</option>
            <option value="Mindfulness">Mindfulness</option>
          </select>
        </div>

        {/* Metric Type Selector Segment */}
        <div className="flex flex-col gap-1.5">
          <label
            style={{ color: "var(--text-secondary)" }}
            className="text-xs font-semibold uppercase tracking-wider"
          >
            Goal Type
          </label>
          <div
            style={{
              backgroundColor: "var(--bg-child)",
              borderColor: "var(--border-child)",
            }}
            className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 rounded-xl border"
          >
            {(["boolean", "numeric", "timer"] as MetricKind[]).map((kind) => {
              const isSelected = metricKind === kind;
              const label =
                kind === "boolean"
                  ? "Boolean"
                  : kind === "numeric"
                  ? "Numeric"
                  : "Timer";

              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setMetricKind(kind)}
                  style={
                    isSelected
                      ? {
                          backgroundColor: "var(--accent-primary)",
                          color: "var(--text-on-accent)",
                        }
                      : { color: "var(--text-secondary)" }
                  }
                  className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    isSelected ? "shadow-md" : "hover:opacity-85"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Metric Inputs */}
        <div>
          {metricKind === "numeric" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="target-goal"
                  style={{ color: "var(--text-secondary)" }}
                  className="text-xs font-semibold uppercase tracking-wider"
                >
                  Target Goal
                </label>
                <input
                  id="target-goal"
                  type="number"
                  value={targetGoal === undefined || targetGoal === null ? "" : String(targetGoal)}
                  placeholder="10"
                  style={inputStyle}
                  className="w-full border focus:outline-none rounded-xl px-3.5 sm:px-4 py-2.5 text-sm tabular-nums transition-all"
                  onChange={(e) =>
                    setTargetGoal(Number(e.target.value) as NumericTarget)
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="metric-unit"
                  style={{ color: "var(--text-secondary)" }}
                  className="text-xs font-semibold uppercase tracking-wider"
                >
                  Unit
                </label>
                <input
                id="metric-unit"
                type="text"
                value={unit == null ? "" : String(unit)}
                placeholder="pages, glasses..."
                style={inputStyle}
                className="w-full border focus:outline-none rounded-xl px-3.5 sm:px-4 py-2.5 text-sm transition-all"
                onChange={(e) => setUnit(e.target.value as NumericUnit)}
              />
              </div>
            </div>
          )}

          {metricKind === "timer" && (
            <div className="flex flex-col gap-1.5 pt-1">
              <label
                htmlFor="target-time"
                style={{ color: "var(--text-secondary)" }}
                className="text-xs font-semibold uppercase tracking-wider"
              >
                Target Time
              </label>
              <div className="relative flex items-center">
                <input
                id="target-time"
                type="number"
                value={duration === undefined || duration === null ? "" : String(duration)}
                placeholder="15"
                style={inputStyle}
                className="w-full border focus:outline-none rounded-xl px-3.5 sm:px-4 py-2.5 pr-20 text-sm tabular-nums transition-all"
                onChange={(e) =>
                  setDuration(Number(e.target.value) as TimerMinutes)
                }
              />
                <span
                  style={{ color: "var(--text-secondary)" }}
                  className="absolute right-4 text-xs font-medium pointer-events-none"
                >
                  Minutes
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div
          style={{ borderColor: "var(--border-child)" }}
          className="flex flex-col-reverse sm:flex-row items-center gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t mt-1 sm:mt-2"
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              borderColor: "var(--border-child)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-child)",
            }}
            className="w-full sm:w-1/2 px-4 py-2.5 rounded-xl border hover:opacity-85 text-sm font-semibold transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--text-on-accent)",
            }}
            className="w-full sm:w-1/2 px-4 py-2.5 rounded-xl hover:opacity-90 text-sm font-semibold shadow-lg transition-all cursor-pointer"
          >
            Create Habit
          </button>
        </div>
      </form>
    </div>
  );
}