import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const getBookmarks: RequestHandler = async (_req, res) => {
  const snap = await db.collection("bookmarks").orderBy("createdAt", "desc").get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  res.json({ success: true, data });
};

export const addBookmark: RequestHandler = async (req, res) => {
  const { title, url, type } = req.body;
  if (!title || !url) {
    res.status(400).json({ success: false, error: "Title and url are required" });
    return;
  }
  const doc = { title, url, type: type || "link", createdAt: new Date().toISOString().split("T")[0] };
  const ref = await db.collection("bookmarks").add(doc);
  res.status(201).json({ success: true, data: { id: ref.id, ...doc } });
};

export const deleteBookmark: RequestHandler = async (req, res) => {
  const id = req.params.id as string;
  await db.collection("bookmarks").doc(id).delete();
  res.json({ success: true });
};
