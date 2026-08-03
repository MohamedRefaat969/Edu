"use client";

import { useEffect, useState } from "react";
import type { StatsResponse } from "@shared/api";

export function AdminCards() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
        const json = await res.json();
        if (!cancelled && json.success) setStats(json.data);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="total students" value={loading ? "..." : String(stats?.totalStudents ?? 0)} />
      <Card title="total teachers" value={loading ? "..." : String(stats?.totalTeachers ?? 0)} />
      <Card title="total users" value={loading ? "..." : String(stats?.totalUsers ?? 0)} />
      <Card title="total revenue" value={loading ? "..." : `$${stats?.totalRevenue ?? 0}`} />
    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-card p-4 rounded-xl shadow">
      <p className="text-sm text-muted-foreground">{title}</p>
      <h3 className="text-xl font-bold">{value}</h3>
    </div>
  );
}
