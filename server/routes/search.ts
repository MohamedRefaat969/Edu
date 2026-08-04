import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const handleSearch: RequestHandler = async (req, res) => {
  const q = (req.query.q as string || "").toLowerCase().trim();
  if (!q) {
    res.json({ success: true, data: { documents: [], classes: [] } });
    return;
  }

  const docsSnap = await db.collection("documents").get();
  const classesSnap = await db.collection("classes").get();

  const documents = docsSnap.docs
    .filter((doc) => {
      const d = doc.data();
      return (d.title || "").toLowerCase().includes(q) || (d.fileName || "").toLowerCase().includes(q);
    })
    .map((doc) => {
      const d = doc.data();
      return { id: doc.id, title: d.title, fileName: d.fileName, type: d.type, icon: d.icon };
    });

  const classes = classesSnap.docs
    .filter((doc) => {
      const d = doc.data();
      return (d.name || "").toLowerCase().includes(q) || (d.subject || "").toLowerCase().includes(q);
    })
    .map((doc) => {
      const d = doc.data();
      return { id: doc.id, name: d.name, subject: d.subject, classCode: d.classCode };
    });

  res.json({ success: true, data: { documents, classes } });
};