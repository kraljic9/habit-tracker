import axios from "axios";
import { useEffect, useState } from "react";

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

interface CommunityGroupsProps {
    communityVersion: number | null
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
            badgeClass: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
            barClass: "bg-emerald-400",
        };
    }

    if (start > now) {
        return {
            label: "Upcoming",
            badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-300",
            barClass: "bg-amber-400",
        };
    }

    if (end < now) {
        return {
            label: "Ended",
            badgeClass: "border-slate-700 bg-slate-950 text-slate-400",
            barClass: "bg-slate-500",
        };
    }

    return {
        label: "Active",
        badgeClass: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
        barClass: "bg-emerald-400",
    };
}

export default function GroupChallenges({ communityVersion } : CommunityGroupsProps) {
    const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    async function fetchChallenges() {
        try {
            setError(null);
            const token = localStorage.getItem("token");

            const response = await axios.get<{ challenges: ChallengeItem[] }>(
                "http://localhost:5000/api/community/challenges",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setChallenges(response.data.challenges ?? []);
        } catch (err) {
            console.error("Error occurred while fetching challenges list:", err);
            setError("Failed to load group challenges.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchChallenges();
    }, [communityVersion]);

    console.log(challenges)

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-md">
                <h3 className="text-sm font-medium text-slate-400">Active goals</h3>
                <p className="mt-1 text-lg font-semibold tracking-tight text-slate-100">
                    Group Challenges
                </p>
                <p className="mt-3 text-sm text-slate-400">Loading challenges...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-md">
                <h3 className="text-sm font-medium text-slate-400">Active goals</h3>
                <p className="mt-1 text-lg font-semibold tracking-tight text-slate-100">
                    Group Challenges
                </p>
                <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                    {error}
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-md">
            <div className="mb-4 flex items-start justify-between gap-2">
                <div>
                    <h3 className="text-sm font-medium text-slate-400">
                        Active goals
                    </h3>
                    <p className="mt-0.5 text-lg font-semibold tracking-tight text-slate-100">
                        Group Challenges
                    </p>
                </div>

                <span className="text-xs font-medium text-slate-400">
                    {challenges.length} {challenges.length === 1 ? "challenge" : "challenges"}
                </span>
            </div>

            {challenges.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
                    No active challenges yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
                                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-slate-700"
                            >
                                <div>
                                    {/* Title & Status Pill */}
                                    <div className="flex items-start justify-between gap-2">
                                        <h4 className="text-sm font-semibold text-slate-100">
                                            {challenge.title}
                                        </h4>
                                        <span
                                            className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${status.badgeClass}`}
                                        >
                                            {status.label}
                                        </span>
                                    </div>

                                    {/* Rule & Date Window */}
                                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                                        <span className="font-medium text-sky-400">
                                            {formatRuleLabel(challenge.rule_type)}
                                        </span>
                                        <span className="text-slate-600">•</span>
                                        <span>
                                            {startFormatted} → {endFormatted}
                                        </span>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mt-3.5">
                                        <div className="mb-1.5 flex items-center justify-between text-xs">
                                            <span className="text-slate-400">Progress</span>
                                            <span className="font-semibold text-slate-200">
                                                {challenge.current_value} / {challenge.target_value}{" "}
                                                <span className="font-normal text-slate-400">
                                                    ({progressPercent}%)
                                                </span>
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                                            <div
                                                className={`h-full rounded-full transition-all duration-300 ${status.barClass}`}
                                                style={{ width: `${progressPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Participants Bubble Stack (Max 3 + Overflow) */}
<div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
    <span className="text-xs text-slate-400">Participants</span>

    {challenge.participants && challenge.participants.length > 0 ? (
        <div className="flex -space-x-2">
            {challenge.participants
                .slice(0, 3)
                .map((participant, index) => {
                    const bubbleTextColors = [
                        "text-sky-400",
                        "text-emerald-400",
                        "text-amber-300",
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
                            className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-800 bg-slate-950 text-xs font-bold ${textColorClass}`}
                        >
                            {participant.initial}
                            {participant.completed_at && (
                                <span
                                    className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-slate-950 bg-emerald-400 text-[9px] font-black text-slate-950"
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
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-800 bg-slate-950 text-xs font-semibold text-slate-300"
                >
                    +{challenge.participants.length - 3}
                </div>
            )}
        </div>
    ) : (
        <span className="text-xs text-slate-500">None yet</span>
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