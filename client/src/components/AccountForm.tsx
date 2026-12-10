import { useState } from "react";
import type { LoginPayload } from "../types";

export interface RegisterPayload {
    name: string;
    username: string;
    email: string;
    password: string;
}

interface AccountProps {
    isOpen: boolean;
    onClose: () => void;
    onAddUser: (newUser: RegisterPayload) => Promise<boolean> | boolean;
    onLogInUser: (credentials: LoginPayload) => Promise<boolean> | boolean;
}

export default function AccountForm({ isOpen, onClose, onAddUser, onLogInUser }: AccountProps) {
    const [name, setName] = useState<string>("");
    const [userName, setUserName] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [isLoggingIn, setIsLoggingIn] = useState<boolean>(true);

    const resetForm = () => {
        setName("");
        setUserName("");
        setPassword("");
        setConfirmPassword("");
        setEmail("");
        setErrorMessage(null);
    };

    const handleClose = () => {
        if (isSubmitting) return;
        resetForm();
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!isLoggingIn && password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            if (!isLoggingIn) {
                const ok = await onAddUser({
                    name,
                    username: userName,
                    email,
                    password,
                });

                if (ok !== false) {
                    resetForm();
                    onClose();
                } else {
                    setErrorMessage("Registration failed. Check your details and try again.");
                }
            } else {
                const ok = await onLogInUser({
                    username: userName,
                    password,
                });

                if (ok !== false) {
                    resetForm();
                    onClose();
                } else {
                    setErrorMessage("Invalid username or password.");
                }
            }
        } catch (err: any) {
            setErrorMessage(err?.response?.data?.error || "Something went wrong.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 md:p-6 overflow-y-auto">
            <div
                style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-card)",
                    color: "var(--text-primary)",
                }}
                className="border p-5 sm:p-6 md:p-7 rounded-2xl w-full max-w-md sm:max-w-lg shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto transition-colors"
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={handleClose}
                    disabled={isSubmitting}
                    aria-label="Close modal"
                    style={{ color: "var(--text-secondary)" }}
                    className="absolute top-4 right-4 sm:top-5 sm:right-5 hover:opacity-80 p-1 rounded-lg transition-opacity cursor-pointer disabled:opacity-50"
                >
                    ✕
                </button>

                <h3
                    style={{ color: "var(--text-primary)" }}
                    className="text-xl sm:text-2xl font-bold mb-5 sm:mb-6 pr-8"
                >
                    {isLoggingIn ? "Login" : "Register"}
                </h3>

                {errorMessage && (
                    <div
                        role="alert"
                        className="mb-4 rounded-xl border border-red-500/40 bg-red-500/15 px-3.5 py-2.5 text-xs sm:text-sm text-red-500 dark:text-red-300"
                    >
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 sm:gap-4">
                    {!isLoggingIn && (
                        <div className="flex flex-col gap-1.5">
                            <label
                                style={{ color: "var(--text-secondary)" }}
                                className="text-xs font-semibold"
                            >
                                Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                style={{
                                    backgroundColor: "var(--bg-child)",
                                    borderColor: "var(--border-child)",
                                    color: "var(--text-primary)",
                                }}
                                className="border rounded-xl px-3.5 py-2.5 sm:px-4 text-sm focus:outline-none transition-colors"
                            />
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <label
                            style={{ color: "var(--text-secondary)" }}
                            className="text-xs font-semibold"
                        >
                            Username
                        </label>
                        <input
                            type="text"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            required
                            style={{
                                backgroundColor: "var(--bg-child)",
                                borderColor: "var(--border-child)",
                                color: "var(--text-primary)",
                            }}
                            className="border rounded-xl px-3.5 py-2.5 sm:px-4 text-sm focus:outline-none transition-colors"
                        />
                    </div>

                    {!isLoggingIn && (
                        <div className="flex flex-col gap-1.5">
                            <label
                                style={{ color: "var(--text-secondary)" }}
                                className="text-xs font-semibold"
                            >
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{
                                    backgroundColor: "var(--bg-child)",
                                    borderColor: "var(--border-child)",
                                    color: "var(--text-primary)",
                                }}
                                className="border rounded-xl px-3.5 py-2.5 sm:px-4 text-sm focus:outline-none transition-colors"
                            />
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <label
                            style={{ color: "var(--text-secondary)" }}
                            className="text-xs font-semibold"
                        >
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{
                                backgroundColor: "var(--bg-child)",
                                borderColor: "var(--border-child)",
                                color: "var(--text-primary)",
                            }}
                            className="border rounded-xl px-3.5 py-2.5 sm:px-4 text-sm focus:outline-none transition-colors"
                        />
                    </div>

                    {!isLoggingIn && (
                        <div className="flex flex-col gap-1.5">
                            <label
                                style={{ color: "var(--text-secondary)" }}
                                className="text-xs font-semibold"
                            >
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                style={{
                                    backgroundColor: "var(--bg-child)",
                                    borderColor: "var(--border-child)",
                                    color: "var(--text-primary)",
                                }}
                                className="border rounded-xl px-3.5 py-2.5 sm:px-4 text-sm focus:outline-none transition-colors"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--text-on-accent)",
                        }}
                        className="mt-3 sm:mt-4 hover:opacity-90 font-semibold py-2.5 sm:py-3 rounded-xl transition-all active:scale-98 cursor-pointer text-sm sm:text-base shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isSubmitting
                            ? isLoggingIn
                                ? "Logging in..."
                                : "Registering..."
                            : isLoggingIn
                              ? "Login now"
                              : "Register now"}
                    </button>
                </form>

                <p
                    style={{ color: "var(--text-secondary)" }}
                    className="text-xs sm:text-sm mt-5 sm:mt-6 text-center"
                >
                    {isLoggingIn ? (
                        <>
                            Don&apos;t have an account?{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setErrorMessage(null);
                                    setIsLoggingIn(false);
                                }}
                                style={{ color: "var(--accent-primary)" }}
                                className="hover:underline cursor-pointer font-semibold"
                            >
                                Signup now
                            </button>
                        </>
                    ) : (
                        <>
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setErrorMessage(null);
                                    setIsLoggingIn(true);
                                }}
                                style={{ color: "var(--accent-primary)" }}
                                className="hover:underline cursor-pointer font-semibold"
                            >
                                Login now
                            </button>
                        </>
                    )}
                </p>
            </div>
        </div>
    );
}