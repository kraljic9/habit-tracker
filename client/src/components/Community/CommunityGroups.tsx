import axios from "axios";
import { useEffect, useState } from "react";
import type { User } from "../../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface CommunityProps {
    currentUser: User | null;
    isLogedIn: boolean;
    setCommunityVersion: React.Dispatch<React.SetStateAction<number | null>>;
}

export default function CommunityGroups({
    currentUser,
    isLogedIn,
    setCommunityVersion,
}: CommunityProps) {
    const [groupData, setGroupData] = useState<any>(null);

    const onMembershipChange = () => {
        setCommunityVersion((prev) => (prev ?? 0) + 1);
    };

    const fetchGroupData = async (token: string) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/community`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setGroupData(response.data);
        } catch (err) {
            setGroupData(null);
            console.log(err, "Error: failed to fetch group data");
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!isLogedIn || !currentUser || !token) {
            setGroupData(null);
            return;
        }

        fetchGroupData(token);
    }, [currentUser, isLogedIn]);

    const categoryGroups: Record<string, { containerStyle: string }> = {
        health: { containerStyle: "bg-red-600 text-white" },
        coding: { containerStyle: "bg-blue-600 text-white" },
        fitness: { containerStyle: "bg-emerald-600 text-white" },
        mindfulness: { containerStyle: "bg-purple-600 text-white" },
    };

    const addMember = async (id: any) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            await axios.post(
                `${API_BASE_URL}/api/community/${id}`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            await fetchGroupData(token);
            onMembershipChange();
        } catch (err) {
            console.log(err, "Error accured while joining group");
        }
    };

    const removeMember = async (id: any) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            await axios.delete(`${API_BASE_URL}/api/community/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            await fetchGroupData(token);
            onMembershipChange();
        } catch (err) {
            console.log(err, "Error accured while leaving group");
        }
    };

    return (
        <div
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-card)",
                color: "var(--text-primary)",
            }}
            className="h-full flex flex-col border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg transition-colors"
        >
            <div className="mb-3.5 sm:mb-4">
                <h3
                    style={{ color: "var(--text-primary)" }}
                    className="text-base sm:text-lg font-semibold"
                >
                    Community groups
                </h3>
                <p
                    style={{ color: "var(--text-secondary)" }}
                    className="mt-1 text-xs"
                >
                    Join a community to participate in group challenges
                </p>
            </div>

            <div className="flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
                {groupData?.groups?.map((group: any) => {
                    const badgeStyle =
                        categoryGroups[group.slug]?.containerStyle ||
                        "bg-slate-700 text-white";

                    return (
                        <div
                            key={group.group_title}
                            className={`${badgeStyle} flex-1 flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-sm`}
                        >
                            <div className="min-w-0">
                                <h4 className="text-xs sm:text-sm font-semibold tracking-wide truncate">
                                    {group.group_title}
                                </h4>
                                <p className="mt-0.5 text-xs font-medium opacity-90 tabular-nums">
                                    {group.members_count}{" "}
                                    <span>{group.members_count === 1 ? "member" : "members"}</span>
                                </p>
                            </div>

                            {!group.is_member ? (
                                <button
                                    type="button"
                                    className="cursor-pointer shrink-0 rounded-lg bg-slate-950/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-950/60 active:scale-95"
                                    id={String(group.id)}
                                    onClick={() => addMember(group.id)}
                                >
                                    Join
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="cursor-pointer shrink-0 rounded-lg bg-slate-950/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-950/60 active:scale-95"
                                    id={String(group.id)}
                                    onClick={() => removeMember(group.id)}
                                >
                                    Leave
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}