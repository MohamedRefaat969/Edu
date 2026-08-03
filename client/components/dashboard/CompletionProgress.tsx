"use client";
import { useState, useEffect } from "react";
import { Plus } from "lucide-react";

interface ProgressItem {
  name: string;
  chapter: string;
  percentage: number;
  color: string;
  link: string;
  subjectId: string;
}

export default function CompletionProgress() {
  const [items, setItems] = useState<ProgressItem[]>([]);

  const fetchProgress = () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("/api/progress", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((res) => { if (res.success) setItems(res.data); })
      .catch(() => {});
  };

  useEffect(fetchProgress, []);

  const increment = async (e: React.MouseEvent, subjectId: string) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return;
    await fetch("/api/progress/update", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId }),
    });
    fetchProgress();
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Completion Progress</h2>
      </div>

      <div className="space-y-5">
        {items.map((item, index) => (
          <div key={item.subjectId || index}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-foreground">{item.name}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{item.percentage}%</span>
                <button
                  onClick={(e) => increment(e, item.subjectId)}
                  className="w-6 h-6 rounded-full bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-primary" />
                </button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-1">{item.chapter}</p>

            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block relative w-full h-2 bg-secondary rounded-full overflow-hidden hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div
                className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color,
                }}
              />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
