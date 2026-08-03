import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { BookOpen, Users, Clock, ChevronRight, Loader2, Plus, X, Trash2, Video } from "lucide-react";
import type { ClassItem, ApiResponse } from "@shared/api";

export default function ClassesPage() {
  const role = localStorage.getItem("role");
  const canManage = role === "admin" || role === "teacher";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("class");
  const selectedClass = classes.find((c) => c.id === selectedId) || null;
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", instructor: "", schedule: "", description: "", meetLink: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchClasses = async () => {
    try {
      const res = await fetch("/api/classes");
      const json: ApiResponse<ClassItem[]> = await res.json();
      if (json.success && json.data) setClasses(json.data);
    } catch {
      console.error("Failed to fetch classes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setClasses((prev) => [...prev, json.data]);
        setForm({ name: "", code: "", instructor: "", schedule: "", description: "", meetLink: "" });
        setShowForm(false);
      } else {
        setError(json.error || "Failed to create class");
      }
    } catch {
      setError("Network error — could not reach server");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setClasses((prev) => prev.filter((c) => c.id !== id));
        if (selectedId === id) setSearchParams({});
      } else {
        setError(json.error || "Failed to delete class");
      }
    } catch {
      setError("Network error — could not reach server");
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Classes</h1>
                <p className="text-sm text-muted-foreground">Manage your classes</p>
              </div>
            </div>
            {canManage && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
              >
                {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showForm ? "Cancel" : "Add Class"}
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleCreate} className="bg-card border border-border rounded-2xl p-6 mb-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Class Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. Mathematics F-11"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Code</label>
                  <input
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. MTH-101"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Instructor</label>
                  <input
                    value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. Dr. Smith"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Schedule</label>
                  <input
                    value={form.schedule}
                    onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. Mon/Wed 10:00 AM"
                  />
                </div>
              </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Meet Link</label>
                  <input
                    value={form.meetLink}
                    onChange={(e) => setForm({ ...form, meetLink: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. https://meet.google.com/xyz"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Class description..."
                  rows={2}
                />
              </div>
              <button
                type="submit"
                disabled={saving || !form.name.trim()}
                className="px-6 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Class"}
              </button>
            </form>
          )}

          {error && (
  <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 mb-4 text-sm">{error}</div>
)}

{loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  onClick={() => {
                    if (cls.meetLink) {
                      window.open(cls.meetLink, "_blank", "noopener,noreferrer");
                    } else {
                      setSearchParams({ class: cls.id! });
                    }
                  }}
                  className={`relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all duration-300 border group ${
                    selectedId === cls.id
                      ? "bg-primary/10 border-primary shadow-lg shadow-primary/10 ring-1 ring-primary/50"
                      : "bg-card border-border hover:bg-card/80 hover:border-primary/30"
                  }`}
                >
                  {selectedId === cls.id && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
                  )}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      selectedId === cls.id ? "bg-primary text-white" : "bg-primary/20 text-primary"
                    }`}>
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1">
                      {canManage && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(cls.id!); }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${
                        selectedId === cls.id ? "rotate-90 text-primary" : ""
                      }`} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">{cls.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{cls.description}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {cls.students}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {cls.schedule}</span>
                    {cls.meetLink && <Video className="w-4 h-4 text-green-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">Instructor: {cls.instructor}</p>

                  {selectedId === cls.id && (
                    <div className="mt-4 pt-4 border-t border-border space-y-2">
                      <p className="text-sm text-foreground">
                        <strong>Code:</strong> {cls.code}<br />
                        <strong>Schedule:</strong> {cls.schedule}<br />
                        <strong>Students enrolled:</strong> {cls.students}
                      </p>
                      {cls.meetLink && (
                        <a
                          href={cls.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600/20 text-green-500 text-sm font-semibold hover:bg-green-600/30 transition-colors"
                        >
                          Join Meet
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
