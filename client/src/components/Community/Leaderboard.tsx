import axios from "axios";
import { useEffect, useState } from "react";
import type { User } from "../../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface LeaderboardProps {
  currentUser: User | null;
  isLogedIn: boolean;
  communityVersion: number | null;
}

export default function Leaderboard({
  currentUser,
  isLogedIn,
  communityVersion,
}: LeaderboardProps) {
  const [leaderboard, setLeaderBoard] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!isLogedIn || !currentUser || !token) {
      setLeaderBoard(null);
      return;
    }

    let isCancelled = false;

    const fetchLeaderBoard = async () => {
      try {
        const result = await axios.get(
          `${API_BASE_URL}/api/community/leaderboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!isCancelled) {
          setLeaderBoard(result.data);
        }
      } catch (err) {
        if (!isCancelled) {
          setLeaderBoard(null);
        }
        console.log(err);
      }
    };

    fetchLeaderBoard();

    return () => {
      isCancelled = true;
    };
  }, [communityVersion, currentUser, isLogedIn]);

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) {
      return {
        className:
          "border-amber-500/40 bg-amber-500/15 text-amber-500 dark:text-amber-300",
        style: undefined,
      };
    }
    if (rank === 2) {
      return {
        className:
          "border-slate-400/40 bg-slate-400/15 text-slate-600 dark:text-slate-200",
        style: undefined,
      };
    }
    if (rank === 3) {
      return {
        className:
          "border-orange-500/40 bg-orange-500/15 text-orange-500 dark:text-orange-300",
        style: undefined,
      };
    }
    return {
      className: "border",
      style: {
        backgroundColor: "var(--bg-child)",
        borderColor: "var(--border-child)",
        color: "var(--text-secondary)",
      },
    };
  };

  const rows: any[] = leaderboard?.resultLeaderBoard ?? [];
  const currentUserId = leaderboard?.currentUserId;

  const currentUserRow = currentUserId
    ? rows.find((item: any) => Number(item.id) === Number(currentUserId))
    : undefined;

  const renderLeaderboardRow = (item: any, isPinnedUser = false) => {
    const rankBadge = getRankBadgeStyle(Number(item.rank));

    return (
      <div
        key={isPinnedUser ? `pinned-${item.id ?? item.rank}` : item.id ?? item.rank}
        className="flex items-center justify-between gap-2 sm:gap-3 py-2 sm:py-3 first:pt-1 last:pb-0"
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span
            style={rankBadge.style}
            className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums ${rankBadge.className}`}
          >
            {item.rank}
          </span>

          <div
            style={{
              backgroundColor: "var(--bg-child)",
              borderColor: "var(--border-child)",
              color: "var(--accent-primary)",
            }}
            className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border text-xs sm:text-sm font-semibold"
          >
            {item.name?.[0]?.toUpperCase() ??
              item.username?.[0]?.toUpperCase() ??
              "?"}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p
                style={{ color: "var(--text-primary)" }}
                className="truncate text-xs sm:text-sm font-medium"
              >
                {item.username}
              </p>
              {isPinnedUser && (
                <span
                  style={{ color: "var(--accent-primary)" }}
                  className="text-[11px] font-semibold shrink-0"
                >
                  You
                </span>
              )}
            </div>
            {item.name && (
              <p
                style={{ color: "var(--text-secondary)" }}
                className="hidden sm:block truncate text-xs"
              >
                {item.name}
              </p>
            )}
          </div>
        </div>

        <div
          style={{ color: "var(--text-primary)" }}
          className="shrink-0 text-right text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap"
        >
          {item.totalstreak ?? 0}{" "}
          <span
            style={{ color: "var(--text-secondary)" }}
            className="text-[11px] sm:text-xs font-normal"
          >
            {item.totalstreak === 1 ? "Day" : "Days"}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border-card)",
        color: "var(--text-primary)",
      }}
      className="h-full flex flex-col border p-3.5 sm:p-5 lg:p-6 rounded-2xl shadow-lg transition-colors"
    >
      <div className="mb-3 sm:mb-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3
            style={{ color: "var(--text-secondary)" }}
            className="text-xs sm:text-sm font-medium truncate"
          >
            Top 10 members
          </h3>
          <p
            style={{ color: "var(--text-primary)" }}
            className="mt-0.5 text-base sm:text-lg font-semibold tracking-tight"
          >
            Leaderboard
          </p>
        </div>

        <span
          style={{ color: "var(--text-secondary)" }}
          className="text-[11px] sm:text-xs font-medium shrink-0"
        >
          Total habits daily
        </span>
      </div>

      <div
        style={{ borderColor: "var(--border-child)" }}
        className="max-h-[200px] sm:max-h-[220px] overflow-y-auto pr-1 sm:pr-2 divide-y divide-current/10"
      >
        {rows.map((item: any) => renderLeaderboardRow(item, false))}
      </div>

      {currentUserRow && (
        <div
          style={{ borderColor: "var(--border-child)" }}
          className="mt-auto pt-2 border-t"
        >
          {renderLeaderboardRow(currentUserRow, true)}
        </div>
      )}
    </div>
  );
}