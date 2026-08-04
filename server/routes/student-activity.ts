import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const getStudentActivity: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string; role: string };
    const isAdmin = user.role === "admin";
    if (user.role !== "teacher" && !isAdmin) {
      res.status(403).json({ success: false, error: "Only teachers and admins can view activity" });
      return;
    }

    const roles = isAdmin ? ["student", "teacher"] : ["student"];
    const snap = await db.collection("users").where("role", "in", roles).get();
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        email: d.id,
        displayName: data.displayName || d.id,
        role: data.role || "student",
        lastActive: data.lastActive || null,
      };
    });

    items.sort((a, b) => {
      if (!a.lastActive && !b.lastActive) return a.displayName.localeCompare(b.displayName);
      if (!a.lastActive) return 1;
      if (!b.lastActive) return -1;
      return b.lastActive.localeCompare(a.lastActive);
    });

    res.json({ success: true, data: items });
  } catch {
    res.status(500).json({ success: false, error: "Failed to fetch activity" });
  }
};
