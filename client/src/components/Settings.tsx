import { useEffect, useState } from "react"
import axios from "axios"
import { DashboardLayout } from "./DashboardLayout"
import { useCardButtonHooks } from "../hooks/useCardButtonHooks"
import type { User } from "../types"

type ThemeColor = "blue" | "purple" | "green"

const THEME_OPTIONS: { id: ThemeColor; label: string; bgClass: string }[] = [
    { id: "blue", label: "Blue", bgClass: "bg-blue-500" },
    { id: "purple", label: "Purple", bgClass: "bg-purple-500" },
    { id: "green", label: "Green", bgClass: "bg-emerald-500" },
]

function Settings() {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem("currentUser")
        return saved ? JSON.parse(saved) : null
    })

    const [isLogedIn, setIsLogedIn] = useState<boolean>(!!currentUser)

    const { handleAddHabit } = useCardButtonHooks(
        currentUser?.id ? currentUser.id : undefined
    )

    const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
        const saved = localStorage.getItem("themeMode")
        return saved ? saved === "dark" : true
    })

    const [themeColor, setThemeColor] = useState<ThemeColor>(() => {
        const saved = localStorage.getItem("themeColor") as ThemeColor | null
        return saved || "blue"
    })

    // Edit Profile Modal State
    const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false)
    const [editName, setEditName] = useState<string>("")
    const [editUsername, setEditUsername] = useState<string>("")
    const [editEmail, setEditEmail] = useState<string>("")
    const [isUpdatingProfile, setIsUpdatingProfile] = useState<boolean>(false)
    const [profileError, setProfileError] = useState<string | null>(null)

    // Delete Profile Modal State
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
    const [isDeleting, setIsDeleting] = useState<boolean>(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)

    // Change Password Modal State
    const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false)
    const [previousPassword, setPreviousPassword] = useState<string>("")
    const [newPassword, setNewPassword] = useState<string>("")
    const [isUpdatingPassword, setIsUpdatingPassword] = useState<boolean>(false)
    const [passwordError, setPasswordError] = useState<string | null>(null)

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem("currentUser", JSON.stringify(currentUser))
        } else {
            localStorage.removeItem("currentUser")
        }
    }, [currentUser])

    useEffect(() => {
        localStorage.setItem("themeMode", isDarkMode ? "dark" : "light")
        document.documentElement.classList.toggle("dark", isDarkMode)
    }, [isDarkMode])

    useEffect(() => {
        localStorage.setItem("themeColor", themeColor)
        document.documentElement.setAttribute("data-theme-color", themeColor)
    }, [themeColor])

    const getAuthHeaders = () => {
        const token =
            localStorage.getItem("token") ||
            (currentUser as (User & { token?: string }) | null)?.token

        return token ? { Authorization: `Bearer ${token}` } : undefined
    }

    const openEditProfileModal = () => {
        setEditName(currentUser?.name || "")
        setEditUsername(currentUser?.username || "")
        setEditEmail(currentUser?.email || "")
        setProfileError(null)
        setShowEditProfileModal(true)
    }

    const closeEditProfileModal = () => {
        setShowEditProfileModal(false)
        setProfileError(null)
    }

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsUpdatingProfile(true)
        setProfileError(null)

        try {
            const payload = {
                name: editName.trim(),
                username: editUsername.trim(),
                email: editEmail.trim(),
            }

            const response = await axios.patch(
                "http://localhost:5000/api/settings/profile",
                payload,
                {
                    headers: getAuthHeaders(),
                }
            )

            const updatedFromApi = response.data?.user ?? response.data
            setCurrentUser((prev) =>
                prev
                    ? {
                          ...prev,
                          ...(typeof updatedFromApi === "object" && updatedFromApi !== null
                              ? updatedFromApi
                              : {}),
                          name: updatedFromApi?.name ?? payload.name,
                          username: updatedFromApi?.username ?? payload.username,
                          email: updatedFromApi?.email ?? payload.email,
                      }
                    : prev
            )

            closeEditProfileModal()
        } catch (err: any) {
            console.error("Failed to update profile:", err)
            setProfileError(
                err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    "Failed to update profile. Please try again."
            )
        } finally {
            setIsUpdatingProfile(false)
        }
    }

    const handleDeleteProfile = async () => {
        setIsDeleting(true)
        setDeleteError(null)

        try {
            await axios.delete("http://localhost:5000/api/settings", {
                headers: getAuthHeaders(),
            })

            localStorage.removeItem("currentUser")
            localStorage.removeItem("token")
            setCurrentUser(null)
            setIsLogedIn(false)
            setShowDeleteModal(false)
        } catch (err: any) {
            console.error("Failed to delete profile:", err)
            setDeleteError(
                err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    "Failed to delete profile. Please try again."
            )
        } finally {
            setIsDeleting(false)
        }
    }

    const closePasswordModal = () => {
        setShowPasswordModal(false)
        setPreviousPassword("")
        setNewPassword("")
        setPasswordError(null)
    }

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsUpdatingPassword(true)
        setPasswordError(null)

        try {
            await axios.patch(
                "http://localhost:5000/api/settings/password",
                {
                    previousPassword,
                    newPassword,
                },
                {
                    headers: getAuthHeaders(),
                }
            )

            closePasswordModal()
        } catch (err: any) {
            console.error("Failed to change password:", err)
            setPasswordError(
                err?.response?.data?.error ||
                    err?.response?.data?.message ||
                    "Failed to update password. Please try again."
            )
        } finally {
            setIsUpdatingPassword(false)
        }
    }

    const displayName = currentUser?.name || currentUser?.username || "User"
    const displayEmail = currentUser?.email || "user@example.com"
    const initials = displayName.slice(0, 1).toUpperCase()

    return (
        <DashboardLayout
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            isLogedIn={isLogedIn}
            setIsLogedIn={setIsLogedIn}
            handleAddHabit={handleAddHabit}
            title="Settings"
        >
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Profile & Account Card */}
                <section className="w-full rounded-2xl bg-slate-900/80 border border-slate-700/60 p-6 shadow-lg flex flex-col justify-between gap-6">
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-5">
                            Profile & Account
                        </h2>

                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-slate-700 border-2 border-slate-600 flex items-center justify-center text-lg font-semibold text-white">
                                {initials}
                            </div>

                            <div className="min-w-0">
                                <p className="text-xl font-semibold text-white truncate">
                                    {displayName}
                                </p>
                                <p className="text-sm text-slate-400 truncate">
                                    {displayEmail}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={openEditProfileModal}
                                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-700 transition cursor-pointer"
                            >
                                Edit Profile
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setPasswordError(null)
                                    setShowPasswordModal(true)
                                }}
                                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-700 transition cursor-pointer"
                            >
                                Change Password
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setDeleteError(null)
                                setShowDeleteModal(true)
                            }}
                            className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-sm font-medium border border-red-500/30 transition cursor-pointer"
                        >
                            Delete Profile
                        </button>
                    </div>
                </section>

                {/* Appearance Card */}
                <section className="w-full rounded-2xl bg-slate-900/80 border border-slate-700/60 p-6 shadow-lg flex flex-col justify-between gap-6">
                    <h2 className="text-lg font-semibold text-white">
                        Appearance
                    </h2>

                    <div className="space-y-6 my-auto">
                        {/* Dark / Light Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-100">
                                    {isDarkMode ? "Dark Mode" : "Light Mode"}
                                </p>
                                <p className="text-xs text-slate-400">
                                    Switch between dark and light interface
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={isDarkMode}
                                onClick={() => setIsDarkMode((prev) => !prev)}
                                className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                    isDarkMode ? "bg-blue-500" : "bg-slate-600"
                                }`}
                            >
                                <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                        isDarkMode ? "translate-x-7" : "translate-x-1"
                                    }`}
                                />
                            </button>
                        </div>

                        {/* Theme Color Swatches */}
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-100">
                                    Theme Color
                                </p>
                                <p className="text-xs text-slate-400">
                                    Accent color across the app
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                {THEME_OPTIONS.map((option) => {
                                    const isSelected = themeColor === option.id
                                    return (
                                        <button
                                            key={option.id}
                                            type="button"
                                            aria-label={`Select ${option.label} theme`}
                                            onClick={() => setThemeColor(option.id)}
                                            className={`w-10 h-10 rounded-xl ${option.bgClass} transition transform cursor-pointer ${
                                                isSelected
                                                    ? "ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-105"
                                                    : "opacity-80 hover:opacity-100"
                                            }`}
                                        />
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Edit Profile Modal */}
            {showEditProfileModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
                    <form
                        onSubmit={handleUpdateProfile}
                        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5"
                    >
                        <h3 className="text-lg font-semibold text-white">
                            Edit Profile
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="edit-profile-name"
                                    className="block text-sm font-medium text-slate-300 mb-1.5"
                                >
                                    Name
                                </label>
                                <input
                                    id="edit-profile-name"
                                    type="text"
                                    required
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-profile-username"
                                    className="block text-sm font-medium text-slate-300 mb-1.5"
                                >
                                    Username
                                </label>
                                <input
                                    id="edit-profile-username"
                                    type="text"
                                    required
                                    value={editUsername}
                                    onChange={(e) => setEditUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-profile-email"
                                    className="block text-sm font-medium text-slate-300 mb-1.5"
                                >
                                    Email
                                </label>
                                <input
                                    id="edit-profile-email"
                                    type="email"
                                    required
                                    value={editEmail}
                                    onChange={(e) => setEditEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {profileError && (
                            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
                                {profileError}
                            </p>
                        )}

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={isUpdatingProfile}
                                onClick={closeEditProfileModal}
                                className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition cursor-pointer disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isUpdatingProfile}
                                className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition cursor-pointer disabled:opacity-50"
                            >
                                {isUpdatingProfile ? "Saving..." : "Confirm"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
                    <form
                        onSubmit={handleChangePassword}
                        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5"
                    >
                        <h3 className="text-lg font-semibold text-white">
                            Change Password
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="previous-password"
                                    className="block text-sm font-medium text-slate-300 mb-1.5"
                                >
                                    Previous Password
                                </label>
                                <input
                                    id="previous-password"
                                    type="password"
                                    required
                                    value={previousPassword}
                                    onChange={(e) => setPreviousPassword(e.target.value)}
                                    placeholder="Enter previous password"
                                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new-password"
                                    className="block text-sm font-medium text-slate-300 mb-1.5"
                                >
                                    New Password
                                </label>
                                <input
                                    id="new-password"
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {passwordError && (
                            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
                                {passwordError}
                            </p>
                        )}

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={isUpdatingPassword}
                                onClick={closePasswordModal}
                                className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition cursor-pointer disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isUpdatingPassword}
                                className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition cursor-pointer disabled:opacity-50"
                            >
                                {isUpdatingPassword ? "Saving..." : "Confirm"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Delete Profile Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5">
                        <div className="space-y-2">
                            <h3 className="text-lg font-semibold text-white">
                                Delete Profile
                            </h3>
                            <p className="text-sm text-slate-300">
                                Are you sure you want to delete your profile? This action cannot be undone and will remove your account and associated data.
                            </p>
                        </div>

                        {deleteError && (
                            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
                                {deleteError}
                            </p>
                        )}

                        <div className="flex items-center justify-end gap-3">
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setShowDeleteModal(false)}
                                className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition cursor-pointer disabled:opacity-50"
                            >
                                No, Cancel
                            </button>

                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={handleDeleteProfile}
                                className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition cursor-pointer disabled:opacity-50"
                            >
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    )
}

export default Settings