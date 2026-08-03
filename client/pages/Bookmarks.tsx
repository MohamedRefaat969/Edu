import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Bookmark, ExternalLink, Trash2, Loader2, FileText, Link as LinkIcon, BookOpen } from "lucide-react";
import type { BookmarkItem, ApiResponse } from "@shared/api";

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
};

export default function BookmarksPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await fetch("/api/bookmarks", { headers: authHeaders() });
      const json: ApiResponse<BookmarkItem[]> = await res.json();
      if (json.success && json.data) setBookmarks(json.data);
    } catch {
      console.error("Failed to fetch bookmarks");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/bookmarks/${id}`, { method: "DELETE", headers: authHeaders() });
      const json = await res.json();
      if (json.success) setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } catch {
      console.error("Failed to delete bookmark");
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "document": return <FileText className="w-5 h-5" />;
      case "class": return <BookOpen className="w-5 h-5" />;
      default: return <LinkIcon className="w-5 h-5" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "document": return "bg-blue-500/20 text-blue-400";
      case "class": return "bg-purple-500/20 text-purple-400";
      default: return "bg-green-500/20 text-green-400";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Bookmark className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Bookmarks</h1>
              <p className="text-sm text-muted-foreground">Your saved items for quick access</p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Bookmark className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No bookmarks yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarks.map((bm, idx) => (
                <div
                  key={bm.id}
                  className="bg-card border border-border rounded-2xl p-5 group hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${getIconBg(bm.type)}`}>
                      {getIcon(bm.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-foreground truncate group-hover:text-primary transition-colors">{bm.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                        <span className="capitalize">{bm.type}</span>
                        <span>·</span>
                        <span>{bm.createdAt}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
                    {bm.url.startsWith("/") ? (
                      <Link
                        to={bm.url}
                        className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open
                      </Link>
                    ) : (
                      <a
                        href={bm.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(bm.id!)}
                      className="flex items-center gap-1.5 text-sm font-medium text-red-400 hover:text-red-300 transition-colors ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
