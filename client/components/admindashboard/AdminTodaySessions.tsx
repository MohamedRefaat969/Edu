import { useEffect, useState } from "react";
import type { ClassItem, ApiResponse } from "@shared/api";

export function AdminTodaySessions() {
  const [sessions, setSessions] = useState<{ title: string; time: string }[]>([]);

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((json: ApiResponse<ClassItem[]>) => {
        if (json.success && json.data) {
          setSessions(
            json.data.map((c) => ({
              title: c.name,
              time: c.schedule || "TBD",
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-card p-4 rounded-2xl shadow">
      <h2 className="font-bold mb-4">Today Sessions</h2>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No sessions yet</p>
      ) : (
        <div className="space-y-3">
          {sessions.map((s, i) => (
            <div key={i} className="flex justify-between">
              <span>{s.title}</span>
              <span className="text-sm text-muted-foreground">{s.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
