import { ChevronRight, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

interface Activity {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  dayOfMonth: number;
  color: string;
  createdBy?: string;
}

export function UpcomingActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const role = localStorage.getItem("role") || "";
  const userEmail = localStorage.getItem("email") || "";
  const token = localStorage.getItem("token");
  const isStudent = role === "student";

  useEffect(() => {
    fetch("/api/activities")
      .then((r) => r.json())
      .then((json) => { if (json.success) setActivities(json.data); })
      .catch(() => {});
  }, []);

  const handleDelete = async (e: React.MouseEvent, activity: Activity) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Delete "${activity.title}"?`)) return;
    try {
      const res = await fetch(`/api/activities/${activity.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) setActivities((prev) => prev.filter((a) => a.id !== activity.id));
    } catch {}
  };

  const canDelete = (a: Activity) => !isStudent && (role === "admin" || a.createdBy === userEmail);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">
          Upcoming Activities
        </h2>
        <Link to="/upcoming" className="text-sm text-primary hover:underline">
          See all
        </Link>
      </div>

      <div className="space-y-4">
        {activities.slice(0, 4).map((activity) => (
          <Link
            to="/upcoming"
            key={activity.id}
            className="flex items-start gap-3 cursor-pointer group"
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
              style={{ backgroundColor: activity.color }}
            >
              {activity.dayOfMonth}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {activity.title}
                </h3>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {canDelete(activity) && (
                    <button
                      onClick={(e) => handleDelete(e, activity)}
                      className="p-1 rounded-lg hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-1">
                {activity.date} • {activity.time}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {activity.location}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
