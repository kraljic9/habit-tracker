interface StreakCardProps {
    streakCount?: number;
    largestStreak?: number;
}

export default function StreakCard({ streakCount, largestStreak }: StreakCardProps) {
    const safeStreak = streakCount ?? 0;
    const safeLargest = largestStreak ?? 0;

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
                color: "var(--text-primary)",
            }}
            className="h-full border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg flex flex-col justify-between transition-colors"
        >
            <h3
                style={{ color: "var(--text-secondary)" }}
                className="text-xs sm:text-sm font-medium"
            >
                Longest Current Streak
            </h3>

            <div className="my-2.5 sm:my-3 flex items-center gap-2.5 sm:gap-3">
                <span className="text-xl sm:text-2xl">🔥</span>
                <span
                    style={{ color: "var(--text-primary)" }}
                    className="text-2xl sm:text-3xl font-bold tabular-nums"
                >
                    {safeStreak} {safeStreak === 1 ? 'day' : 'days'}
                </span>
            </div>

            <p
                style={{ color: "var(--text-secondary)" }}
                className="text-xs sm:text-sm"
            >
                Highscore:{" "}
                <span
                    style={{ color: "var(--accent-primary)" }}
                    className="font-semibold tabular-nums"
                >
                    {safeLargest} {safeLargest === 1 ? 'Day' : 'Days'}
                </span>
            </p>
        </div>
    );
}