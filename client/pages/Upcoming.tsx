import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { CalendarDays, ChevronRight, Clock, MapPin, Plus, X, Loader2, Trash2 } from "lucide-react";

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

export default function UpcomingPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [adding, setAdding] = useState(false);

  const role = localStorage.getItem("role") || "";
  const isStudent = role === "student";
  const token = localStorage.getItem("token");
  const userEmail = localStorage.getItem("email") || "";

  const fetchActivities = async () => {
    try {
      const res = await fetch("/api/activities");
      const json = await res.json();
      if (json.success) setActivities(json.data);
    } catch {}
  };

  useEffect(() => { fetchActivities(); }, []);

  const handleAdd = async () => {
    if (!title.trim() || !date.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: title.trim(), date: date.trim(), time: time.trim(), location: location.trim() }),
      });
      const json = await res.json();
      if (json.success) {
        setActivities((prev) => [...prev, json.data]);
        setShowAdd(false);
        setTitle("");
        setDate("");
        setTime("");
        setLocation("");
      }
    } catch {}
    setAdding(false);
  };

  const handleDelete = async (activity: Activity) => {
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
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Upcoming Activities</h1>
                <p className="text-sm text-muted-foreground">All scheduled events and deadlines</p>
              </div>
            </div>
            {!isStudent && (
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            )}
          </div>

          <div className="space-y-3">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="bg-card border border-border rounded-2xl p-5 flex items-start gap-4 hover:border-primary/30 transition-all group"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                  style={{ backgroundColor: activity.color }}
                >
                  {activity.dayOfMonth}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                      {activity.title}
                    </h3>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {canDelete(activity) && (
                          <button
                            onClick={() => handleDelete(activity)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors"
                          >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" /> {activity.date}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {activity.time}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {activity.location}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => !adding && setShowAdd(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Add Activity</h2>
              <button onClick={() => !adding && setShowAdd(false)} className="p-1 hover:bg-muted rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Activity title"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Date</label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="e.g. 15th August 2026"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Time</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g. 10 AM - 12 PM"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Event location"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                onClick={handleAdd}
                disabled={!title.trim() || !date.trim() || adding}
                className="w-full py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {adding ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</> : "Add Activity"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
