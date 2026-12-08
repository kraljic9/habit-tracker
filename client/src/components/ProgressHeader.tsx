import type { HabitStats } from "../hooks/useHabitStats";

interface ProgressHeaderProps {
  stats: HabitStats;
  currentStreak: number;
}

export default function ProgressHeader({
  stats,
  currentStreak,
}: ProgressHeaderProps) {
  const { dailyProgress, totalCompletedToday, totalHabits } = stats;

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(dailyProgress, 100));
  const strokeDashoffset =
    circumference - (clampedProgress / 100) * circumference;

  const goalsPercent =
    totalHabits > 0
      ? Math.max(0, Math.min((totalCompletedToday / totalHabits) * 100, 100))
      : 0;

  const cardStyle = {
    backgroundColor: "var(--bg-card)",
    borderColor: "var(--border-card)",
    color: "var(--text-primary)",
  };

  return (
    <>
      {/* Daily Progress */}
      <div
        style={cardStyle}
        className="border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg flex flex-col justify-between transition-colors"
      >
        <p
          style={{ color: "var(--text-secondary)" }}
          className="text-xs font-semibold uppercase tracking-wider"
        >
          Daily progress
        </p>

        <div className="flex-1 flex items-center justify-between gap-3 mt-1 sm:mt-1.5">
          <div className="min-w-0 flex items-center">
            <p
              style={{ color: "var(--accent-primary)" }}
              className="text-2xl sm:text-3xl font-extrabold leading-none tabular-nums"
            >
              {dailyProgress}%
            </p>
          </div>

          <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center self-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={radius}
                style={{ color: "var(--bg-child)" }}
                strokeWidth="5"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                style={{ color: "var(--accent-primary)" }}
                className="transition-all duration-500 ease-out"
                strokeWidth="5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <span
              style={{ color: "var(--accent-primary)" }}
              className="absolute font-bold text-[11px] sm:text-xs tabular-nums"
            >
              {dailyProgress}%
            </span>
          </div>
        </div>
      </div>

      {/* Active Streak */}
      <div
        style={cardStyle}
        className="border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg flex flex-col justify-between transition-colors"
      >
        <p
          style={{ color: "var(--text-secondary)" }}
          className="text-xs font-semibold uppercase tracking-wider"
        >
          Active Streak
        </p>
        <div className="flex-1 flex items-center text-2xl sm:text-3xl font-extrabold text-amber-500 dark:text-amber-400 tabular-nums">
          <span className="flex items-center gap-2">
            <span>🔥</span>
            <span>
              {currentStreak} {currentStreak === 1 ? "Day" : "Days"}
            </span>
          </span>
        </div>
      </div>

      {/* Daily Goals Completed */}
      <div
        style={cardStyle}
        className="sm:col-span-2 lg:col-span-1 border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg flex flex-col justify-between gap-2 transition-colors"
      >
        <p
          style={{ color: "var(--text-secondary)" }}
          className="text-xs font-semibold uppercase tracking-wider mb-1 sm:mb-2"
        >
          Goals Completed
        </p>

        <div className="flex flex-wrap items-baseline gap-2">
          <span
            style={{ color: "var(--text-primary)" }}
            className="text-2xl sm:text-3xl font-extrabold tabular-nums"
          >
            {totalCompletedToday} / {totalHabits}
          </span>
          <span
            style={{ color: "var(--text-secondary)" }}
            className="text-xs font-bold tracking-wider"
          >
            COMPLETED
          </span>
        </div>

        <div
          style={{ backgroundColor: "var(--bg-child)" }}
          className="w-full h-2 sm:h-2.5 rounded-full mt-2 sm:mt-3 overflow-hidden"
        >
          <div
            style={{
              width: `${goalsPercent}%`,
              backgroundColor: "var(--accent-primary)",
            }}
            className="h-full rounded-full transition-all duration-300"
          />
        </div>
      </div>
    </>
  );
}