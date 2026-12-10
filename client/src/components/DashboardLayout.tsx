import { useState, useEffect, useCallback } from "react";
import HabitForm from "./HabitForm";
import AccountForm from "./AccountForm";
import AdminChallengeForm from "./AdminChallengesForm";
import type { User, LoginPayload } from "../types";
import axios from "axios";

let isHandlingAuthError = false;
let logoutCallback: (() => void) | null = null;

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || "";
    const isAuthRoute =
      url.includes("/api/login") || url.includes("/api/register");

    if (status === 401 && !isAuthRoute && !isHandlingAuthError) {
      isHandlingAuthError = true;
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
      logoutCallback?.();

      setTimeout(() => {
        isHandlingAuthError = false;
      }, 1000);
    }

    return Promise.reject(error);
  }
);

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const DATE_OPTIONS = {
  weekday: "long",
  month: "short",
  day: "numeric",
  year: "numeric",
} as const;

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  isLogedIn: boolean;
  setIsLogedIn: React.Dispatch<React.SetStateAction<boolean>>;
  handleAddHabit: (habit: any) => void;
  title: string;
  communityVersion?: number | null;
  setCommunityVersion?: React.Dispatch<React.SetStateAction<number | null>>;
}

export function DashboardLayout({
  children,
  currentUser,
  setCurrentUser,
  isLogedIn,
  setIsLogedIn,
  handleAddHabit,
  title,
  setCommunityVersion
}: DashboardLayoutProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAccountModelOpen, setIsAccountModelOpen] = useState(false);
  const [toggleAdminForm, setToggleAdminForm] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [formattedDate, setFormattedDate] = useState(() =>
    new Date(Date.now()).toLocaleDateString("en-US", DATE_OPTIONS)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const today = new Date(Date.now()).toLocaleDateString("en-US", DATE_OPTIONS);
      setFormattedDate((prevDate) => (prevDate !== today ? today : prevDate));
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const triggerSessionExpired = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setIsDropdownOpen(false);
    setIsLogedIn(false);
    setCurrentUser(null);
    setIsAccountModelOpen(true);
  }, [setCurrentUser, setIsLogedIn]);

  useEffect(() => {
    logoutCallback = triggerSessionExpired;
    return () => {
      logoutCallback = null;
    };
  }, [triggerSessionExpired]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue && isLogedIn) {
        triggerSessionExpired();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [isLogedIn, triggerSessionExpired]);

  const handleAddUser = async (
  newUser: Omit<User, "id" | "createdAt" | "totalStreak"> & { password: string }
): Promise<boolean> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/register/user`,
      newUser
    );
    const { token, user } = response.data;
    if (token) {
      localStorage.setItem("token", token);
    }
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
    setIsLogedIn(true);
    setIsAccountModelOpen(false);
    return true;
  } catch (err: any) {
    console.error("Registration failed", err);
    alert(err?.response?.data?.error || "Registration failed");
    return false;
  }
};

const handleLoginUser = async (payload: LoginPayload): Promise<boolean> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/login/user`,
      payload
    );
    const { token, user } = response.data;
    if (token) {
      localStorage.setItem("token", token);
    }
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
    setIsLogedIn(true);
    setIsAccountModelOpen(false);
    return true;
  } catch (err) {
    alert("Invalid username or password");
    return false;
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
          onSuccess={() => setCommunityVersion?.((prev) => (prev ?? 0) + 1)}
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
                {isLogedIn
                  ? `${currentUser?.username}'s dashboard`
                  : "Guest please login"}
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
                      localStorage.removeItem("token");
                      localStorage.removeItem("currentUser");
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