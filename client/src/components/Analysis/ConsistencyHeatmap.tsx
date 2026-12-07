interface CompletionRecord {
    last_completed_date: string;
    completion_count: string | number;
}

interface ConsistencyHeatmapProps {
    completeAmount: CompletionRecord[];
}

export default function ConsistencyHeatmap({ completeAmount }: ConsistencyHeatmapProps) {
    const count = 89;
    const heatMapArr: string[] = [];
    const calcDate = new Date();

    const getLocalDateString = (d: Date) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const date = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${date}`;
    };

    heatMapArr.push(getLocalDateString(calcDate));

    for (let i = 0; i < count; i++) {
        calcDate.setDate(calcDate.getDate() - 1);
        heatMapArr.push(getLocalDateString(calcDate));
    }

    const reversed = [...heatMapArr].reverse();

    const completionMap: Record<string, number> = {};

    completeAmount?.forEach((item) => {
        const dateKey = item.last_completed_date.includes('T')
            ? new Date(item.last_completed_date).toLocaleDateString('en-CA')
            : item.last_completed_date;
        completionMap[dateKey] = Number(item.completion_count);
    });

    const heatMap = reversed.map((dateStr) => ({
        date: dateStr,
        count: completionMap[dateStr] || 0,
    }));

    const getCellStyle = (cellCount: number) => {
        if (cellCount >= 3) {
            return {
                backgroundColor: "var(--accent-primary)",
                opacity: 1,
            };
        }
        if (cellCount > 0) {
            return {
                backgroundColor: "var(--accent-primary)",
                opacity: 0.45,
            };
        }
        return {
            backgroundColor: "var(--bg-child)",
            opacity: 1,
        };
    };

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
                color: "var(--text-primary)",
            }}
            className="border rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg transition-colors"
        >
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                <h3
                    style={{ color: "var(--text-primary)" }}
                    className="text-base sm:text-lg font-semibold"
                >
                    Consistency Heatmap
                </h3>
                <span
                    style={{ color: "var(--text-secondary)" }}
                    className="text-xs"
                >
                    Last 90 days
                </span>
            </div>

            <div className="flex flex-wrap gap-1 sm:gap-1.5">
                {heatMap.map((item) => (
                    <div
                        key={item.date}
                        style={getCellStyle(item.count)}
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-xs sm:rounded-sm transition-all"
                        title={`${item.date}: ${item.count} completions`}
                    />
                ))}
            </div>
        </div>
    );
}