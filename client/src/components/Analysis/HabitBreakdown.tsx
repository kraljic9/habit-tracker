interface HabitBrakedownProp {
    healthStreak: number;
    codingStreak: number;
    fitnessStreak: number;
    mindfulnessStreak: number;
    habits?: any[];
}

export default function HabitBrakedown({
    healthStreak,
    codingStreak,
    fitnessStreak,
    mindfulnessStreak
}: HabitBrakedownProp) {
    const safeHealth = healthStreak ?? 0;
    const safeCoding = codingStreak ?? 0;
    const safeFitness = fitnessStreak ?? 0;
    const safeMindfulness = mindfulnessStreak ?? 0;

    // Define the 4 fixed categories with their corresponding props and badge styles
    const categories = [
        { name: 'Coding', streak: safeCoding, badgeStyle: 'bg-blue-600 text-white' },
        { name: 'Mindfulness', streak: safeMindfulness, badgeStyle: 'bg-purple-600 text-white' },
        { name: 'Health', streak: safeHealth, badgeStyle: 'bg-rose-600 text-white' },
        { name: 'Fitness', streak: safeFitness, badgeStyle: 'bg-emerald-600 text-white' },
    ];

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
                color: "var(--text-primary)",
            }}
            className="border rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg transition-colors"
        >
            <h3
                style={{ color: "var(--text-primary)" }}
                className="text-base sm:text-lg font-semibold mb-3.5 sm:mb-4"
            >
                Habit Breakdown
            </h3>

            <div className="space-y-3 sm:space-y-4">
                {categories.map((cat) => (
    <div
        key={cat.name}
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm"
    >
        {/* Category Pill Badge */}
        <span className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium shrink-0 ${cat.badgeStyle}`}>
            {cat.name}
        </span>

        {/* Streak count & Progress Bar */}
        <div className="flex items-center justify-end gap-2.5 sm:gap-3 shrink-0 ml-auto">
            <span
                style={{ color: "var(--text-secondary)" }}
                className="font-medium flex items-center gap-1 whitespace-nowrap text-xs sm:text-sm tabular-nums"
            >
                🔥 {cat.streak} {cat.streak === 1 ? 'Day' : 'Days'}
            </span>

            <div
                style={{ backgroundColor: "var(--bg-child)" }}
                className="w-16 sm:w-24 rounded-full h-2 overflow-hidden shrink-0"
            >
                <div
                    style={{
                        backgroundColor: "var(--accent-primary)",
                        width: `${Math.min(100, (cat.streak / 30) * 100)}%`,
                    }}
                    className="h-full rounded-full transition-all duration-300"
                />
            </div>
        </div>
    </div>
))}
            </div>
        </div>
    );
}