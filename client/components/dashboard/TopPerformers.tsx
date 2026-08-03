import { useState, useEffect } from "react";

const COLORS = [
  "hsl(160, 84%, 39%)",
  "hsl(330, 81%, 60%)",
  "hsl(217, 91%, 60%)",
  "hsl(25, 95%, 53%)",
  "hsl(280, 67%, 60%)",
  "hsl(0, 73%, 57%)",
];

export function TopPerformers() {
  const [students, setStudents] = useState<{ name: string; points: number; initials: string }[]>([]);

  useEffect(() => {
    fetch("/api/points/leaderboard")
      .then((r) => r.json())
      .then((res) => { if (res.success) setStudents(res.data); })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">
        Top Performing Student
      </h2>

      <div className="space-y-3">
        {students.slice(0, 4).map((student, i) => (
          <div
            key={student.name}
            className={`flex items-center gap-3 p-3 rounded-lg ${
              i === 0
                ? "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/30"
                : i === 1
                ? "bg-secondary/50"
                : "hover:bg-secondary/50"
            } transition-colors cursor-pointer`}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            >
              {student.initials}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-foreground">
                {student.name}
              </h3>
              <p className="text-xs font-semibold text-foreground">
                {student.points.toLocaleString()} POINTS
              </p>
            </div>
            {i === 1 && (
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" strokeWidth="2" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
