import axios from "axios";
import { useEffect, useState } from "react";
import type { User } from "../../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface MilestonesProps {
  currentUser: User | null;
  isLogedIn: boolean;
  communityVersion: number | null;
}

export default function MileStones({
  currentUser,
  isLogedIn,
  communityVersion,
}: MilestonesProps) {
  const [milestonesList, setMilestonesList] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!isLogedIn || !currentUser || !token) {
      setMilestonesList(null);
      return;
    }

    let isCancelled = false;

    const fetchMilestoneData = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/community/milestones`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!isCancelled) {
          setMilestonesList(response.data);
        }
      } catch (err) {
        if (!isCancelled) {
          setMilestonesList(null);
        }
        console.log("Error accured while fetching milestones data");
        console.log(err);
      }
    };

    fetchMilestoneData();

    return () => {
      isCancelled = true;
    };
  }, [communityVersion, currentUser, isLogedIn]);

  async function addReaction(id: number) {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        `${API_BASE_URL}/api/community/milestones/${id}/reactions`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMilestonesList((prev: any) => ({
        ...prev,
        milestones: prev?.milestones?.map((milestone: any) =>
          milestone.id === id
            ? {
                ...milestone,
                reaction_count: milestone.reaction_count + 1,
                liked_by_me: true,
              }
            : milestone
        ) ?? [],
      }));
    } catch (err) {
      console.log("Error accured while fetching milestones data");
      console.log(err);
    }
  }

  async function removeReaction(id: number) {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `${API_BASE_URL}/api/community/milestones/${id}/reactions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMilestonesList((prev: any) => ({
        ...prev,
        milestones: prev?.milestones?.map((milestone: any) =>
          milestone.id === id
            ? {
                ...milestone,
                reaction_count: milestone.reaction_count - 1,
                liked_by_me: false,
              }
            : milestone
        ) ?? [],
      }));
    } catch (err) {
      console.log("Error accured while fetching milestones data");
      console.log(err);
    }
  }

  return (
    <div
      style={{
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border-card)",
        color: "var(--text-primary)",
      }}
      className="h-full border p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg transition-colors"
    >
      <h3
        style={{ color: "var(--text-secondary)" }}
        className="mb-3.5 sm:mb-4 text-xs sm:text-sm font-medium"
      >
        Milestone feed
      </h3>

      <div className="max-h-[19rem] sm:max-h-[21rem] space-y-3 sm:space-y-4 overflow-y-auto pr-1.5 sm:pr-2">
        {milestonesList?.milestones?.map((milestone: any) => (
          <div
            key={milestone.id}
            style={{ borderColor: "var(--border-child)" }}
            className="flex items-start gap-2.5 sm:gap-3.5 border-b pb-3 sm:pb-4 last:border-b-0 last:pb-0"
          >
            <div
              style={{
                backgroundColor: "var(--bg-child)",
                borderColor: "var(--border-child)",
                color: "var(--accent-primary)",
              }}
              className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border text-xs sm:text-sm font-semibold"
            >
              {milestone.message?.[0]?.toUpperCase() ?? "M"}
            </div>

            <div className="min-w-0 flex-1">
              <p
                style={{ color: "var(--text-primary)" }}
                className="text-xs sm:text-sm leading-snug break-words"
              >
                {milestone.message}
              </p>

              <div className="mt-2 sm:mt-2.5 flex items-center gap-2">
                {!milestone.liked_by_me ? (
                  <button
                    type="button"
                    onClick={() => addReaction(milestone.id)}
                    style={{
                      backgroundColor: "var(--bg-child)",
                      borderColor: "var(--border-child)",
                      color: "var(--text-secondary)",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums transition hover:opacity-85 cursor-pointer"
                  >
                    <span>👏</span>
                    <span>{milestone.reaction_count}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => removeReaction(milestone.id)}
                    style={{
                      backgroundColor: "color-mix(in srgb, var(--accent-primary) 16%, transparent)",
                      borderColor: "color-mix(in srgb, var(--accent-primary) 45%, transparent)",
                      color: "var(--accent-primary)",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums transition hover:opacity-90 cursor-pointer"
                  >
                    <span>👏</span>
                    <span>{milestone.reaction_count}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}