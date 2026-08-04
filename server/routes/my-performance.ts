import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";
import { getWeekKey } from "../lib/activity.js";

export const getMyPerformance: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string };
    if (!user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }

    const snap = await db.collection("users").doc(user.email.toLowerCase().trim()).get();
    const data = snap.data();
    const activityLog: Record<string, number> = data?.activityLog || {};

    const today = new Date();
    const weeks: { week: string; thisMonth: number; lastMonth: number }[] = [];

    for (let i = 4; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i * 7);
      const weekKey = getWeekKey(d);
      const raw = activityLog[weekKey] || 0;
      const hours = raw / 60;
      const capped = Math.min(hours, 14);
      weeks.push({
        week: `W${5 - i}`,
        thisMonth: Math.round((capped / 14) * 100),
        lastMonth: 50,
      });
    }

    res.json({ success: true, data: weeks });
  } catch {
    res.status(500).json({ success: false, error: "Failed to fetch performance" });
  }
};
