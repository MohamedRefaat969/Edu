import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

const COLORS = [
  "hsl(217, 91%, 60%)",
  "hsl(330, 81%, 60%)",
  "hsl(160, 84%, 39%)",
  "hsl(25, 95%, 53%)",
  "hsl(280, 61%, 50%)",
  "hsl(190, 90%, 50%)",
  "hsl(340, 82%, 52%)",
  "hsl(45, 93%, 47%)",
];

export const getActivities: RequestHandler = async (_req, res) => {
  const snap = await db.collection("activities").orderBy("createdAt", "asc").get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  res.json({ success: true, data });
};

export const addActivity: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email?: string };
  const { title, date, time, location } = req.body;

  if (!title?.trim() || !date?.trim()) {
    res.status(400).json({ success: false, error: "Title and date are required" });
    return;
  }

  const snap = await db.collection("activities").get();
  const color = COLORS[snap.size % COLORS.length];

  const activity = {
    title: title.trim(),
    date: date.trim(),
    time: time?.trim() || "",
    location: location?.trim() || "",
    dayOfMonth: new Date(date).getDate() || 1,
    color,
    createdBy: user?.email || "unknown",
    createdAt: new Date().toISOString(),
  };

  const ref = await db.collection("activities").add(activity);
  res.status(201).json({ success: true, data: { id: ref.id, ...activity } });
};

export const deleteActivity: RequestHandler = async (req, res) => {
  const id = req.params.id as string;
  const user = (req as any).user as { email?: string; role?: string };
  const snap = await db.collection("activities").doc(id).get();

  if (!snap.exists) {
    res.status(404).json({ success: false, error: "Activity not found" });
    return;
  }

  const data = snap.data()!;
  if (data.createdBy !== user?.email && user?.role !== "admin") {
    res.status(403).json({ success: false, error: "Not authorized" });
    return;
  }

  await db.collection("activities").doc(id).delete();
  res.json({ success: true });
};
