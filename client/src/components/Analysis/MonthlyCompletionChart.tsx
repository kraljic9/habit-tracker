import axios from "axios";
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface DailyCategories {
    Health: number;
    Fitness: number;
    Coding: number;
    Mindfulness: number;
}

export const MonthlyCompletionChart = () => {
    const getCurrentYearMonth = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    };

    const [monthlyData, setMonthlyData] = useState<Record<string, DailyCategories>>({});
    const [currentMonth] = useState(getCurrentYearMonth);

    useEffect(() => {
        const fetchMonthlyData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/api/analytics/${currentMonth}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setMonthlyData(response.data);
            } catch (err) {
                console.error("Failed to fetch monthly data", err);
            }
        };

        fetchMonthlyData();
    }, [currentMonth]);

    const chartData = Object.entries(monthlyData).map(([fullDate, categories]: [string, any]) => ({
        date: fullDate.split('-')[2],
        ...categories
    }));

    const formattedMonth = new Date(`${currentMonth}-01`).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const legendItems = [
        { name: 'Health', badgeStyle: 'bg-red-600 text-white' },
        { name: 'Fitness', badgeStyle: 'bg-emerald-600 text-white' },
        { name: 'Coding', badgeStyle: 'bg-blue-600 text-white' },
        { name: 'Mindfulness', badgeStyle: 'bg-purple-600 text-white' },
    ];

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
                color: "var(--text-primary)",
            }}
            className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-[420px] border rounded-2xl shadow-lg flex flex-col overflow-hidden transition-colors"
        >
            {/* Header row: Title + Month on left, legend pills on right */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 lg:p-6 pb-2 sm:pb-3">
                <div>
                    <h2
                        style={{ color: "var(--text-primary)" }}
                        className="text-base sm:text-lg font-semibold"
                    >
                        Monthly Habit Completion
                    </h2>
                    <p
                        style={{ color: "var(--text-secondary)" }}
                        className="text-xs sm:text-sm"
                    >
                        {formattedMonth}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {legendItems.map((item) => (
                        <span
                            key={item.name}
                            className={`text-xs font-medium px-2.5 py-0.5 rounded-md ${item.badgeStyle}`}
                        >
                            {item.name}
                        </span>
                    ))}
                </div>
            </div>

            {/* Chart fills the remaining container height cleanly */}
            <div className="flex-1 min-h-[220px] sm:min-h-[260px] px-2 sm:px-4 pb-3 sm:pb-4">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid stroke="var(--border-child)" strokeDasharray="3 3" />
                        <XAxis
                            dataKey="date"
                            stroke="var(--border-child)"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                        />
                        <YAxis
                            domain={[0, 100]}
                            unit="%"
                            stroke="var(--border-child)"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                        />

                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--bg-card)',
                                borderColor: 'var(--border-card)',
                                color: 'var(--text-primary)',
                                borderRadius: '0.75rem',
                            }}
                            itemStyle={{ color: 'var(--text-primary)' }}
                            labelStyle={{ color: 'var(--text-secondary)' }}
                        />

                        <Line type="monotone" dataKey="Health" stroke="#dc2626" strokeWidth={2} />
                        <Line type="monotone" dataKey="Fitness" stroke="#059669" strokeWidth={2} />
                        <Line type="monotone" dataKey="Coding" stroke="#2563eb" strokeWidth={2} />
                        <Line type="monotone" dataKey="Mindfulness" stroke="#9333ea" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default MonthlyCompletionChart;