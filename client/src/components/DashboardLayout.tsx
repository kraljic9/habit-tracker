import { useState, useEffect } from "react";
import HabitForm from "./HabitForm";
import AccountForm from "./AccountForm";
import AdminChallengeForm from "./AdminChallengesForm";
import type { User, LoginPayload } from "../types";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DATE_OPTIONS = {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
} as const;

interface DashboardLayoutProps {
    children: React.ReactNode;
    currentUser: User | null;
    setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
    isLogedIn: boolean;
    setIsLogedIn: React.Dispatch<React.SetStateAction<boolean>>;
    handleAddHabit: (habit: any) => void;
    title: string;
}

export function DashboardLayout({
    children,
    currentUser,
    setCurrentUser,
    isLogedIn,
    setIsLogedIn,
    handleAddHabit,
    title
}: DashboardLayoutProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAccountModelOpen, setIsAccountModelOpen] = useState(false);
    const [toggleAdminForm, setToggleAdminForm] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [formattedDate, setFormattedDate] = useState(() =>
        new Date(Date.now()).toLocaleDateString('en-US', DATE_OPTIONS)
    );

    useEffect(() => {
        const interval = setInterval(() => {
            const today = new Date(Date.now()).toLocaleDateString('en-US', DATE_OPTIONS);
            setFormattedDate((prevDate) => prevDate !== today ? today : prevDate);
        }, 6000);

        return () => clearInterval(interval);
    }, []);

    const handleAddUser = async (newUser: User) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/api/register/user`, newUser);
            const { token, user } = response.data;
            localStorage.setItem('token', token);
            setCurrentUser(user);
            setIsLogedIn(true);
        } catch (err) {
            console.error("Registration failed", err);
        }
    };

    const handleLoginUser = async (payload: LoginPayload) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/api/login/user`, payload);
            const { token, user } = response.data;
            localStorage.setItem('token', token);
            setCurrentUser(user);
            setIsLogedIn(true);
        } catch (err) {
            alert("Invalid username or password");
        }
    };

    return (
        <div
            style={{
                backgroundColor: "var(--bg-app)",
                color: "var(--text-primary)",
            }}
            className="flex-1 min-h-screen px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 transition-colors"
        >
            {/* Modals */}
            {isModalOpen && (
                <HabitForm
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onAddHabit={handleAddHabit}
                    user={currentUser}
                />
            )}

            {isAccountModelOpen && (
                <AccountForm
                    isOpen={isAccountModelOpen}
                    onClose={() => setIsAccountModelOpen(false)}
                    onAddUser={handleAddUser}
                    onLogInUser={handleLoginUser}
                />
            )}

            {toggleAdminForm && (
                <AdminChallengeForm
                    isOpen={toggleAdminForm}
                    onClose={() => setToggleAdminForm(false)}
                />
            )}

            {/* Navigation Bar */}
            <nav
                style={{ borderColor: "var(--border-card)" }}
                className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 sm:pb-6 sm:mb-6 lg:pb-8 lg:mb-8 border-b"
            >
                <p
                    style={{ color: "var(--text-secondary)" }}
                    className="text-xs sm:text-sm font-semibold uppercase tracking-wider"
                >
                    {title}
                </p>

                <div className="flex items-center gap-2 sm:gap-3">
                    {/* Admin Button */}
                    <button
                        type="button"
                        onClick={() => setToggleAdminForm((prev) => !prev)}
                        title="Admin: Create Group Challenge"
                        style={
                            toggleAdminForm
                                ? undefined
                                : {
                                      backgroundColor: "var(--bg-card)",
                                      borderColor: "var(--border-card)",
                                      color: "var(--accent-primary)",
                                  }
                        }
                        className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border text-xs sm:text-sm font-bold transition-all select-none cursor-pointer ${
                            toggleAdminForm
                                ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                                : "hover:opacity-90"
                        }`}
                    >
                        A
                    </button>

                    {/* User Dropdown */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                            style={{
                                backgroundColor: "var(--bg-card)",
                                borderColor: "var(--border-card)",
                                color: "var(--text-primary)",
                            }}
                            className="text-xs sm:text-sm font-medium border px-3 py-1.5 sm:px-4 sm:py-2 rounded-full cursor-pointer transition-all select-none flex items-center gap-1 max-w-[180px] sm:max-w-none truncate"
                        >
                            <span className="truncate">
                                {isLogedIn ? `${currentUser?.username}'s dashboard` : 'Guest please login'}
                            </span>
                            <span
                                style={{ color: "var(--text-secondary)" }}
                                className="text-xs shrink-0"
                            >
                                &#8964;
                            </span>
                        </button>

                        {isDropdownOpen && (
                            <div
                                style={{
                                    backgroundColor: "var(--bg-card)",
                                    borderColor: "var(--border-card)",
                                }}
                                className="absolute right-0 mt-2 w-48 border rounded-xl shadow-lg py-1.5 z-50"
                            >
                                {isLogedIn ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            setIsLogedIn(false);
                                            setCurrentUser(null);
                                            localStorage.removeItem('token');
                                            localStorage.removeItem('currentUser');
                                        }}
                                        style={{ color: "var(--text-primary)" }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-500 dark:text-red-400 hover:opacity-80 transition-colors cursor-pointer"
                                    >
                                        Logout
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            setIsAccountModelOpen((prev) => !prev);
                                        }}
                                        style={{ color: "var(--text-primary)" }}
                                        className="w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-colors cursor-pointer"
                                    >
                                        Login / Register
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Main Page Content */}
            <main className="flex flex-col gap-5 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div>
                        <h3
                            style={{ color: "var(--text-primary)" }}
                            className="text-2xl sm:text-3xl font-bold tracking-tight"
                        >
                            {title}
                        </h3>
                        <p
                            style={{ color: "var(--text-secondary)" }}
                            className="text-xs sm:text-sm mt-1"
                        >
                            {formattedDate}
                        </p>
                    </div>

                    <button
                        type="button"
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--text-on-accent)",
                        }}
                        className="w-full sm:w-auto self-start sm:self-auto hover:opacity-90 font-semibold px-4 py-2.5 sm:px-5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer text-sm sm:text-base"
                        onClick={() => setIsModalOpen(true)}
                    >
                        + Add New Habit
                    </button>
                </header>

                {/* Unique page content gets rendered here */}
                {children}
            </main>
        </div>
    );
}