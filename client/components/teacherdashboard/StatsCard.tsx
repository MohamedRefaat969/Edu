"use client";

import { useEffect, useMemo, useState } from "react";
import type { ClassItem, ApiResponse, StatsResponse } from "@shared/api";

export function StatsCards() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);

  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [videoCount, setVideoCount] = useState<number | null>(null);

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
    const fetchVideos = async () => {
      try {
        const res = await fetch("/api/videos/count", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const json = await res.json();
        if (!cancelled && json.success) setVideoCount(json.data.count);
      } catch {}
    };
    fetchVideos();
    const interval = setInterval(fetchVideos, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  const assignmentsCount = useMemo(() =>
    pendingCount === null ? "..." : String(pendingCount),
    [pendingCount]
  );

  const totalStudentsCount = useMemo(() =>
    statsLoading ? "..." : String(stats?.totalStudents ?? 0),
    [statsLoading, stats?.totalStudents]
  );

  const totalClassesCount = useMemo(() =>
    classesLoading ? "..." : String(classes.length),
    [classesLoading, classes.length]
  );

  const totalVideosCount = useMemo(() =>
    videoCount === null ? "..." : String(videoCount),
    [videoCount]
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="Assignments" value={assignmentsCount} />
      <Card title="Students" value={totalStudentsCount} />
      <Card title="Classes" value={totalClassesCount} />
      <Card title="Videos" value={totalVideosCount} />
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-card p-4 rounded-xl shadow">
      <p className="text-sm text-muted-foreground">{title}</p>
      <h3 className="text-xl font-bold mt-1">{value}</h3>
    </div>
  );
}
