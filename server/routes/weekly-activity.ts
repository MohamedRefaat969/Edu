import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";
import { getWeekKey } from "../lib/activity.js";

export const getWeeklyActivity: RequestHandler = async (req, res) => {
  try {
    const role = (req.query.role as string) || "";
    const snap = await db.collection("users").get();

    const today = new Date();
    const weeks: { week: string; activity: number; target: number }[] = [];

    for (let i = 4; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i * 7);
      const weekKey = getWeekKey(d);

      let totalMinutes = 0;
      let userCount = 0;

      snap.forEach((doc) => {
        const data = doc.data();
        if (role && data.role !== role) return;
        const log: Record<string, number> = data.activityLog || {};
        totalMinutes += log[weekKey] || 0;
        userCount++;
      });

      const totalHours = totalMinutes / 60;
      const capped = Math.min(totalHours, 14);
      const pct = Math.round((capped / 14) * 100);

      weeks.push({
        week: `W${5 - i}`,
        activity: pct,
        target: 50,
      });
    }

    res.json({ success: true, data: weeks });
  } catch {
    res.status(500).json({ success: false, error: "Failed to fetch weekly activity" });
  }
};
