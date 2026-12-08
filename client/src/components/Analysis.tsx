import { DashboardLayout } from "./DashboardLayout";
import { useEffect, useState } from "react";
import { useCardButtonHooks } from "../hooks/useCardButtonHooks";
import type { User } from "../types";
import axios from "axios";
import OverallCompletionCard from "./Analysis/OverallCompletionCard";
import StreakCard from "./Analysis/StreakCard";
import WeeklyProgressCard from "./Analysis/WeeklyProgressCard";
import ConsistencyHeatmap from "./Analysis/ConsistencyHeatmap";
import HabitBrakedown from "./Analysis/HabitBreakdown";
import MonthlyCompletionChart from "./Analysis/MonthlyCompletionChart";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Analysis() {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [isLogedIn, setIsLogedIn] = useState<boolean>(() => !!currentUser);

    const { habits, handleAddHabit } = useCardButtonHooks(
        currentUser?.id ? currentUser.id : undefined
    );

    const [userAnalytics, setUserAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    useEffect(() => {
        const fetchAnalytics = async () => {
            if (!currentUser) {
                setUserAnalytics(null);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/api/analytics`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setUserAnalytics(response.data);
            } catch (err) {
                console.error("Failed to fetch analytics", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [currentUser]);

    return (
        <DashboardLayout
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            isLogedIn={isLogedIn}
            setIsLogedIn={setIsLogedIn}
            handleAddHabit={handleAddHabit}
            title="Analysis"
        >
            {/* Top Row: 1 col mobile, 3 cols tablet/desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 mb-4 sm:mb-5 lg:mb-6">
                <div style={{ animationDelay: "0ms" }} className="animate-habitly-enter min-w-0">
                    <OverallCompletionCard
                        monthlyRate={loading ? undefined : userAnalytics?.monthlyRate}
                    />
                </div>

                <div style={{ animationDelay: "50ms" }} className="animate-habitly-enter min-w-0">
                    <StreakCard
                        streakCount={loading ? undefined : userAnalytics?.currentStreak}
                        largestStreak={loading ? undefined : userAnalytics?.largestStreak}
                    />
                </div>

                <div style={{ animationDelay: "100ms" }} className="animate-habitly-enter sm:col-span-2 lg:col-span-1 min-w-0">
                    <WeeklyProgressCard
                        weeklyScore={loading ? undefined : userAnalytics?.weeklyScore}
                    />
                </div>
            </div>

            {/* Bottom Row: Stacked on mobile/tablet, 2/3 Chart + 1/3 Stacked Cards on desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                {/* Left Side: Spans 2 columns on desktop */}
                <div style={{ animationDelay: "140ms" }} className="animate-habitly-enter lg:col-span-2 min-w-0">
                    <MonthlyCompletionChart />
                </div>

                {/* Right Side: Spans 1 column, stacked vertically */}
                <div className="flex flex-col gap-4 sm:gap-5 lg:gap-6 min-w-0">
                    <div style={{ animationDelay: "180ms" }} className="animate-habitly-enter min-w-0">
                        <ConsistencyHeatmap
                            completeAmount={loading ? undefined : userAnalytics?.completeAmount}
                        />
                    </div>

                    <div style={{ animationDelay: "220ms" }} className="animate-habitly-enter min-w-0">
                        <HabitBrakedown
                            healthStreak={loading ? undefined : userAnalytics?.healthStreak}
                            codingStreak={loading ? undefined : userAnalytics?.codingStreak}
                            fitnessStreak={loading ? undefined : userAnalytics?.fitnessStreak}
                            mindfulnessStreak={loading ? undefined : userAnalytics?.mindfulnessStreak}
                            habits={habits}
                        />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

export default Analysis;