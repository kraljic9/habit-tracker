interface WeeklyProgressCardProps {
    weeklyScore: number;
}

export default function WeeklyProgressCard({ weeklyScore }: WeeklyProgressCardProps) {
    const numericScore =
        weeklyScore !== undefined && !Number.isNaN(weeklyScore) ? weeklyScore : 0;
    const safeScore = Math.min(Math.max(numericScore, 0), 7);
    const percentage = (safeScore / 7) * 100;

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
                Weekly Average Progress
            </h3>

            <div className="my-auto py-2.5 sm:py-3">
                <div className="flex flex-wrap items-baseline gap-1.5 mb-2.5">
                    <span
                        style={{ color: "var(--text-primary)" }}
                        className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums"
                    >
                        {safeScore.toFixed(1)} / 7
                    </span>
                    <span
                        style={{ color: "var(--text-secondary)" }}
                        className="text-xs sm:text-sm font-medium"
                    >
                        completed
                    </span>
                </div>

                <div
                    style={{ backgroundColor: "var(--bg-child)" }}
                    className="w-full rounded-full h-2 sm:h-2.5 overflow-hidden"
                >
                    <div
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            width: `${percentage}%`,
                        }}
                        className="h-full transition-all duration-300 rounded-full"
                    />
                </div>
            </div>
        </div>
    );
}