import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { FileText, Download, Upload, X, Loader2, ListChecks, Trash2 } from "lucide-react";
import type { DocumentItem, ApiResponse } from "@shared/api";

export default function DocumentsPage() {
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const canManage = role === "admin" || role === "teacher";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [myAssignments, setMyAssignments] = useState<DocumentItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadType, setUploadType] = useState("book");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [assignMode, setAssignMode] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const userEmail = localStorage.getItem("email") || "";
  const isAdmin = role === "admin";
  const isStudent = role === "student";

  const canDelete = (doc: DocumentItem) => isAdmin || doc.createdBy === userEmail;

  useEffect(() => { fetchDocuments(); }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/documents");
      const json: ApiResponse<DocumentItem[]> = await res.json();
      if (json.success && json.data) setDocuments(json.data);
    } catch {
      console.error("Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyAssignments = async () => {
    try {
      const res = await fetch("/api/my-assignments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json: ApiResponse<DocumentItem[]> = await res.json();
      if (json.success && json.data) setMyAssignments(json.data);
    } catch {
      console.error("Failed to fetch my assignments");
    }
  };

  useEffect(() => {
    if (assignMode) fetchMyAssignments();
  }, [assignMode]);

  const handleUpload = async () => {
    if (!uploadTitle.trim() || !uploadFile) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("title", uploadTitle.trim());
      form.append("type", uploadType);
      form.append("file", uploadFile);
      const res = await fetch("/api/documents/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
      const json: ApiResponse<DocumentItem> = await res.json();
      if (json.success) {
        setDocuments((prev) => [...prev, json.data!]);
        setShowUpload(false);
        setUploadTitle("");
        setUploadType("book");
        setUploadFile(null);
      }
    } catch {
      console.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const updateStatus = async (id: string, status: "done" | "unsolved") => {
    try {
      const res = await fetch(`/api/my-assignments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success) {
        setMyAssignments((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status } : d))
        );
      }
    } catch {
      console.error("Failed to update status");
    }
  };

  const handleDeleteDocument = async (e: React.MouseEvent, doc: DocumentItem) => {
    e.stopPropagation();
    e.preventDefault();
    if (!doc.id || !confirm(`Delete "${doc.title}"?`)) return;
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
        setMyAssignments((prev) => prev.filter((d) => d.id !== doc.id));
      }
    } catch {}
  };

  const onDragStart = (id: string) => setDragId(id);

  const onDrop = async (targetStatus: "done" | "unsolved") => {
    if (!dragId) return;
    await updateStatus(dragId, targetStatus);
    setDragId(null);
  };

  const filtered = filter === "all" ? documents : documents.filter((d) => d.type === filter);

  const isTeacher = role === "teacher";
  const assignments = assignMode
    ? (isTeacher
        ? myAssignments.filter((d) => d.createdBy === userEmail)
        : myAssignments)
    : documents.filter((d) => d.type === "assignment" && (!isTeacher || d.createdBy === userEmail));
  const doneItems = assignments.filter((d) => d.status === "done");
  const unsolvedItems = assignments.filter((d) => d.status !== "done");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Documents</h1>
                <p className="text-sm text-muted-foreground">Browse your books, exams, and study materials</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAssignMode(!assignMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  assignMode
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:bg-card/80"
                }`}
              >
                <ListChecks className="w-4 h-4" />
                Assignments
              </button>
              {canManage && (
                <button
                  onClick={() => setShowUpload(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Upload
                </button>
              )}
            </div>
          </div>

          {!assignMode && (
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
              {["all", "book", "exam", "assignment"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    filter === f
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-muted-foreground hover:bg-card/80"
                  }`}
                >
                  {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}s
                </button>
              ))}
            </div>
          )}

          {assignMode && isStudent ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop("unsolved")}
                className="bg-card border border-border rounded-2xl p-4 min-h-[300px]"
              >
                <h2 className="text-lg font-semibold mb-4 text-foreground">Unsolved ({unsolvedItems.length})</h2>
                <div className="space-y-2">
                  {unsolvedItems.map((doc) => (
                    <div
                      key={doc.id}
                      draggable
                      onDragStart={() => onDragStart(doc.id!)}
                      className="bg-background border border-border rounded-xl p-3 flex items-center justify-between cursor-grab active:cursor-grabbing hover:border-primary/30 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{doc.icon || "📄"}</span>
                        <div>
                          <span className="text-sm font-medium text-foreground">{doc.title}</span>
                          {doc.createdByName && (
                            <p className="text-[11px] text-muted-foreground">by {doc.createdByName}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground capitalize">{doc.type}</span>
                    </div>
                  ))}
                  {unsolvedItems.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No items</p>
                  )}
                </div>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop("done")}
                className="bg-card border border-border rounded-2xl p-4 min-h-[300px]"
              >
                <h2 className="text-lg font-semibold mb-4 text-green-500">Done ({doneItems.length})</h2>
                <div className="space-y-2">
                  {doneItems.map((doc) => (
                    <div
                      key={doc.id}
                      draggable
                      onDragStart={() => onDragStart(doc.id!)}
                      className="bg-background border border-border rounded-xl p-3 flex items-center justify-between cursor-grab active:cursor-grabbing hover:border-green-500/30 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{doc.icon || "📄"}</span>
                        <div>
                          <span className="text-sm font-medium text-foreground">{doc.title}</span>
                          {doc.createdByName && (
                            <p className="text-[11px] text-muted-foreground">by {doc.createdByName}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground capitalize">{doc.type}</span>
                    </div>
                  ))}
                  {doneItems.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No items</p>
                  )}
                </div>
              </div>
            </div>
          ) : assignMode ? (
            <div className="bg-card border border-border rounded-2xl p-4">
              <h2 className="text-lg font-semibold mb-4 text-foreground">My Uploads ({assignments.length})</h2>
              <div className="space-y-2">
                {assignments.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-background border border-border rounded-xl p-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{doc.icon || "📄"}</span>
                      <span className="text-sm font-medium text-foreground">{doc.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground capitalize">{doc.type}</span>
                      {canDelete(doc) && (
                        <button
                          onClick={(e) => handleDeleteDocument(e, doc)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {assignments.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No uploads yet</p>
                )}
              </div>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-card border border-border rounded-2xl p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filtered.map((doc) => (
                <a
                  key={doc.id}
                  href={`/uploads/${doc.fileName}`}
                  target="_blank"
                  className="bg-card border border-border rounded-2xl p-5 flex items-center justify-between hover:bg-card/80 hover:border-primary/30 transition-all group"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">{doc.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Download className="w-3 h-3" />
                      Open file
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {canDelete(doc) && (
                      <button
                        onClick={(e) => handleDeleteDocument(e, doc)}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <span className="text-3xl">{doc.icon || "📄"}</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </main>
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => !uploading && setShowUpload(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Upload Document</h2>
              <button onClick={() => !uploading && setShowUpload(false)} className="p-1 hover:bg-muted rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Title</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="Document title"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="book">Book</option>
                  <option value="exam">Exam</option>
                  <option value="assignment">Assignment</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">File (PDF)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-primary-foreground file:text-sm file:font-medium hover:file:bg-primary/90"
                />
              </div>
              <button
                onClick={handleUpload}
                disabled={!uploadTitle.trim() || !uploadFile || uploading}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
