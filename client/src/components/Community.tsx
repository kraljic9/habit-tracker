import { useEffect, useState } from "react";
import CommunityGroups from "./Community/CommunityGroups";
import GroupChallenges from "./Community/GroupChallenges";
import Leaderboard from "./Community/Leaderboard";
import MileStones from "./Community/MileStones";
import { DashboardLayout } from "./DashboardLayout";
import type { User } from "../types";
import { useCardButtonHooks } from "../hooks/useCardButtonHooks";

function Community() {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [isLogedIn, setIsLogedIn] = useState<boolean>(() => !!currentUser);

    const { handleAddHabit } = useCardButtonHooks(
        currentUser?.id ? currentUser.id : undefined
    );

    const [communityVersion, setCommunityVersion] = useState<number | null>(0);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    return (
        <DashboardLayout
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            isLogedIn={isLogedIn}
            setIsLogedIn={setIsLogedIn}
            handleAddHabit={handleAddHabit}
            communityVersion={communityVersion}
            setCommunityVersion={setCommunityVersion}
            title="Community"
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                <div style={{ animationDelay: "0ms" }} className="animate-habitly-enter min-w-0">
                    <CommunityGroups
                        setCommunityVersion={setCommunityVersion}
                    />
                </div>

                <div style={{ animationDelay: "50ms" }} className="animate-habitly-enter min-w-0 h-full">
                    <MileStones
                        communityVersion={communityVersion}
                    />
                </div>

                <div style={{ animationDelay: "100ms" }} className="animate-habitly-enter sm:col-span-2 lg:col-span-1 min-w-0">
                    <Leaderboard />
                </div>

                <div style={{ animationDelay: "150ms" }} className="animate-habitly-enter sm:col-span-2 lg:col-span-3 min-w-0">
                    <GroupChallenges
                        communityVersion={communityVersion}
                        onChallengeCreated={() => setCommunityVersion((prev) => (prev ?? 0) + 1)}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}

export default Community;