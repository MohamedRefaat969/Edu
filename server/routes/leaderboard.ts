import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const getLeaderboard: RequestHandler = async (_req, res) => {
  try {
    const snap = await db.collection("users").where("role", "==", "student").get();
    const students: { name: string; points: number; email: string }[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      const pts = data.points || 0;
      if (pts > 0) {
        students.push({ name: data.name || doc.id, points: pts, email: doc.id });
      }
    });
    students.sort((a, b) => b.points - a.points);
    const top = students.slice(0, 10).map((s) => {
      const parts = s.name.split(" ");
      const initials = parts.map((p: string) => p[0]).join("").toUpperCase().slice(0, 2);
      return { name: s.name, points: s.points, initials, email: s.email };
    });
    res.json({ success: true, data: top });
  } catch (e) {
    console.error("Leaderboard error:", e);
    res.status(500).json({ success: false, error: "Failed to fetch leaderboard", detail: String(e) });
  }
};
