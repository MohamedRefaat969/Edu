import { useState, useRef, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import VideoPlayer from "@/components/VideoPlayer";
import { Upload, Film, X, Check, Loader2, Monitor, Smartphone, Wifi, RefreshCw, Trash2 } from "lucide-react";

interface VideoItem {
  id: string;
  name: string;
  size: string;
  url: string;
  masterPlaylist: string;
  thumbnail: string;
  resolutions: { label: string; width: number; height: number }[];
  processingStatus: string;
  sourceWidth: number;
  sourceHeight: number;
  videoName?: string;
  teacherName?: string;
  description?: string;
}

export default function VideosPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [playing, setPlaying] = useState<VideoItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [videoName, setVideoName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [description, setDescription] = useState("");
  const role = localStorage.getItem("role") || "";
  const canManage = role === "admin" || role === "teacher";

  const fetchVideos = () => {
    fetch("/api/videos", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
                    setVideos(json.data.map((v: any) => ({
            id: v.id,
            name: v.videoName || v.fileName,
            size: formatSize(v.size),
            url: v.url,
            masterPlaylist: v.masterPlaylist || "",
            thumbnail: v.thumbnail || "",
            resolutions: v.resolutions || [],
            processingStatus: v.processingStatus || "ready",
            sourceWidth: v.sourceWidth || 0,
            sourceHeight: v.sourceHeight || 0,
            videoName: v.videoName || "",
            teacherName: v.teacherName || "",
            description: v.description || "",
          })));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    if (playing && playing.processingStatus === "processing") {
      const interval = setInterval(() => {
        fetchVideos();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [playing]);

  const formatSize = (bytes: number) => {
    if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + " GB";
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + " MB";
    return (bytes / 1024).toFixed(1) + " KB";
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("video", file);
      form.append("videoName", videoName || file.name);
      form.append("teacherName", teacherName);
      form.append("description", description);
      const res = await fetch("/api/videos/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: form,
      });
      const json = await res.json();
      if (json.success) {
        setUploaded(true);
        setVideoName("");
        setTeacherName("");
        setDescription("");
        fetchVideos();
        setTimeout(() => { setUploaded(false); setFile(null); }, 2000);
      }
    } catch {}
    setUploading(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchVideos();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handlePlayVideo = (v: VideoItem) => {
    if (v.processingStatus === "processing" && !v.masterPlaylist) return;
    setPlaying(v);
  };

  const handleDelete = async (e: React.MouseEvent, v: VideoItem) => {
    e.stopPropagation();
    if (!confirm(`Delete "${v.name}"?`)) return;
    try {
      await fetch(`/api/videos/${v.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      fetchVideos();
    } catch {}
  };

  const formatResolution = (w: number, h: number) => {
    if (!w || !h) return "";
    if (h >= 2160) return "4K";
    if (h >= 1440) return "1440p";
    if (h >= 1080) return "1080p";
    if (h >= 720) return "720p";
    if (h >= 480) return "480p";
    return "360p";
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 max-w-5xl mx-auto w-full">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Film className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Videos</h1>
                <p className="text-sm text-muted-foreground">Adaptive streaming · Multi-quality · HLS</p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-muted-foreground ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>

          {canManage && (
            <div className="bg-card border border-border rounded-2xl p-6 mb-6">
              <div
                onClick={() => inputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/x-msvideo"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) { setFile(f); setUploaded(false); }
                  }}
                />
                <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-foreground font-medium mb-1">
                  {file ? file.name : "Click to select a video"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {file ? formatSize(file.size) : "4K Ultra HD · up to 10GB"}
                </p>
              </div>

              {file && !uploading && !uploaded && (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    placeholder="Video name"
                    value={videoName}
                    onChange={(e) => setVideoName(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <input
                    type="text"
                    placeholder="Teacher name"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <textarea
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                  <button
                    onClick={handleUpload}
                    className="w-full py-3 rounded-2xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload & Process Video
                  </button>
                </div>
              )}

              {uploading && (
                <div className="w-full mt-4 py-3 rounded-2xl bg-primary/10 text-primary font-medium flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </div>
              )}

              {uploaded && (
                <div className="w-full mt-4 py-3 rounded-2xl bg-green-500/10 text-green-500 font-medium flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  Uploaded! Processing will continue in background.
                </div>
              )}
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Uploaded Videos ({videos.length})
            </h2>
            {videos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No videos uploaded yet</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => handlePlayVideo(v)}
                    className={`bg-muted rounded-xl overflow-hidden transition-all ${
                      v.processingStatus === "processing" && !v.masterPlaylist
                        ? "opacity-60 cursor-default"
                        : "cursor-pointer hover:ring-2 hover:ring-primary/50"
                    }`}
                  >
                    <div className="aspect-video bg-black/20 flex items-center justify-center relative">
                      {v.thumbnail ? (
                        <img src={v.thumbnail} alt={v.name} className="w-full h-full object-cover" />
                      ) : (
                        <Film className="w-10 h-10 text-muted-foreground/40" />
                      )}
                      {v.processingStatus === "processing" && !v.masterPlaylist && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-6 h-6 animate-spin text-white" />
                            <span className="text-xs text-white">Processing...</span>
                          </div>
                        </div>
                      )}
                      {v.processingStatus === "ready" && (
                        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded flex items-center gap-1">
                          <Wifi className="w-3 h-3" />
                          Adaptive
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground truncate flex-1">{v.name}</p>
                        {canManage && (
                          <button
                            onClick={(e) => handleDelete(e, v)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors flex-shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] text-muted-foreground">{v.size}</span>
                        {v.sourceHeight > 0 && (
                          <>
                            <span className="text-[11px] text-muted-foreground">·</span>
                            <Monitor className="w-3 h-3 text-muted-foreground" />
                            <span className="text-[11px] text-muted-foreground">
                              {formatResolution(v.sourceWidth, v.sourceHeight)}
                            </span>
                          </>
                        )}
                      </div>
                      {v.resolutions.length > 1 && (
                        <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                          <Smartphone className="w-3 h-3 text-muted-foreground" />
                          {v.resolutions.map((r) => (
                            <span
                              key={r.label}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-background text-muted-foreground"
                            >
                              {r.label}
                            </span>
                          ))}
                        </div>
                      )}
                      {v.teacherName && (
                        <p className="text-xs text-muted-foreground mt-1.5">
                          Teacher: {v.teacherName}
                        </p>
                      )}
                      {v.description && (
                        <p className="text-xs text-muted-foreground/70 mt-0.5 line-clamp-2">
                          {v.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {playing && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPlaying(null)}
        >
          <div
            className="bg-card rounded-2xl overflow-hidden max-w-5xl w-full max-h-[95vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-foreground truncate">{playing.name}</h3>
                {playing.sourceHeight > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {playing.size} · Source: {formatResolution(playing.sourceWidth, playing.sourceHeight)} ({playing.sourceWidth}x{playing.sourceHeight})
                    {playing.resolutions.length > 1 && ` · ${playing.resolutions.length} quality levels`}
                  </p>
                )}
              </div>
              <button
                onClick={() => setPlaying(null)}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors ml-4 flex-shrink-0"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 bg-black flex items-center justify-center">
              {playing.masterPlaylist ? (
                <VideoPlayer
                  src={playing.masterPlaylist}
                  poster={playing.thumbnail || undefined}
                  resolutions={playing.resolutions}
                  className="max-h-[75vh]"
                />
              ) : playing.url ? (
                <video
                  controls
                  autoPlay
                  className="w-full max-h-[75vh]"
                  src={playing.url}
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="text-muted-foreground text-sm">Video not available</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
