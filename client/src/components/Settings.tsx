import { useEffect, useState } from "react"
import axios from "axios"
import { DashboardLayout } from "./DashboardLayout"
import { useCardButtonHooks } from "../hooks/useCardButtonHooks"
import type { User } from "../types"
import { useTheme, type ThemePreset } from "../hooks/useTheme"

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

const THEME_OPTIONS: { id: ThemePreset; label: string; swatchColor: string }[] = [
    { id: "default", label: "Default", swatchColor: "#3b82f6" },
    { id: "midnight-emerald", label: "Midnight Emerald", swatchColor: "#10b981" },
    { id: "cyberpunk", label: "Cyberpunk", swatchColor: "#a855f7" },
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

    const { theme, setTheme, isDarkMode, setIsDarkMode } = useTheme()

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem("currentUser", JSON.stringify(currentUser))
        } else {
            localStorage.removeItem("currentUser")
        }
    }, [currentUser])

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
                `${API_BASE_URL}/api/settings/profile`,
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
            await axios.delete(`${API_BASE_URL}/api/settings`, {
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
                `${API_BASE_URL}/api/settings/password`,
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
                <section
                    style={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-card)",
                        animationDelay: "0ms",
                    }}
                    className="animate-habitly-enter w-full rounded-2xl border p-6 shadow-lg flex flex-col justify-between gap-6 transition-colors"
                >
                    <div>
                        <h2
                            style={{ color: "var(--text-primary)" }}
                            className="text-lg font-semibold mb-5"
                        >
                            Profile & Account
                        </h2>

                        <div className="flex items-center gap-4">
                            <div
                                style={{
                                    backgroundColor: "var(--accent-primary)",
                                    color: "var(--text-on-accent)",
                                }}
                                className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-semibold shadow-sm"
                            >
                                {initials}
                            </div>

                            <div className="min-w-0">
                                <p
                                    style={{ color: "var(--text-primary)" }}
                                    className="text-xl font-semibold truncate"
                                >
                                    {displayName}
                                </p>
                                <p
                                    style={{ color: "var(--text-secondary)" }}
                                    className="text-sm truncate"
                                >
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
                                style={{
                                    backgroundColor: "var(--btn-secondary-bg)",
                                    borderColor: "var(--btn-secondary-border)",
                                    color: "var(--text-primary)",
                                }}
                                className="w-full py-2.5 px-4 rounded-xl hover:opacity-90 text-sm font-medium border transition cursor-pointer"
                            >
                                Edit Profile
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setPasswordError(null)
                                    setShowPasswordModal(true)
                                }}
                                style={{
                                    backgroundColor: "var(--btn-secondary-bg)",
                                    borderColor: "var(--btn-secondary-border)",
                                    color: "var(--text-primary)",
                                }}
                                className="w-full py-2.5 px-4 rounded-xl hover:opacity-90 text-sm font-medium border transition cursor-pointer"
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
                            className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 text-sm font-medium border border-red-500/30 transition cursor-pointer"
                        >
                            Delete Profile
                        </button>
                    </div>
                </section>

                {/* Appearance Card */}
                <section
                    style={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-card)",
                        animationDelay: "60ms",
                    }}
                    className="animate-habitly-enter w-full rounded-2xl border p-6 shadow-lg flex flex-col justify-between gap-6 transition-colors"
                >
                    <h2
                        style={{ color: "var(--text-primary)" }}
                        className="text-lg font-semibold"
                    >
                        Appearance
                    </h2>

                    <div className="space-y-6 my-auto">
                        {/* Dark / Light Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p
                                    style={{ color: "var(--text-primary)" }}
                                    className="text-sm font-medium"
                                >
                                    {isDarkMode ? "Dark Mode" : "Light Mode"}
                                </p>
                                <p
                                    style={{ color: "var(--text-secondary)" }}
                                    className="text-xs"
                                >
                                    Switch between dark and light interface
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={isDarkMode}
                                onClick={() => setIsDarkMode(!isDarkMode)}
                                style={{
                                    backgroundColor: isDarkMode
                                        ? "var(--accent-primary)"
                                        : "var(--btn-secondary-border)",
                                }}
                                className="relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                            >
                                <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                        isDarkMode ? "translate-x-7" : "translate-x-1"
                                    }`}
                                />
                            </button>
                        </div>

                        {/* Theme Swatches */}
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p
                                    style={{ color: "var(--text-primary)" }}
                                    className="text-sm font-medium"
                                >
                                    Theme
                                </p>
                                <p
                                    style={{ color: "var(--text-secondary)" }}
                                    className="text-xs"
                                >
                                    Select color theme across the app
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                {THEME_OPTIONS.map((option) => {
                                    const isSelected = theme === option.id
                                    return (
                                        <button
                                            key={option.id}
                                            type="button"
                                            title={option.label}
                                            aria-label={`Select ${option.label} theme`}
                                            onClick={() => setTheme(option.id)}
                                            style={{
                                                backgroundColor: option.swatchColor,
                                                boxShadow: isSelected
                                                    ? "0 0 0 2px var(--bg-card), 0 0 0 4px var(--text-primary)"
                                                    : undefined,
                                            }}
                                            className={`w-10 h-10 rounded-xl transition transform cursor-pointer ${
                                                isSelected
                                                    ? "scale-105"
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
                        style={{
                            backgroundColor: "var(--bg-card)",
                            borderColor: "var(--border-card)",
                        }}
                        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-5"
                    >
                        <h3
                            style={{ color: "var(--text-primary)" }}
                            className="text-lg font-semibold"
                        >
                            Edit Profile
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="edit-profile-name"
                                    style={{ color: "var(--text-secondary)" }}
                                    className="block text-sm font-medium mb-1.5"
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
                                    style={{
                                        backgroundColor: "var(--bg-child)",
                                        borderColor: "var(--border-child)",
                                        color: "var(--text-primary)",
                                    }}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-profile-username"
                                    style={{ color: "var(--text-secondary)" }}
                                    className="block text-sm font-medium mb-1.5"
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
                                    style={{
                                        backgroundColor: "var(--bg-child)",
                                        borderColor: "var(--border-child)",
                                        color: "var(--text-primary)",
                                    }}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-profile-email"
                                    style={{ color: "var(--text-secondary)" }}
                                    className="block text-sm font-medium mb-1.5"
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
                                    style={{
                                        backgroundColor: "var(--bg-child)",
                                        borderColor: "var(--border-child)",
                                        color: "var(--text-primary)",
                                    }}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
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
                                style={{
                                    backgroundColor: "var(--btn-secondary-bg)",
                                    borderColor: "var(--btn-secondary-border)",
                                    color: "var(--text-primary)",
                                }}
                                className="py-2 px-4 rounded-xl hover:opacity-90 text-sm font-medium border transition cursor-pointer disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isUpdatingProfile}
                                style={{
                                    backgroundColor: "var(--accent-primary)",
                                    color: "var(--text-on-accent)",
                                }}
                                className="py-2 px-4 rounded-xl hover:opacity-90 text-sm font-medium transition cursor-pointer disabled:opacity-50"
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
                        style={{
                            backgroundColor: "var(--bg-card)",
                            borderColor: "var(--border-card)",
                        }}
                        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-5"
                    >
                        <h3
                            style={{ color: "var(--text-primary)" }}
                            className="text-lg font-semibold"
                        >
                            Change Password
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="previous-password"
                                    style={{ color: "var(--text-secondary)" }}
                                    className="block text-sm font-medium mb-1.5"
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
                                    style={{
                                        backgroundColor: "var(--bg-child)",
                                        borderColor: "var(--border-child)",
                                        color: "var(--text-primary)",
                                    }}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new-password"
                                    style={{ color: "var(--text-secondary)" }}
                                    className="block text-sm font-medium mb-1.5"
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
                                    style={{
                                        backgroundColor: "var(--bg-child)",
                                        borderColor: "var(--border-child)",
                                        color: "var(--text-primary)",
                                    }}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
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
                                style={{
                                    backgroundColor: "var(--btn-secondary-bg)",
                                    borderColor: "var(--btn-secondary-border)",
                                    color: "var(--text-primary)",
                                }}
                                className="py-2 px-4 rounded-xl hover:opacity-90 text-sm font-medium border transition cursor-pointer disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isUpdatingPassword}
                                style={{
                                    backgroundColor: "var(--accent-primary)",
                                    color: "var(--text-on-accent)",
                                }}
                                className="py-2 px-4 rounded-xl hover:opacity-90 text-sm font-medium transition cursor-pointer disabled:opacity-50"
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
                    <div
                        style={{
                            backgroundColor: "var(--bg-card)",
                            borderColor: "var(--border-card)",
                        }}
                        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-5"
                    >
                        <div className="space-y-2">
                            <h3
                                style={{ color: "var(--text-primary)" }}
                                className="text-lg font-semibold"
                            >
                                Delete Profile
                            </h3>
                            <p
                                style={{ color: "var(--text-secondary)" }}
                                className="text-sm"
                            >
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
                                style={{
                                    backgroundColor: "var(--btn-secondary-bg)",
                                    borderColor: "var(--btn-secondary-border)",
                                    color: "var(--text-primary)",
                                }}
                                className="py-2 px-4 rounded-xl hover:opacity-90 text-sm font-medium border transition cursor-pointer disabled:opacity-50"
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