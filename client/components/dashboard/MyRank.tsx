import { useState, useEffect } from "react";
import { Trophy, Medal } from "lucide-react";

export function MyRank() {
  const [rank, setRank] = useState<number | null>(null);
  const [myPoints, setMyPoints] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("/api/points", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) return;
        setMyPoints(res.points);
        fetch("/api/points/leaderboard")
          .then((r) => r.json())
          .then((lb) => {
            if (!lb.success) return;
            const email = JSON.parse(atob(token.split(".")[1])).email;
            const idx = lb.data.findIndex((s: any) => s.email === email);
            setRank(idx === -1 ? null : idx + 1);
          })
          .catch(() => {});
      })
      .catch(() => {});
  }, []);

  if (rank === null) return null;

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Trophy className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">My Rank</h2>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-2xl font-bold text-primary">#{rank}</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Medal className="w-4 h-4 text-yellow-500" />
            <span className="text-sm text-muted-foreground">
              {rank === 1 ? "You're #1! " : rank <= 3 ? "Top 3! " : ""}
              {myPoints.toLocaleString()} points
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
