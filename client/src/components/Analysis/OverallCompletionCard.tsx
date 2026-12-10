interface overallCompletionCardProps {
    monthlyRate?: number;
}

export default function OverallCompletionCard({ monthlyRate }: overallCompletionCardProps) {
    const safeRate =
        monthlyRate !== undefined && !Number.isNaN(monthlyRate)
            ? Math.min(100, Math.max(0, monthlyRate))
            : null;
    const roundedRate = safeRate !== null ? Math.round(safeRate) : null;

    const radius = 26;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset =
        circumference - ((safeRate ?? 0) / 100) * circumference;

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
            }}
            className="h-full border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg transition-colors flex items-center justify-between gap-4"
        >
            <div>
                <h4
                    style={{ color: "var(--text-secondary)" }}
                    className="text-xs sm:text-sm font-medium"
                >
                    Overall Completion
                </h4>
                <p
                    style={{ color: "var(--accent-primary)" }}
                    className="text-2xl sm:text-3xl font-bold mt-1.5 sm:mt-2 tabular-nums"
                >
                    {roundedRate !== null ? `${roundedRate}%` : 'Loading...'}
                </p>
            </div>

            <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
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
                    className="absolute font-bold text-xs tabular-nums"
                >
                    {roundedRate !== null ? `${roundedRate}%` : '—'}
                </span>
            </div>
        </div>
    );
}