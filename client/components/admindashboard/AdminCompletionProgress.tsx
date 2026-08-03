"use client";
import { useEffect, useMemo, useState } from "react";
import type { StatsResponse } from "@shared/api";

interface ProgressItem {
  name: string;
  chapter: string;
  percentage: number;
  color: string;
}

export function AdminCompletionProgress() {
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
        const json = await res.json();
        if (!cancelled && json.success) setStats(json.data);
      } catch {
        // ignore
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  const TARGETS = {
    students: 300,
    teachers: 50,
    users: 350,
    revenue: 10000,
  };

  const progressItems = useMemo<ProgressItem[]>(() => {
    const totalStudents = stats?.totalStudents ?? 0;
    const totalTeachers = stats?.totalTeachers ?? 0;
    const totalUsers = stats?.totalUsers ?? 0;
    const totalRevenue = stats?.totalRevenue ?? 0;

    return [
      {
        name: "targeted students",
        chapter: `${totalStudents} / ${TARGETS.students}`,
        percentage: Math.min(Math.round((totalStudents / TARGETS.students) * 100), 100),
        color: "hsl(217, 91%, 60%)",
      },
      {
        name: "targeted teachers",
        chapter: `${totalTeachers} / ${TARGETS.teachers}`,
        percentage: Math.min(Math.round((totalTeachers / TARGETS.teachers) * 100), 100),
        color: "hsl(330, 81%, 60%)",
      },
      {
        name: "total users",
        chapter: `${totalUsers} / ${TARGETS.users}`,
        percentage: Math.min(Math.round((totalUsers / TARGETS.users) * 100), 100),
        color: "hsl(160, 84%, 39%)",
      },
      {
        name: "target revenue",
        chapter: `$${totalRevenue.toLocaleString()} / $${TARGETS.revenue.toLocaleString()}`,
        percentage: Math.min(Math.round((totalRevenue / TARGETS.revenue) * 100), 100),
        color: "hsl(25, 95%, 53%)",
      },
    ];
  }, [stats]);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-foreground mb-6">
        Goals !
      </h2>

      <div className="space-y-5">
        {progressItems.map((item) => (
          <div key={item.name}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-medium text-foreground capitalize">
                  {item.name}
                </h3>
                {item.chapter && <p className="text-xs text-muted-foreground">{item.chapter}</p>}
              </div>
              <span className="text-sm font-semibold text-foreground">
                {item.percentage}%
              </span>
            </div>
            <div className="relative w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
