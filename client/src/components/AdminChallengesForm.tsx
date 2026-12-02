import axios from "axios";
import { useEffect, useState } from "react";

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
                const res = await axios.get("http://localhost:5000/api/community", {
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
                "http://localhost:5000/api/community/challenges",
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

    return (
        <div
            onClick={handleClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl"
            >
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                            Admin Panel
                        </span>
                        <h3 className="mt-0.5 text-xl font-bold text-white">
                            {isAdminUnlocked ? "New Group Challenge" : "Admin Access"}
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {!isAdminUnlocked ? (
                    <form onSubmit={handlePasscodeSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                Enter Admin Passcode
                            </label>
                            <input
                                type="password"
                                autoFocus
                                placeholder="Enter passcode"
                                value={passcodeInput}
                                onChange={(e) => setPasscodeInput(e.target.value)}
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                            />
                        </div>

                        {authError && (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                                {authError}
                            </div>
                        )}

                        <div className="mt-1 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all active:scale-95"
                            >
                                Unlock
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        {error && (
                            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            {/* Community Group */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Community Group
                                </label>
                                {groups.length > 0 ? (
                                    <select
                                        value={groupId}
                                        onChange={(e) => setGroupId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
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
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                                    />
                                )}
                            </div>

                            {/* Challenge Title */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Challenge Title
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 30-Day Morning Streak"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                                />
                            </div>

                            {/* Rule Type & Target Value */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-400">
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
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                                    >
                                        <option value="active_days">Active Days</option>
                                        <option value="streak">Streak</option>
                                        <option value="group_total">Group Total</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                        Target Value
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        placeholder="e.g. 14"
                                        value={targetValue}
                                        onChange={(e) => setTargetValue(e.target.value)}
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Start & End Dates */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none [color-scheme:dark]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                        End Date
                                    </label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none [color-scheme:dark]"
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-2 flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 disabled:opacity-50 transition-all active:scale-95"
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