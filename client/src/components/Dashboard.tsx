import { useEffect, useState } from "react";
import { useHabitStats } from "../hooks/useHabitStats";
import ProgressHeader from "./ProgressHeader";
import { HabitList } from "./HabitList";
import { useCardButtonHooks } from "../hooks/useCardButtonHooks";
import type { User } from "../types";
import { DashboardLayout } from "./DashboardLayout";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Dashboard() {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [isLogedIn, setIsLogedIn] = useState<boolean>(() => !!currentUser);
    const [currentStreak, setCurrentStreak] = useState<number>(0);

    const {
        habits,
        handleAddHabit,
        handleDecrement,
        handleIncrement,
        toggleTimer,
        toggleCompleted,
        handleDelete,
    } = useCardButtonHooks(currentUser?.id ? currentUser.id : undefined);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!currentUser || !token) {
            setCurrentStreak(0);
            return;
        }

        fetch(`${API_BASE_URL}/api/analytics`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data && typeof data.currentStreak === 'number') {
                    setCurrentStreak(data.currentStreak);
                }
            })
            .catch((err) => console.error('Failed to fetch streak:', err));
    }, [currentUser, habits]);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    const userHabits = habits;
    const stats = useHabitStats(userHabits);

    return (
        <DashboardLayout
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            isLogedIn={isLogedIn}
            setIsLogedIn={setIsLogedIn}
            handleAddHabit={handleAddHabit}
            title="My daily habits"
        >
            <div
                style={{ animationDelay: "0ms" }}
                className="animate-habitly-enter grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6"
            >
                <ProgressHeader stats={stats} currentStreak={currentStreak} />
            </div>

            <div
                style={{ animationDelay: "80ms" }}
                className="animate-habitly-enter flex flex-col gap-3 sm:gap-4 mt-5 sm:mt-6"
            >
                <p
                    style={{ color: "var(--text-secondary)" }}
                    className="text-xs font-semibold uppercase tracking-wider"
                >
                    My habits
                </p>

                {currentUser ? (
                    <HabitList
                        habits={userHabits}
                        toggleCompleted={toggleCompleted}
                        handleIncrement={handleIncrement}
                        handleDecrement={handleDecrement}
                        toggleTimer={toggleTimer}
                        handleDelete={handleDelete}
                    />
                ) : null}
            </div>
        </DashboardLayout>
    );
}

export default Dashboard;