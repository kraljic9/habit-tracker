import { useMemo } from "react";
import type { Habit } from "../types";

export interface HabitStats {
    dailyProgress: number;
    totalCompletedToday: number;
    totalHabits: number;
    maxStreak: number;
}

export function useHabitStats(habits: Habit[]): HabitStats {
    return useMemo(() => {
        if (habits.length === 0) {
            return { dailyProgress: 0, totalCompletedToday: 0, totalHabits: 0, maxStreak: 0 };
        }

        let totalProgressSum = 0;
        let completedCount = 0;
        let maxStreakVal = 0;

        habits.forEach((habit) => {
            let habitPercent = 0;

            if (habit.metric.kind === "boolean") {
                habitPercent = habit.metric.completed ? 100 : 0;
            } else if (habit.metric.kind === "numeric") {
                const current = Number(habit.metric.current) || 0;
                const target = Number(habit.metric.target) || 0;
                habitPercent = target > 0 ? Math.max(0, Math.min((current / target) * 100, 100)) : 0;
            } else if (habit.metric.kind === "timer") {
                const targetSecs = (Number(habit.metric.targetMinutes) || 0) * 60;
                const elapsedSecs = Number(habit.metric.durationSeconds) || 0;
                habitPercent = targetSecs > 0 ? Math.max(0, Math.min((elapsedSecs / targetSecs) * 100, 100)) : 0;
            }

            if (habitPercent >= 100) {
                completedCount += 1;
            }

            if (habit.streak > maxStreakVal) {
                maxStreakVal = habit.streak;
            }

            totalProgressSum += habitPercent;
        });

        const rawAvg = totalProgressSum / habits.length;
        const dailyProgress = Number.isFinite(rawAvg) ? Math.round(rawAvg) : 0;

        return {
            dailyProgress,
            totalCompletedToday: completedCount,
            totalHabits: habits.length,
            maxStreak: maxStreakVal,
        };
    }, [habits]);
}   