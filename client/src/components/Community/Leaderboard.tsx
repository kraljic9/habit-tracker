import axios from "axios";
import { useEffect, useState } from "react";

export default function Leaderboard() {
  const [leaderboard, setLeaderBoard] = useState<any>(null);

  const fetchLeaderBoard = async () => {
    try {
      const token = localStorage.getItem("token");

      const result = await axios.get(
        "http://localhost:5000/api/community/leaderboard",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setLeaderBoard(result.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchLeaderBoard();
  }, []);

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) {
      return "border-amber-400/50 bg-amber-500/15 text-amber-300";
    }
    if (rank === 2) {
      return "border-slate-400/40 bg-slate-400/15 text-slate-200";
    }
    if (rank === 3) {
      return "border-orange-400/40 bg-orange-500/15 text-orange-300";
    }
    return "border-slate-800 bg-slate-950 text-slate-400";
  };

  const rows: any[] = leaderboard?.resultLeaderBoard ?? [];
  const currentUserId = leaderboard?.currentUserId;

  const currentUserRow = currentUserId
    ? rows.find((item: any) => item.id === currentUserId)
    : undefined;

  const renderLeaderboardRow = (item: any, isPinnedUser = false) => (
    <div
      key={isPinnedUser ? `pinned-${item.id ?? item.rank}` : item.id ?? item.rank}
      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${getRankBadgeStyle(
            Number(item.rank)
          )}`}
        >
          {item.rank}
        </span>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-800 bg-slate-950 text-sm font-semibold text-sky-400">
          {item.name?.[0]?.toUpperCase() ??
            item.username?.[0]?.toUpperCase() ??
            "?"}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-slate-100">
              {item.username}
            </p>
            {isPinnedUser && (
              <span className="text-[11px] font-medium text-sky-400">
                You
              </span>
            )}
          </div>
          {item.name && (
            <p className="truncate text-xs text-slate-400">{item.name}</p>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right text-sm font-semibold text-slate-200">
        {item.totalstreak ?? 0}{" "}
        <span className="text-xs font-normal text-slate-400">
          {item.totalstreak === 1 ? "Day" : "Days"}
        </span>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-md text-white">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium text-slate-400">
            Top 10 members
          </h3>
          <p className="mt-0.5 text-lg font-semibold tracking-tight text-slate-100">
            Leaderboard
          </p>
        </div>

        <span className="text-xs font-medium text-slate-400">
          Total habits daily
        </span>
      </div>

      <div className="max-h-[196px] overflow-y-auto pr-2 divide-y divide-slate-800/80 [scrollbar-color:#334155_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700 hover:[&::-webkit-scrollbar-thumb]:bg-slate-600">
        {rows.map((item: any) => renderLeaderboardRow(item, false))}
      </div>

      {currentUserRow && (
        <div className="mt-3 border-t border-slate-800 pt-2">
          {renderLeaderboardRow(currentUserRow, true)}
        </div>
      )}
    </div>
  );
}