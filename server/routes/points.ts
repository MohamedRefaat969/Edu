import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const getPoints: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string };
    if (!user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const snap = await db.collection("users").doc(user.email.toLowerCase().trim()).get();
    const points = snap.data()?.points || 0;
    res.json({ success: true, points });
  } catch {
    res.status(500).json({ success: false, error: "Failed to fetch points" });
  }
};
