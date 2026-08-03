import { useEffect, useState } from "react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function AdminUpcomingActivities() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .catch(() => {});
  }, []);

  const now = new Date();
  const currentMonthIndex = now.getMonth();
  const nextMonthIndex = (currentMonthIndex + 1) % 12;
  const nextMonthName = MONTHS[nextMonthIndex];
  const currentMonthName = MONTHS[currentMonthIndex];
  const currentYear = now.getFullYear();
  const nextYear = currentMonthIndex === 11 ? currentYear + 1 : currentYear;

  const totalUsers = stats?.totalUsers ?? 0;
  const currentRev = totalUsers * 15;
  const projectedUsers = totalUsers + 7;
  const projectedRev = projectedUsers * 15;

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="font-bold mb-4">Expected Revenue</h2>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between pb-2 border-b border-border">
          <span className="text-muted-foreground">{currentMonthName} Revenue</span>
          <span className="font-medium">${currentRev.toLocaleString()}</span>
        </div>
        <div className="flex justify-between pb-2 border-b border-border">
          <span className="text-muted-foreground">{currentMonthName} {currentYear} Users</span>
          <span className="font-medium">{totalUsers}</span>
        </div>
        <div className="flex justify-between pb-2 border-b border-border">
          <span className="text-muted-foreground">{nextMonthName} {nextYear} Expected Users</span>
          <span className="font-medium">{projectedUsers}</span>
        </div>
        <div className="flex justify-between text-primary font-bold text-base">
          <span>{nextMonthName} {nextYear} Expected Revenue</span>
          <span>${projectedRev.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}