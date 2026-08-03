"use client";
import { useEffect, useMemo, useState } from "react";
import type { ClassItem, ApiResponse, StatsResponse } from "@shared/api";

export function Studentcards() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);

  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [myRank, setMyRank] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchClasses = async () => {
      try {
        const res = await fetch("/api/classes");
        const json: ApiResponse<ClassItem[]> = await res.json();
        if (!cancelled && json.success && json.data) setClasses(json.data);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setClassesLoading(false);
      }
    };
    fetchClasses();
    const interval = setInterval(fetchClasses, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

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
        if (!cancelled) setStatsLoading(false);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchPending = async () => {
      try {
        const res = await fetch("/api/my-assignments/count", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const json = await res.json();
        if (!cancelled && json.success) setPendingCount(json.data.pending);
      } catch {}
    };
    fetchPending();
    const interval = setInterval(fetchPending, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchRank = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const lbRes = await fetch("/api/points/leaderboard");
        const lb = await lbRes.json();
        if (!cancelled && lb.success) {
          const email = localStorage.getItem("email");
          const idx = lb.data.findIndex((s: any) => s.email === email);
          setMyRank(idx === -1 ? null : idx + 1);
        }
      } catch {}
    };
    fetchRank();
    const interval = setInterval(fetchRank, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  const totalCourses = useMemo(() =>
    statsLoading ? "..." : String(stats?.totalDocuments ?? 0),
    [statsLoading, stats?.totalDocuments]
  );

  const upcomingClasses = useMemo(() =>
    classesLoading ? "..." : String(classes.length),
    [classesLoading, classes.length]
  );

  const pendingAssignments = useMemo(() =>
    pendingCount === null ? "..." : String(pendingCount),
    [pendingCount]
  );

  const topPerformance = useMemo(() => {
    if (myRank === null) return "...";
    const suffix = myRank === 1 ? "st" : myRank === 2 ? "nd" : myRank === 3 ? "rd" : "th";
    return `${myRank}${suffix}`;
  }, [myRank]);

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="enrolled courses" value={totalCourses} />
      <Card title="pending Assignment" value={pendingAssignments} />
      <Card title="Up Coming classes" value={upcomingClasses} />
      <Card title="Top Performance" value={topPerformance} />
    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-card p-4 rounded-xl shadow border border-border transition-all duration-300 hover:border-muted-foreground/30">
      <p className="text-sm text-muted-foreground capitalize">{title}</p>
      <h3 className="text-xl font-bold text-foreground mt-1">{value}</h3>
    </div>
  );
}