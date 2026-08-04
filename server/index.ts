import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo.js";
import { handleChat, handleTranslate } from "./routes/ai.js";
import { getDocuments, getDocument, handleUpload, deleteDocument, updateDocumentStatus, upload } from "./routes/documents.js";
import { getClasses, getClass, createClass, deleteClass } from "./routes/classes.js";
import { getBookmarks, addBookmark, deleteBookmark } from "./routes/bookmarks.js";
import { handleLogin, handleLogout, handleRegister, requireAuth } from "./routes/auth.js";
import { handleGoogleLogin } from "./routes/auth-google.js";
import { getConversations, getConversationMessages, sendMessage } from "./routes/messages.js";
import { getStats } from "./routes/stats.js";
import { handleVideoUpload, getVideos, getMyVideoCount, handleVideoDelete, upload as videoUpload } from "./routes/videos.js";
import { getStudentAssignments, updateStudentAssignmentStatus, getPendingCount } from "./routes/student-assignments.js";
import { handleSearch } from "./routes/search.js";
import { getActivities, addActivity, deleteActivity } from "./routes/activities.js";
import { requireAdmin, listUsers, addUser, deleteUser } from "./routes/admin-users.js";
import { getStudentActivity } from "./routes/student-activity.js";
import { getWeeklyActivity } from "./routes/weekly-activity.js";
import { getMyPerformance } from "./routes/my-performance.js";
import { handleHeartbeat } from "./routes/heartbeat.js";
import { getPoints } from "./routes/points.js";
import { getProgress, updateProgress } from "./routes/progress.js";
import { getLeaderboard } from "./routes/leaderboard.js";
import { seedFirestore } from "./lib/seed.js";
import { uploadsDir } from "./lib/paths.js";

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));
  app.use("/uploads", express.static(uploadsDir));

  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/register", handleRegister);
  app.post("/api/auth/google", handleGoogleLogin);
  app.post("/api/auth/logout", handleLogout);

  app.get("/api/stats", getStats);
  app.get("/api/search", handleSearch);
  app.get("/api/activities", getActivities);
  app.post("/api/activities", requireAuth, addActivity);
  app.delete("/api/activities/:id", requireAuth, deleteActivity);

  app.post("/api/ai/chat", handleChat);
  app.post("/api/ai/translate", handleTranslate);

  app.get("/api/documents", getDocuments);
  app.get("/api/documents/:id", getDocument);
  app.post("/api/documents/upload", requireAuth, upload.single("file"), handleUpload);
  app.patch("/api/documents/:id", updateDocumentStatus);
  app.delete("/api/documents/:id", requireAuth, deleteDocument);

  app.post("/api/videos/upload", requireAuth, videoUpload.single("video"), handleVideoUpload);
  app.get("/api/videos", requireAuth, getVideos);
  app.get("/api/videos/count", requireAuth, getMyVideoCount);
  app.delete("/api/videos/:id", requireAuth, handleVideoDelete);

  app.get("/api/classes", getClasses);
  app.get("/api/classes/:id", getClass);
  app.post("/api/classes", createClass);
  app.delete("/api/classes/:id", deleteClass);

  app.get("/api/bookmarks", getBookmarks);
  app.post("/api/bookmarks", addBookmark);
  app.delete("/api/bookmarks/:id", deleteBookmark);

  app.get("/api/messages", requireAuth, getConversations);
  app.get("/api/messages/:id", requireAuth, getConversationMessages);
  app.post("/api/messages/:id", requireAuth, sendMessage);

  app.get("/api/my-assignments", requireAuth, getStudentAssignments);
  app.get("/api/my-assignments/count", requireAuth, getPendingCount);
  app.patch("/api/my-assignments/:documentId", requireAuth, updateStudentAssignmentStatus);

  app.get("/api/teacher/student-activity", requireAuth, getStudentActivity);
  app.get("/api/stats/weekly-activity", requireAuth, getWeeklyActivity);
  app.get("/api/stats/my-performance", requireAuth, getMyPerformance);
  app.post("/api/stats/heartbeat", requireAuth, handleHeartbeat);
  app.get("/api/points", requireAuth, getPoints);
  app.get("/api/points/leaderboard", getLeaderboard);
  app.get("/api/progress", requireAuth, getProgress);
  app.post("/api/progress/update", requireAuth, updateProgress);
  app.get("/api/admin/users", requireAuth, requireAdmin, listUsers);
  app.post("/api/admin/users", requireAuth, requireAdmin, addUser);
  app.delete("/api/admin/users/:email", requireAuth, requireAdmin, deleteUser);

  seedFirestore();

  // Global error handler for async route crashes
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("Unhandled error:", err?.message || err);
    res.status(500).json({ success: false, error: "Internal server error" });
  });

  return app;
}
