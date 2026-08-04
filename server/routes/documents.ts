import { RequestHandler } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db } from "../lib/firebase.js";
import { uploadsDir, ensureDir } from "../lib/paths.js";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDir(uploadsDir);
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});
export const upload = multer({ storage });

export const getDocuments: RequestHandler = async (_req, res) => {
  const snap = await db.collection("documents").orderBy("uploadDate", "desc").get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  res.json({ success: true, data });
};

export const getDocument: RequestHandler = async (req, res) => {
  const id = req.params.id as string;
  const snap = await db.collection("documents").doc(id).get();
  if (!snap.exists) {
    res.status(404).json({ success: false, error: "Document not found" });
    return;
  }
  res.json({ success: true, data: { id: snap.id, ...snap.data() } });
};

export const handleUpload: RequestHandler = async (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, error: "No file uploaded" });
    return;
  }
  const user = (req as any).user as { email?: string; displayName?: string } | undefined;
  const { title, type } = req.body;
  const doc: Record<string, any> = {
    title: title || req.file.originalname,
    fileName: req.file.filename,
    fileSize: req.file.size,
    type: type || "other",
    uploadDate: new Date().toISOString().split("T")[0],
    status: "unsolved",
  };
  if (user?.email) {
    doc.createdBy = user.email;
    doc.createdByName = user.displayName || user.email;
  }
  const ref = await db.collection("documents").add(doc);
  res.status(201).json({ success: true, data: { id: ref.id, ...doc } });
};

export const deleteDocument: RequestHandler = async (req, res) => {
  const id = req.params.id as string;
  const user = (req as any).user as { email?: string; role?: string };

  const snap = await db.collection("documents").doc(id).get();
  if (!snap.exists) {
    res.status(404).json({ success: false, error: "Document not found" });
    return;
  }

  const data = snap.data()!;
  const isOwner = data.createdBy === user?.email;
  const isAdmin = user?.role === "admin";

  if (!isOwner && !isAdmin) {
    res.status(403).json({ success: false, error: "Not authorized" });
    return;
  }

  const fileName = data.fileName as string | undefined;
  await db.collection("documents").doc(id).delete();

  if (fileName) {
    const filePath = path.resolve("uploads", fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  res.json({ success: true });
};

export const updateDocumentStatus: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    if (!id || !status) {
      res.status(400).json({ success: false, error: "ID and status are required" });
      return;
    }
    if (status !== "done" && status !== "unsolved") {
      res.status(400).json({ success: false, error: "Status must be 'done' or 'unsolved'" });
      return;
    }
    await db.collection("documents").doc(id).update({ status });
    res.json({ success: true });
  } catch (err) {
    console.error("updateDocumentStatus error:", err);
    res.status(500).json({ success: false, error: "Failed to update document status" });
  }
};
