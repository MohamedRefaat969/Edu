import { RequestHandler } from "express";
import { recordActivity } from "../lib/activity.js";
import { db } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";

export const handleHeartbeat: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string };
  if (!user) {
    res.status(401).json({ success: false, error: "Not authenticated" });
    return;
  }
  await recordActivity(user.email, 0.5);
  try {
    const ref = db.collection("users").doc(user.email.toLowerCase().trim());
    const snap = await ref.get();
    const role = snap.data()?.role;
    if (role === "student") {
      await ref.update({ points: FieldValue.increment(1) });
    }
  } catch {
    try {
      const ref = db.collection("users").doc(user.email.toLowerCase().trim());
      const snap = await ref.get();
      if (snap.data()?.role === "student") {
        await ref.set({ points: 1 }, { merge: true });
      }
    } catch {}
  }
  res.json({ success: true });
};
