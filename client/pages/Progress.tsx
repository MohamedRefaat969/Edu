import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { BarChart3, BookOpen, Atom, FunctionSquare, BookText, FlaskConical, Clock } from "lucide-react";

const subjects = [
  {
    id: "tcs",
    name: "TCS",
    icon: BookOpen,
    color: "#6a0dad",
    path: "/m/TCS/index.html",
  },
  {
    id: "specialization",
    name: "Specialization",
    icon: Atom,
    color: "#1e90ff",
    path: "/m/Specialization/index.html",
  },
  {
    id: "math",
    name: "Math Study",
    icon: FunctionSquare,
    color: "#ff1493",
    path: "/m/Math Study/index.html",
  },
  {
    id: "english",
    name: "English Study",
    icon: BookText,
    color: "#10b981",
    path: "/m/English Study/dist/index.html",
  },
  {
    id: "physics",
    name: "Physics",
    icon: FlaskConical,
    color: "#f59e0b",
    path: "/m/pyiscs study/index.html",
  },
];

export default function Progress() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [weeklyData, setWeeklyData] = useState<{ week: string; thisMonth: number }[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("/api/stats/my-performance", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => { if (json.success) setWeeklyData(json.data); })
      .catch(() => {});
  }, []);

  const startSubject = async (subjectId: string, path: string) => {
    const token = localStorage.getItem("token");
    if (token) {
      await fetch("/api/progress/update", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      }).catch(() => {});
    }
    window.open(path, "_blank", "noopener,noreferrer");
  };

  const currentWeek = weeklyData.find((w) => w.week === "W5");
  const weeklyHours = currentWeek ? Math.round((currentWeek.thisMonth / 100) * 14 * 10) / 10 : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Progress</h1>
              <p className="text-sm text-muted-foreground">Track your study time and subjects</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Weekly Study Time</h2>
            </div>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-bold text-foreground">{weeklyHours}</span>
              <span className="text-muted-foreground">/ 7 hours this week</span>
            </div>
            <div className="relative w-full h-3 bg-secondary rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((weeklyHours / 7) * 100, 100)}%`,
                  background: "linear-gradient(90deg, hsl(160,84%,39%), hsl(217,91%,60%))",
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => {
              const Icon = subject.icon;
              return (
                <button
                  key={subject.id}
                  onClick={() => startSubject(subject.id, subject.path)}
                  className="bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all group cursor-pointer text-left w-full"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{subject.name}</h3>
                  </button>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
