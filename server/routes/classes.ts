import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const getClasses: RequestHandler = async (_req, res) => {
  const snap = await db.collection("classes").get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  res.json({ success: true, data });
};

export const getClass: RequestHandler = async (req, res) => {
  const id = req.params.id as string;
  const snap = await db.collection("classes").doc(id).get();
  if (!snap.exists) {
    res.status(404).json({ success: false, error: "Class not found" });
    return;
  }
  res.json({ success: true, data: { id: snap.id, ...snap.data() } });
};

export const createClass: RequestHandler = async (req, res) => {
  try {
    const { name, code, instructor, schedule, description, meetLink } = req.body;
    if (!name) {
      res.status(400).json({ success: false, error: "Class name is required" });
      return;
    }
    const doc = {
      name,
      code: code || "",
      instructor: instructor || "",
      students: 0,
      schedule: schedule || "",
      description: description || "",
      meetLink: meetLink || "",
    };
    const ref = await db.collection("classes").add(doc);
    res.status(201).json({ success: true, data: { id: ref.id, ...doc } });
  } catch (err) {
    console.error("createClass error:", err);
    res.status(500).json({ success: false, error: "Failed to create class" });
  }
};

export const deleteClass: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id as string;
    if (!id) {
      res.status(400).json({ success: false, error: "Class ID is required" });
      return;
    }
    await db.collection("classes").doc(id).delete();
    res.json({ success: true });
  } catch (err) {
    console.error("deleteClass error:", err);
    res.status(500).json({ success: false, error: "Failed to delete class" });
  }
};
