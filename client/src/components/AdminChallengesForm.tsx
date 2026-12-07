import axios from "axios";
import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface GroupOption {
    id: number;
    name: string;
    slug?: string;
}

interface AdminChallengeFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

const EXPECTED_PASSCODE = (import.meta as any).env?.VITE_ADMIN_PASSWORD

export default function AdminChallengeForm({
    isOpen,
    onClose,
    onSuccess,
}: AdminChallengeFormProps) {
    const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
    const [passcodeInput, setPasscodeInput] = useState("");
    const [authError, setAuthError] = useState<string | null>(null);

    const [groups, setGroups] = useState<GroupOption[]>([]);
    const [groupId, setGroupId] = useState("");
    const [title, setTitle] = useState("");
    const [ruleType, setRuleType] = useState<"active_days" | "streak" | "group_total">("active_days");
    const [targetValue, setTargetValue] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen || !isAdminUnlocked) return;

        async function fetchGroups() {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`${API_BASE_URL}/api/community`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const list: GroupOption[] = res.data?.groups ?? res.data ?? [];
                setGroups(list);
                if (list.length > 0 && !groupId) {
                    setGroupId(String(list[0].id));
                }
            } catch (err) {
                console.error("Failed to load groups:", err);
            }
        }

        fetchGroups();
    }, [isOpen, isAdminUnlocked]);

    if (!isOpen) return null;

    const handleClose = () => {
        setPasscodeInput("");
        setAuthError(null);
        setError(null);
        setIsAdminUnlocked(false);
        onClose();
    };

    const handlePasscodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (passcodeInput === EXPECTED_PASSCODE) {
            setAuthError(null);
            setPasscodeInput("");
            setIsAdminUnlocked(true);
        } else {
            setAuthError("Invalid admin passcode.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!groupId || !title.trim() || !targetValue || !startDate || !endDate) {
            setError("Please fill in all fields.");
            return;
        }

        if (new Date(endDate) < new Date(startDate)) {
            setError("End date must be after start date.");
            return;
        }

        try {
            setSubmitting(true);
            const token = localStorage.getItem("token");

            await axios.post(
                `${API_BASE_URL}/api/community/challenges`,
                {
                    group_id: Number(groupId),
                    title: title.trim(),
                    rule_type: ruleType,
                    target_value: Number(targetValue),
                    start_date: startDate,
                    end_date: endDate,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setTitle("");
            setTargetValue("");
            setStartDate("");
            setEndDate("");
            onSuccess?.();
            handleClose();
        } catch (err: any) {
            console.error("Error creating challenge:", err);
            setError(err.response?.data?.message || "Failed to create group challenge.");
        } finally {
            setSubmitting(false);
        }
    };

    const inputStyle = {
        backgroundColor: "var(--bg-child)",
        borderColor: "var(--border-child)",
        color: "var(--text-primary)",
    };

    const secondaryButtonStyle = {
        backgroundColor: "var(--btn-secondary-bg)",
        borderColor: "var(--btn-secondary-border)",
        color: "var(--text-primary)",
    };

    const primaryButtonStyle = {
        backgroundColor: "var(--accent-primary)",
        color: "var(--text-on-accent)",
    };

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 md:p-6 overflow-y-auto"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-card)",
                    color: "var(--text-primary)",
                }}
                className="w-full max-w-md sm:max-w-lg rounded-2xl border p-5 sm:p-6 md:p-7 shadow-2xl my-auto max-h-[90vh] overflow-y-auto transition-colors"
            >
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                        <span
                            style={{ color: "var(--accent-primary)" }}
                            className="text-xs font-semibold uppercase tracking-wider"
                        >
                            Admin Panel
                        </span>
                        <h3
                            style={{ color: "var(--text-primary)" }}
                            className="mt-0.5 text-xl sm:text-2xl font-bold"
                        >
                            {isAdminUnlocked ? "New Group Challenge" : "Admin Access"}
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close modal"
                        style={secondaryButtonStyle}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border hover:opacity-85 transition-opacity cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {!isAdminUnlocked ? (
                    <form onSubmit={handlePasscodeSubmit} className="flex flex-col gap-4">
                        <div>
                            <label
                                style={{ color: "var(--text-secondary)" }}
                                className="mb-1.5 block text-xs font-medium"
                            >
                                Enter Admin Passcode
                            </label>
                            <input
                                type="password"
                                autoFocus
                                placeholder="Enter passcode"
                                value={passcodeInput}
                                onChange={(e) => setPasscodeInput(e.target.value)}
                                style={inputStyle}
                                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                            />
                        </div>

                        {authError && (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500 dark:text-rose-300">
                                {authError}
                            </div>
                        )}

                        <div className="mt-1 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                style={secondaryButtonStyle}
                                className="w-full sm:w-auto rounded-xl border px-4 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                style={primaryButtonStyle}
                                className="w-full sm:w-auto rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm hover:opacity-90 transition-all active:scale-98 cursor-pointer"
                            >
                                Unlock
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        {error && (
                            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500 dark:text-rose-300">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 sm:gap-4">
                            {/* Community Group */}
                            <div>
                                <label
                                    style={{ color: "var(--text-secondary)" }}
                                    className="mb-1.5 block text-xs font-medium"
                                >
                                    Community Group
                                </label>
                                {groups.length > 0 ? (
                                    <select
                                        value={groupId}
                                        onChange={(e) => setGroupId(e.target.value)}
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                                    >
                                        {groups.map((group) => (
                                            <option key={group.id} value={group.id}>
                                                {group.name} (#{group.id})
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="number"
                                        min={1}
                                        placeholder="Group ID (e.g. 1)"
                                        value={groupId}
                                        onChange={(e) => setGroupId(e.target.value)}
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                                    />
                                )}
                            </div>

                            {/* Challenge Title */}
                            <div>
                                <label
                                    style={{ color: "var(--text-secondary)" }}
                                    className="mb-1.5 block text-xs font-medium"
                                >
                                    Challenge Title
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 30-Day Morning Streak"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    style={inputStyle}
                                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                                />
                            </div>

                            {/* Rule Type & Target Value */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label
                                        style={{ color: "var(--text-secondary)" }}
                                        className="mb-1.5 block text-xs font-medium"
                                    >
                                        Rule Type
                                    </label>
                                    <select
                                        value={ruleType}
                                        onChange={(e) =>
                                            setRuleType(
                                                e.target.value as
                                                    | "active_days"
                                                    | "streak"
                                                    | "group_total"
                                            )
                                        }
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none transition-colors"
                                    >
                                        <option value="active_days">Active Days</option>
                                        <option value="streak">Streak</option>
                                        <option value="group_total">Group Total</option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        style={{ color: "var(--text-secondary)" }}
                                        className="mb-1.5 block text-xs font-medium"
                                    >
                                        Target Value
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        placeholder="e.g. 14"
                                        value={targetValue}
                                        onChange={(e) => setTargetValue(e.target.value)}
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Start & End Dates */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label
                                        style={{ color: "var(--text-secondary)" }}
                                        className="mb-1.5 block text-xs font-medium"
                                    >
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none transition-colors"
                                    />
                                </div>

                                <div>
                                    <label
                                        style={{ color: "var(--text-secondary)" }}
                                        className="mb-1.5 block text-xs font-medium"
                                    >
                                        End Date
                                    </label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        style={inputStyle}
                                        className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    style={secondaryButtonStyle}
                                    className="w-full sm:w-auto rounded-xl border px-4 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    style={primaryButtonStyle}
                                    className="w-full sm:w-auto rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm hover:opacity-90 disabled:opacity-50 transition-all active:scale-98 cursor-pointer"
                                >
                                    {submitting ? "Creating..." : "Create Challenge"}
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}