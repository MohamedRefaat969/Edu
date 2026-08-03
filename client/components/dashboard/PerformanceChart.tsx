import { useState, useEffect } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface WeeklyPoint {
  week: string;
  thisMonth: number;
  lastMonth: number;
}

export function PerformanceChart() {
  const [data, setData] = useState<WeeklyPoint[]>([]);

  useEffect(() => {
    const email = localStorage.getItem("email");
    if (!email) return;
    let cancelled = false;
    const fetchData = async () => {
      try {
        const res = await fetch("/api/stats/my-performance", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const json = await res.json();
        if (!cancelled && json.success) setData(json.data);
      } catch {
        // ignore
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Performance</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[hsl(160,84%,39%)]" />
            <span className="text-xs text-muted-foreground">My Activity</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[hsl(217,91%,60%)]" />
            <span className="text-xs text-muted-foreground">Target (7h)</span>
          </div>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="thisMonthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="lastMonthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 15%)" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 12, fill: "hsl(0, 0%, 45%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(0, 0%, 45%)" }} axisLine={false} tickLine={false} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                background: "hsl(0, 0%, 10%)",
                border: "1px solid hsl(0, 0%, 20%)",
                borderRadius: "8px",
                color: "hsl(0, 0%, 90%)",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="lastMonth"
              stroke="hsl(217, 91%, 60%)"
              strokeWidth={2}
              fill="url(#lastMonthGrad)"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="thisMonth"
              stroke="hsl(160, 84%, 39%)"
              strokeWidth={2.5}
              fill="url(#thisMonthGrad)"
              dot={{ r: 4, fill: "hsl(160, 84%, 39%)", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "hsl(160, 84%, 39%)", stroke: "hsl(0, 0%, 10%)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
