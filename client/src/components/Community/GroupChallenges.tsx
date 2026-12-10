import axios from "axios";
import { useEffect, useState } from "react";
import type { User } from "../../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface ParticipantItem {
    id: number;
    initial: string;
    current_value: number;
    completed_at: string | null;
}

interface ChallengeItem {
    id: number;
    group_id: number;
    title: string;
    rule_type: string;
    start_date: string;
    end_date: string;
    target_value: number;
    current_value: number;
    completed_at: string | null;
    participants: ParticipantItem[];
}

interface GroupChallengesProps {
    currentUser: User | null;
    isLogedIn: boolean;
    communityVersion: number | null;
}

function formatRuleLabel(ruleType: string) {
    return ruleType
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function getChallengeStatus(challenge: ChallengeItem) {
    const now = Date.now();
    const start = new Date(challenge.start_date).getTime();
    const end = new Date(challenge.end_date).getTime();

    if (challenge.completed_at) {
        return {
            label: "Completed",
            badgeStyle: {
                backgroundColor: "color-mix(in srgb, var(--accent-primary) 16%, transparent)",
                borderColor: "color-mix(in srgb, var(--accent-primary) 40%, transparent)",
                color: "var(--accent-primary)",
            },
            useAccentBar: true,
            barClass: "",
        };
    }

    if (start > now) {
        return {
            label: "Upcoming",
            badgeStyle: undefined,
            badgeClass: "border-amber-500/35 bg-amber-500/15 text-amber-500 dark:text-amber-300",
            useAccentBar: false,
            barClass: "bg-amber-500",
        };
    }

    if (end < now) {
        return {
            label: "Ended",
            badgeStyle: {
                backgroundColor: "var(--bg-child)",
                borderColor: "var(--border-child)",
                color: "var(--text-secondary)",
            },
            useAccentBar: false,
            barClass: "bg-slate-500",
        };
    }

    return {
        label: "Active",
        badgeStyle: {
            backgroundColor: "color-mix(in srgb, var(--accent-primary) 16%, transparent)",
            borderColor: "color-mix(in srgb, var(--accent-primary) 40%, transparent)",
            color: "var(--accent-primary)",
        },
        useAccentBar: true,
        barClass: "",
    };
}

export default function GroupChallenges({
    currentUser,
    isLogedIn,
    communityVersion,
}: GroupChallengesProps) {
    const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!isLogedIn || !currentUser || !token) {
            setChallenges([]);
            setError(null);
            setLoading(false);
            return;
        }

        let isCancelled = false;

        async function fetchChallenges() {
            setLoading(true);
            setError(null);

            try {
                const response = await axios.get<{ challenges: ChallengeItem[] }>(
                    `${API_BASE_URL}/api/community/challenges`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!isCancelled) {
                    setChallenges(response.data.challenges ?? []);
                }
            } catch (err) {
                if (!isCancelled) {
                    console.error("Error occurred while fetching challenges list:", err);
                    setChallenges([]);
                    setError("Failed to load group challenges.");
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        }

        fetchChallenges();

        return () => {
            isCancelled = true;
        };
    }, [communityVersion, currentUser, isLogedIn]);

    const cardStyle = {
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border-card)",
        color: "var(--text-primary)",
    };

    const childCardStyle = {
        backgroundColor: "var(--bg-child)",
        borderColor: "var(--border-child)",
    };

    if (loading) {
        return (
            <div style={cardStyle} className="rounded-2xl border p-4 sm:p-5 lg:p-6 shadow-lg transition-colors">
                <h3 style={{ color: "var(--text-secondary)" }} className="text-xs sm:text-sm font-medium">
                    Active goals
                </h3>
                <p style={{ color: "var(--text-primary)" }} className="mt-1 text-base sm:text-lg font-semibold tracking-tight">
                    Group Challenges
                </p>
                <p style={{ color: "var(--text-secondary)" }} className="mt-3 text-sm">
                    Loading challenges...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={cardStyle} className="rounded-2xl border p-4 sm:p-5 lg:p-6 shadow-lg transition-colors">
                <h3 style={{ color: "var(--text-secondary)" }} className="text-xs sm:text-sm font-medium">
                    Active goals
                </h3>
                <p style={{ color: "var(--text-primary)" }} className="mt-1 text-base sm:text-lg font-semibold tracking-tight">
                    Group Challenges
                </p>
                <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs sm:text-sm text-rose-500 dark:text-rose-300">
                    {error}
                </p>
            </div>
        );
    }

    return (
        <div style={cardStyle} className="rounded-2xl border p-4 sm:p-5 lg:p-6 shadow-lg transition-colors">
            <div className="mb-3.5 sm:mb-4 flex items-start justify-between gap-2">
                <div>
                    <h3 style={{ color: "var(--text-secondary)" }} className="text-xs sm:text-sm font-medium">
                        Active goals
                    </h3>
                    <p style={{ color: "var(--text-primary)" }} className="mt-0.5 text-base sm:text-lg font-semibold tracking-tight">
                        Group Challenges
                    </p>
                </div>

                <span style={{ color: "var(--text-secondary)" }} className="text-xs font-medium tabular-nums shrink-0">
                    {challenges.length} {challenges.length === 1 ? "challenge" : "challenges"}
                </span>
            </div>

            {challenges.length === 0 ? (
                <div
                    style={{
                        backgroundColor: "var(--bg-child)",
                        borderColor: "var(--border-child)",
                        color: "var(--text-secondary)",
                    }}
                    className="rounded-xl border p-5 sm:p-6 text-center text-xs sm:text-sm"
                >
                    No active challenges yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:gap-3.5 md:grid-cols-2">
                    {challenges.map((challenge) => {
                        const status = getChallengeStatus(challenge);
                        const progressPercent =
                            challenge.target_value > 0
                                ? Math.min(
                                      100,
                                      Math.max(
                                          0,
                                          Math.round(
                                              (challenge.current_value / challenge.target_value) *
                                                  100
                                          )
                                      )
                                  )
                                : 0;

                        const startFormatted = new Date(
                            challenge.start_date
                        ).toLocaleDateString("en-CA");
                        const endFormatted = new Date(
                            challenge.end_date
                        ).toLocaleDateString("en-CA");

                        return (
                            <article
                                key={challenge.id}
                                style={childCardStyle}
                                className="flex flex-col justify-between rounded-xl border p-3.5 sm:p-4 transition-colors"
                            >
                                <div>
                                    {/* Title & Status Pill */}
                                    <div className="flex items-start justify-between gap-2">
                                        <h4 style={{ color: "var(--text-primary)" }} className="text-sm font-semibold min-w-0">
                                            {challenge.title}
                                        </h4>
                                        <span
                                            style={status.badgeStyle}
                                            className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${status.badgeClass ?? ""}`}
                                        >
                                            {status.label}
                                        </span>
                                    </div>

                                    {/* Rule & Date Window */}
                                    <div
                                        style={{ color: "var(--text-secondary)" }}
                                        className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                                    >
                                        <span style={{ color: "var(--accent-primary)" }} className="font-medium">
                                            {formatRuleLabel(challenge.rule_type)}
                                        </span>
                                        <span style={{ color: "var(--border-child)" }}>•</span>
                                        <span className="tabular-nums">
                                            {startFormatted} → {endFormatted}
                                        </span>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mt-3 sm:mt-3.5">
                                        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                                            <span style={{ color: "var(--text-secondary)" }}>Progress</span>
                                            <span style={{ color: "var(--text-primary)" }} className="font-semibold tabular-nums">
                                                {challenge.current_value} / {challenge.target_value}{" "}
                                                <span style={{ color: "var(--text-secondary)" }} className="font-normal">
                                                    ({progressPercent}%)
                                                </span>
                                            </span>
                                        </div>
                                        <div
                                            style={{ backgroundColor: "var(--bg-card)" }}
                                            className="h-2 w-full overflow-hidden rounded-full"
                                        >
                                            <div
                                                style={{
                                                    width: `${progressPercent}%`,
                                                    ...(status.useAccentBar
                                                        ? { backgroundColor: "var(--accent-primary)" }
                                                        : {}),
                                                }}
                                                className={`h-full rounded-full transition-all duration-300 ${status.barClass}`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Participants Bubble Stack (Max 3 + Overflow) */}
                                <div
                                    style={{ borderColor: "var(--border-child)" }}
                                    className="mt-3.5 sm:mt-4 flex items-center justify-between gap-2 border-t pt-3"
                                >
                                    <span style={{ color: "var(--text-secondary)" }} className="text-xs">
                                        Participants
                                    </span>

                                    {challenge.participants && challenge.participants.length > 0 ? (
                                        <div className="flex -space-x-2 shrink-0">
                                            {challenge.participants
                                                .slice(0, 3)
                                                .map((participant, index) => {
                                                    const bubbleTextColors = [
                                                        "text-sky-500 dark:text-sky-400",
                                                        "text-emerald-500 dark:text-emerald-400",
                                                        "text-amber-500 dark:text-amber-300",
                                                    ];
                                                    const textColorClass =
                                                        bubbleTextColors[index % bubbleTextColors.length];

                                                    return (
                                                        <div
                                                            key={participant.id}
                                                            title={`Progress: ${participant.current_value}${
                                                                participant.completed_at
                                                                    ? " (Completed)"
                                                                    : ""
                                                            }`}
                                                            style={{
                                                                backgroundColor: "var(--bg-card)",
                                                                borderColor: "var(--border-child)",
                                                            }}
                                                            className={`relative flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${textColorClass}`}
                                                        >
                                                            {participant.initial}
                                                            {participant.completed_at && (
                                                                <span
                                                                    style={{
                                                                        backgroundColor: "var(--accent-primary)",
                                                                        color: "var(--text-on-accent)",
                                                                        borderColor: "var(--bg-card)",
                                                                    }}
                                                                    className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border text-[9px] font-black"
                                                                    aria-label="Completed"
                                                                >
                                                                    ✓
                                                                </span>
                                                            )}
                                                        </div>
                                                    );
                                                })}

                                            {challenge.participants.length > 3 && (
                                                <div
                                                    title={`${challenge.participants.length - 3} more participants`}
                                                    style={{
                                                        backgroundColor: "var(--bg-card)",
                                                        borderColor: "var(--border-child)",
                                                        color: "var(--text-primary)",
                                                    }}
                                                    className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 text-xs font-semibold tabular-nums"
                                                >
                                                    +{challenge.participants.length - 3}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <span style={{ color: "var(--text-secondary)" }} className="text-xs">
                                            None yet
                                        </span>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}