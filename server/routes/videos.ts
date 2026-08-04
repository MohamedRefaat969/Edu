import { RequestHandler } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db } from "../lib/firebase.js";
import { processVideo } from "../lib/video-processor.js";
import { videosDir as videoDir, ensureDir } from "../lib/paths.js";

ensureDir(videoDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, videoDir),
  filename: (_req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const videoUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".mp4", ".mov", ".avi", ".mkv", ".webm"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error("Only video files are allowed"));
  },
});

export const upload = videoUpload;

export const handleVideoUpload: RequestHandler = async (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, error: "No file uploaded" });
    return;
  }

  const user = (req as any).user as { email: string; displayName: string };
  const videoId = path.parse(req.file.filename).name;

  const videoData = {
    id: videoId,
    fileName: req.file.originalname,
    storedName: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
    uploadedBy: user?.email || "unknown",
    uploadDate: new Date().toISOString(),
    videoName: req.body.videoName || req.file.originalname,
    teacherName: req.body.teacherName || "",
    description: req.body.description || "",
    url: `/uploads/videos/${req.file.filename}`,
    processingStatus: "processing" as const,
    masterPlaylist: "",
    thumbnail: "",
    resolutions: [],
    sourceWidth: 0,
    sourceHeight: 0,
  };

  const docRef = await db.collection("videos").add(videoData);

  processVideo(videoId, req.file.path)
    .then(async (result) => {
      await docRef.update({
        processingStatus: result.status,
        masterPlaylist: result.masterPlaylist,
        thumbnail: result.thumbnail,
        resolutions: result.resolutions,
        sourceWidth: result.sourceWidth,
        sourceHeight: result.sourceHeight,
      });
    })
    .catch((err) => console.warn("Video processing failed:", (err as Error)?.message || err));

  res.status(201).json({
    success: true,
    data: { ...videoData, id: docRef.id, processingStatus: "processing" },
  });
};

export const getVideos: RequestHandler = async (_req, res) => {
  const snap = await db.collection("videos").orderBy("uploadDate", "desc").get();
  const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
  res.json({ success: true, data: items });
};

export const getMyVideoCount: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string };
  const snap = await db.collection("videos").where("uploadedBy", "==", user.email).get();
  res.json({ success: true, data: { count: snap.size } });
};

export const handleVideoDelete: RequestHandler = async (req, res) => {
  const videoId = req.params.id as string;
  const snap = await db.collection("videos").doc(videoId).get();
  if (!snap.exists) {
    res.status(404).json({ success: false, error: "Video not found" });
    return;
  }

  const data = snap.data()!;

  await db.collection("videos").doc(videoId).delete();

  const storedName = data.storedName as string;
  if (storedName) {
    const filePath = path.join(videoDir, storedName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  res.json({ success: true });
};
